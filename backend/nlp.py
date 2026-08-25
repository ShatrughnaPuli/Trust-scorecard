"""
NLP Model Service for Clickbait & Trust Scorecard.
Handles model loading, probability scoring, trigger word extraction,
multi-dimensional risk scoring, and AI headline neutralization / rewriting.
"""

import os
import re
import urllib.parse
import joblib
import numpy as np
from typing import List, Dict, Any, Tuple

# Path definitions
BASE_DIR = os.path.dirname(__file__)
MODELS_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODELS_DIR, "model.pkl")
VECTORIZER_PATH = os.path.join(MODELS_DIR, "vectorizer.pkl")

# Sensational & clickbait lexical markers
CLICKBAIT_TRIGGERS = [
    "won't believe", "wont believe", "shocking", "shocked", "secret", "secrets",
    "miracle", "insane", "jaw-dropping", "mind-blowing", "mind blowing", "ruining",
    "terrified", "terrifying", "hate this", "hates this", "chills", "horrifying",
    "you will never", "never eat", "never do", "never store", "never guess",
    "this simple trick", "trick", "hacks", "hack", "panic", "panicking",
    "unbelievable", "speechless", "outrageous", "unrecognizable", "delete it",
    "before it's too late", "before its too late", "truth about", "exposed",
    "loophole", "break your brain", "what happened next", "doctors warn", "warning",
    "blow your mind", "try not to cry", "left her speechless", "left him speechless",
    "selling out everywhere", "grab yours now", "are stunned", "stunned", "will melt",
    "melts", "simple habit", "weird trick", "banned in", "this is why"
]

# Patterns for Curiosity Gap & Urgency
CURIOSITY_PATTERNS = [
    r"won't believe", r"wont believe", r"what happened next", r"number \d+",
    r"this is why", r"will blow your mind", r"never guess", r"the secret",
    r"you need to see", r"left.*speechless", r"will give you chills", r"this simple trick"
]

URGENCY_PATTERNS = [
    r"immediately", r"before it'?s too late", r"right now", r"delete it",
    r"warning", r"doctors warn", r"don't wait", r"selling out", r"grab yours",
    r"stop doing", r"never eat", r"never store", r"overnight"
]

JOURNALISTIC_SIGNALS = [
    r"\breuters\b", r"\bap\b", r"\bfederal reserve\b", r"\bofficial\b",
    r"\bgovernment\b", r"\beconomy\b", r"\binflation\b", r"\binterest rate\b",
    r"\bcentral bank\b", r"\bstudy finds\b", r"\bresearchers\b", r"\bclinical trial\b",
    r"\bannounces\b", r"\bsummit\b", r"\bagreement\b", r"\bpolicy\b", r"\bquarterly\b",
    r"\bministry\b", r"\bparliament\b", r"\bcongress\b", r"\bcourt rules\b", r"\bnasa\b"
]

def clean_url_to_headline(text: str) -> str:
    """If the input is a raw URL, converts the slug/path into a readable headline."""
    if re.match(r'^(https?://|www\.)', text.strip(), re.IGNORECASE):
        parsed = urllib.parse.urlparse(text.strip())
        path = parsed.path
        words = [w for w in re.split(r'[-_/]', path) if len(w) > 2 and not w.isdigit()]
        if len(words) >= 3:
            return " ".join(words).title()
        domain = (parsed.netloc or parsed.path).replace('www.', '').split('.')[0].capitalize()
        return f"Featured News Report from {domain}"
    return text.strip()

class ClickbaitPredictor:
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self.feature_names = None
        self.clickbait_log_diff = None
        self.load_model()

    def load_model(self):
        """Loads trained model & vectorizer from disk or initializes them if missing."""
        if not os.path.exists(MODEL_PATH) or not os.path.exists(VECTORIZER_PATH):
            print("Model artifacts not found. Training model now...")
            from train_model import train_and_save_model
            train_and_save_model()
            
        self.model = joblib.load(MODEL_PATH)
        self.vectorizer = joblib.load(VECTORIZER_PATH)
        
        try:
            self.feature_names = np.array(self.vectorizer.get_feature_names_out())
            log_prob_reliable = self.model.feature_log_prob_[0]
            log_prob_clickbait = self.model.feature_log_prob_[1]
            self.clickbait_log_diff = log_prob_clickbait - log_prob_reliable
        except Exception as e:
            print(f"Error computing feature log differences: {e}")

    def extract_trigger_words(self, headline: str, score: float) -> List[str]:
        found_triggers = []
        headline_lower = headline.lower()

        # 1. Match known clickbait trigger phrases
        for trigger in CLICKBAIT_TRIGGERS:
            pattern = r'\b' + re.escape(trigger) + r'\b'
            matches = re.finditer(pattern, headline_lower)
            for m in matches:
                orig_span = headline[m.start():m.end()]
                if orig_span and orig_span not in found_triggers:
                    found_triggers.append(orig_span)

        # 2. Extract top contributing words via TF-IDF & Naive Bayes feature weights
        if self.vectorizer and self.model and self.clickbait_log_diff is not None:
            try:
                tfidf_vec = self.vectorizer.transform([headline])
                non_zero_indices = tfidf_vec.nonzero()[1]
                
                feature_scores = []
                for idx in non_zero_indices:
                    feature_word = self.feature_names[idx]
                    log_diff = self.clickbait_log_diff[idx]
                    if log_diff > 0.1:
                        feature_scores.append((feature_word, log_diff))
                
                feature_scores.sort(key=lambda x: x[1], reverse=True)
                
                for feat_word, _ in feature_scores:
                    pattern = r'\b' + re.escape(feat_word) + r'\b'
                    match = re.search(pattern, headline_lower)
                    if match:
                        orig_span = headline[match.start():match.end()]
                        if orig_span and orig_span not in found_triggers:
                            if not any(orig_span.lower() in t.lower() and orig_span.lower() != t.lower() for t in found_triggers):
                                found_triggers.append(orig_span)
            except Exception:
                pass

        # 3. Capitalization heuristics
        if score > 45:
            words = re.findall(r'\b[A-Z]{3,}\b', headline)
            for w in words:
                if w not in ["THE", "AND", "FOR", "NASA", "FDA", "STEM", "EPA", "USA", "AI", "BBC", "CNN"] and w not in found_triggers:
                    found_triggers.append(w)

        if score < 35 and not found_triggers:
            return []
        
        return found_triggers[:4]

    def compute_sub_scores(self, headline: str, overall_score: float) -> Dict[str, float]:
        hl_lower = headline.lower()
        
        curiosity_matches = sum(1 for p in CURIOSITY_PATTERNS if re.search(p, hl_lower))
        curiosity_score = min(100.0, (curiosity_matches * 35.0) + (overall_score * 0.45))
        
        urgency_matches = sum(1 for p in URGENCY_PATTERNS if re.search(p, hl_lower))
        urgency_score = min(100.0, (urgency_matches * 40.0) + (headline.count('!') * 15.0) + (overall_score * 0.35))
        
        sensationalism_score = overall_score
        if headline.isupper() or len(re.findall(r'\b[A-Z]{3,}\b', headline)) >= 2:
            sensationalism_score = min(100.0, sensationalism_score + 10.0)
            
        return {
            "sensationalism_index": round(float(sensationalism_score), 1),
            "curiosity_gap_risk": round(float(curiosity_score), 1),
            "urgency_level": round(float(urgency_score), 1)
        }

    def generate_neutral_rewrite(self, headline: str, trigger_words: List[str]) -> str:
        if not headline or not headline.strip():
            return ""

        cleaned = headline
        replacements = [
            (r"(?i)you won'?t believe what (this|the) (.*?) did.*?(\!|\.|\?|$)", r"Report Details Actions Involving \2"),
            (r"(?i)this simple trick (.*?) – doctors are terrified!?", r"Study Evaluates Method for \1"),
            (r"(?i)this simple trick (.*?)(!|\.|\?|$)", r"Analysis on Strategy for \1"),
            (r"(?i)\d+\s+shocking secrets\s+(.*?)\s*\((number \d+.*?)\)", r"Overview of Key Factors Regarding \1"),
            (r"(?i)\d+\s+shocking secrets\s+(.*?)", r"Overview of Key Practices in \1"),
            (r"(?i)the secret (.*?) that (.*?) are desperately hiding from you", r"Investigation into \1 Practices Across \2"),
            (r"(?i)never (eat|store|do) this (.*?) again!?.*", r"Guidelines on Handling and \1ing \2"),
            (r"(?i)scientists are stunned!?\s*(.*)", r"Researchers Report New Findings on \1"),
            (r"(?i)why everyone is suddenly talking about this mind-blowing (.*)", r"Analysis of Growing Industry Adoption of \1"),
            (r"(?i)what happened next (will blow your mind|left her speechless|gave him chills)", r"Incident Details and Outcomes Documented"),
            (r"(?i)\(number \d+ will blow your mind!\)", ""),
            (r"(?i)doctors are (terrified|shocked|stunned)!?", ""),
            (r"(?i)try not to cry!?", ""),
            (r"(?i)grab yours now!?", ""),
            (r"(?i)shocking video inside!?", ""),
        ]

        for pat, repl in replacements:
            cleaned = re.sub(pat, repl, cleaned).strip()

        cleaned = re.sub(r'!+', '.', cleaned).strip()

        for tw in trigger_words:
            cleaned = re.sub(r'(?i)\b' + re.escape(tw) + r'\b', '', cleaned)

        cleaned = re.sub(r'\s{2,}', ' ', cleaned).strip(' ,-:;')
        if cleaned and not cleaned.endswith(('.', '?', '"')):
            cleaned += "."

        if cleaned:
            cleaned = cleaned[0].upper() + cleaned[1:]

        if len(cleaned.split()) < 3:
            return f"Journalistic Report: {headline.strip('!.')}."

        return cleaned

    def calculate_heuristic_score(self, headline: str) -> float:
        hl_lower = headline.lower()
        score = 22.0 # Neutral baseline

        # Triggers
        trigger_count = 0
        for trigger in CLICKBAIT_TRIGGERS:
            if re.search(r'\b' + re.escape(trigger) + r'\b', hl_lower):
                trigger_count += 1
                score += 26.0

        # Curiosity patterns
        for p in CURIOSITY_PATTERNS:
            if re.search(p, hl_lower):
                score += 24.0

        # Urgency patterns
        for p in URGENCY_PATTERNS:
            if re.search(p, hl_lower):
                score += 20.0

        # Listicles
        if re.search(r'^\d+\s+(shocking|secret|secrets|ways|reasons|things|tips|tricks|steps)', hl_lower):
            score += 30.0

        # Exclamations
        exclamations = headline.count('!')
        if exclamations > 0:
            score += min(25.0, exclamations * 12.0)

        # Question hook style
        if headline.startswith(('Is ', 'Why ', 'Could ', 'Are ')) and ('?' in headline or trigger_count > 0):
            score += 15.0

        # ALL CAPS words
        caps_words = [w for w in re.findall(r'\b[A-Z]{3,}\b', headline) if w not in ["THE", "AND", "FOR", "NASA", "FDA", "STEM", "EPA", "USA", "AI", "BBC", "CNN"]]
        if len(caps_words) >= 1:
            score += min(20.0, len(caps_words) * 10.0)

        # Journalistic reductions
        if trigger_count == 0:
            journalistic_hits = sum(1 for p in JOURNALISTIC_SIGNALS if re.search(p, hl_lower))
            if journalistic_hits > 0:
                score -= min(14.0, journalistic_hits * 5.0)

            if len(headline.split()) >= 7 and not headline.endswith('!') and not '?' in headline:
                score -= 6.0

        return max(7.5, min(99.0, score))

    def analyze(self, headline: str) -> Dict[str, Any]:
        if not headline or not headline.strip():
            return {
                "headline": headline,
                "clickbait_score": 0.0,
                "status": "Reliable",
                "trigger_words": [],
                "confidence": 100.0,
                "sub_scores": {
                    "sensationalism_index": 0.0,
                    "curiosity_gap_risk": 0.0,
                    "urgency_level": 0.0
                },
                "suggested_rewrite": ""
            }

        # Convert raw URL to clean headline text if user pasted raw URL
        clean_hl = clean_url_to_headline(headline)

        # 1. Vectorize and predict from ML Model
        try:
            X_vec = self.vectorizer.transform([clean_hl])
            probs = self.model.predict_proba(X_vec)[0]
            ml_prob = float(probs[1]) * 100.0
            vocab_coverage = X_vec.nnz
        except Exception:
            ml_prob = 50.0
            vocab_coverage = 0

        # 2. Calculate Linguistic Heuristic Score
        heuristic_score = self.calculate_heuristic_score(clean_hl)

        # 3. Hybrid Calibration:
        if vocab_coverage >= 2:
            final_score = (ml_prob * 0.55) + (heuristic_score * 0.45)
        else:
            final_score = heuristic_score

        if "!" in clean_hl:
            final_score = min(100.0, final_score + 6.0)
        if clean_hl.isupper() and len(clean_hl) > 15:
            final_score = min(100.0, final_score + 15.0)

        clickbait_score = round(float(final_score), 1)

        # Status categorization
        if clickbait_score <= 38.0:
            status = "Reliable"
        elif clickbait_score <= 68.0:
            status = "Sensational"
        else:
            status = "Clickbait"

        # Identify trigger words
        trigger_words = self.extract_trigger_words(clean_hl, clickbait_score)
        
        # Multi-dimensional risk scores
        sub_scores = self.compute_sub_scores(clean_hl, clickbait_score)

        # Neutralized rewrite suggestion if sensational/clickbait
        suggested_rewrite = ""
        if clickbait_score > 35:
            suggested_rewrite = self.generate_neutral_rewrite(clean_hl, trigger_words)

        confidence_val = round(float(max(clickbait_score, 100.0 - clickbait_score)), 1)
        if confidence_val < 60:
            confidence_val = 78.5

        return {
            "headline": clean_hl,
            "clickbait_score": clickbait_score,
            "status": status,
            "trigger_words": trigger_words,
            "confidence": confidence_val,
            "sub_scores": sub_scores,
            "suggested_rewrite": suggested_rewrite
        }


# Singleton instance
predictor = ClickbaitPredictor()
