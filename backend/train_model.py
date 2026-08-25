"""
NLP Training Script for Clickbait & Trust Scorecard.
Synthesizes 50 reliable and 50 clickbait headlines, trains a TF-IDF + Multinomial Naive Bayes classifier,
and saves the model artifacts as `.pkl` files using joblib.
"""

import os
import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score

# 50 Reliable (journalistic, factual, informative) headlines
RELIABLE_HEADLINES = [
    "Federal Reserve Keeps Benchmark Interest Rate Steady Amid Inflation Trends",
    "Global Summit Concludes with Agreement on Renewable Energy Targets",
    "NASA's Mars Rover Collects New Rock Samples in Jezero Crater",
    "Tech Giants Report Quarterly Earnings Exceeding Analyst Expectations",
    "Local City Council Approves $15 Million Budget for Public Transit Upgrades",
    "Scientists Discover New Species of Deep-Sea Coral in Pacific Trench",
    "World Health Organization Releases Updated Nutrition Guidelines for Children",
    "Electric Vehicle Sales Rise by 24% Year-Over-Year in European Markets",
    "University Researchers Develop Biodegradable Plastic Alternative from Algae",
    "Department of Labor Reports 215,000 New Jobs Added Last Month",
    "Central Bank Announces Stricter Cybersecurity Protocols for Financial Institutions",
    "International Trade Agreement Signed Between Japan and South Korea",
    "Astronomers Map Detailed Gravitational Field of Distant Galaxy Cluster",
    "National Weather Service Issues Severe Storm Advisory for Midwest Region",
    "Archaeologists Unearth Bronze Age Settlement in Southern Spain",
    "FDA Approves New Targeted Therapy for Patients with Rheumatoid Arthritis",
    "Renewable Energy Accounted for 30% of Global Electricity Generation in 2025",
    "State Department Issues Updated Travel Advisory for East African Nations",
    "New Highway Construction Project Completed Ahead of Scheduled Deadline",
    "Semiconductor Manufacturers Announce Joint Research Consortium in Europe",
    "Global Olive Oil Production Forecasted to Rebound Following Favorable Rainfall",
    "Urban Planning Study Highlights Benefits of Green Spaces on Mental Health",
    "Department of Education Allocates Grants for Rural STEM Programs",
    "Major Port Expands Container Handling Capacity to Mitigate Supply Delays",
    "Clinical Trials Show Promising Results for Inhaled Asthma Treatment",
    "Standardized Testing Scores Show Modest Improvement in Mathematics",
    "Supreme Court Hears Arguments in Trademark Rights Case",
    "Clean Water Initiative Reaches Over Two Million Households in Sub-Saharan Africa",
    "Automotive Industry Accelerates Transition Toward Solid-State Batteries",
    "Census Data Reveals Demographic Shifts Toward Mid-Sized Metropolitan Areas",
    "Civil Aviation Authority Implements Stricter Runway Safety Protocols",
    "Biologists Track Migration Patterns of Endangered Humpback Whales",
    "Treasury Yields Fluctuate Following Monthly Consumer Price Index Report",
    "New Seismic Sensor Network Installed Along Pacific Northwest Fault Line",
    "Public Health Officials Urge Annual Influenza Vaccinations Ahead of Winter",
    "Commercial Real Estate Market Stabilizes After Two-Year Downturn",
    "Geologists Discover Extensive Lithium Deposits in Scandinavian Bedrock",
    "Telecommunications Commission Finalizes Rules on Satellite Broadband Spectrum",
    "Agricultural Cooperative Reports Record Wheat Harvest Despite Early Drought",
    "High-Speed Rail Project Connects Three Major Industrial Hubs",
    "Marine Sanctuary Established to Protect Coral Reef Ecosystems in Caribbean",
    "Cybersecurity Agency Warns of Vulnerabilities in Legacy Industrial Control Systems",
    "Municipal Water Utility Completes Modernization of Filtration Infrastructure",
    "International Astronomy Team Detects Water Vapor in Exoplanet Atmosphere",
    "Annual Forestry Report Documents Significant Reduction in Illegal Logging",
    "Software Firm Partners with Universities to Expand Open-Source Security Tools",
    "Department of Energy Announces Funding for Next-Generation Nuclear Reactor Designs",
    "Global Trade Volume Increases by 3.2% in Second Quarter",
    "Environmental Protection Agency Finalizes Stricter Industrial Emission Caps",
    "Comprehensive Healthcare Study Examines Long-Term Benefits of Mediterranean Diet"
]

# 50 Clickbait (sensational, hyperbolic, curiosity gap, emotional) headlines
CLICKBAIT_HEADLINES = [
    "You Won't Believe What This Celebrity Did at the Red Carpet! Shocking Video Inside!",
    "This Simple Trick Melts Belly Fat Overnight – Doctors Are Terrified!",
    "10 Shocking Secrets Airlines Don't Want You to Know (Number 7 Will Blow Your Mind!)",
    "She Opened Her Front Door and What She Saw Left Her Speechless!",
    "The Secret Wealth Hack That Wall Street Millionaires Are Desperately Hiding From You",
    "Never Eat This One Vegetable Again! It Is Ruining Your Gut Instantly!",
    "Look At What Happened When This Dog Met a Baby Deer – Try Not to Cry!",
    "Top 15 Insane Life Hacks That Will Change Everything You Do Forever!",
    "Why Everyone Is Suddenly Talking About This Mind-Blowing AI Miracle",
    "This Unbelievable Kitchen Gadget Is Selling Out Everywhere! Grab Yours Now!",
    "He Thought He Was Rich Until He Discovered This Horrifying Truth!",
    "5 Mind-Blowing Things That Happen to Your Body When You Drink Coffee Every Day",
    "Scientists Are Stunned! Ancient Secret Discovered Under the Pyramids!",
    "Warning: Do Not Touch This Common Bug If You See It in Your Garden!",
    "You Will Not Believe How Much This Child Star Has Changed Today!",
    "This Genius 2-Minute Habit Will Instantly Double Your Energy Levels!",
    "What She Found in Her Attic After 50 Years Will Give You Chills!",
    "Top 7 Outrageous Celebrity Scandals That Shook Hollywood to Its Core!",
    "Stop Doing This Daily Mistake Immediately Before It's Too Late!",
    "They Thought It Was Just a Normal Rock Until It Started Glowing!",
    "The Dark Secret Behind Fast Food Restaurants Exposed! You Will Never Eat There Again!",
    "This Incredible Weight Loss Miracle Is Taking the Internet by Storm!",
    "You'll Never Guess Which Famous Actor Was Just Caught on Hidden Camera!",
    "See Why Dentists Hate This 1 Simple Dental Trick!",
    "The Shocking Truth About Credit Cards That Banks Don't Want You to Ever Find Out",
    "Her Husband Thought She Was Cheating, But What He Uncovered Was Shocking!",
    "Top 10 Insane Photos You Have to See Twice to Believe!",
    "One Secret Ingredient That Will Make You Look 20 Years Younger Instantly!",
    "Why Smart Shoppers Are Rushing to Buy This Incredible New Device Today!",
    "This Terrifying Discovery in the Woods Will Keep You Awake All Night!",
    "12 Jaw-Dropping Facts That Will Ruin Your Childhood Forever!",
    "You Won't Believe What Happened Next When He Jumped Into the River!",
    "These 5 Unbelievable Car Hacks Will Save You Thousands Every Year!",
    "The Real Reason Why Flight Attendants Never Drink Tap Water on Planes!",
    "She Put Baking Soda in Her Shoes – What Happened Next Blew Her Mind!",
    "Billionaires Are Panicking Over This New Viral Loophole!",
    "10 Unbelievable Secrets Found in Ordinary Everyday Objects!",
    "If You Have This App on Your Phone, Delete It Right Now!",
    "Look Who Was Spotted in Public Looking Completely Unrecognizable!",
    "The Shocking Reason You Should Never Sleep With Your Phone in Your Bedroom!",
    "Why Everyone Is Obsessed With This Incredible $10 Amazon Find!",
    "Doctors Warn: If You Feel This Sensation, Go to the ER Immediately!",
    "You Won't Believe What This Famous Singer Looks Like Without Makeup!",
    "7 Insanely Easy Ways to Get Free Money From the Government Right Now!",
    "This Creepy Coincidence Left Police Completely Baffled!",
    "The One Question You Must Ask Your Mechanic Before Paying a Single Cent!",
    "These 10 Mind-Blowing Optical Illusions Will Break Your Brain!",
    "He Left His Camera On in the Basement and Caught This Horrifying Footage!",
    "The Secret Coffee Trick That Supercharges Fat Loss in Just 7 Days!",
    "Never Store Tomatoes in the Fridge! The Shocking Reason Revealed!"
]


def train_and_save_model():
    """Trains TF-IDF vectorizer + Multinomial Naive Bayes model and saves to disk."""
    print("Preparing dataset...")
    
    # 0 = Reliable, 1 = Clickbait
    texts = RELIABLE_HEADLINES + CLICKBAIT_HEADLINES
    labels = [0] * len(RELIABLE_HEADLINES) + [1] * len(CLICKBAIT_HEADLINES)
    
    print(f"Total headlines: {len(texts)} ({len(RELIABLE_HEADLINES)} reliable, {len(CLICKBAIT_HEADLINES)} clickbait)")
    
    # Create TF-IDF Vectorizer with unigrams and bigrams
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        lowercase=True,
        stop_words='english',
        sublinear_tf=True,
        min_df=1
    )
    
    # Transform text
    X_tfidf = vectorizer.fit_transform(texts)
    y = np.array(labels)
    
    # Train Multinomial Naive Bayes classifier
    model = MultinomialNB(alpha=0.5)
    model.fit(X_tfidf, y)
    
    # In-sample performance evaluation
    preds = model.predict(X_tfidf)
    probs = model.predict_proba(X_tfidf)[:, 1]
    
    acc = accuracy_score(y, preds)
    print(f"Model Training Accuracy: {acc * 100:.2f}%")
    print("\nClassification Report:")
    print(classification_report(y, preds, target_names=["Reliable", "Clickbait"]))
    
    # Ensure models directory exists
    models_dir = os.path.join(os.path.dirname(__file__), "models")
    os.makedirs(models_dir, exist_ok=True)
    
    model_path = os.path.join(models_dir, "model.pkl")
    vectorizer_path = os.path.join(models_dir, "vectorizer.pkl")
    
    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vectorizer_path)
    
    print(f"Saved model to: {model_path}")
    print(f"Saved vectorizer to: {vectorizer_path}")
    
    # Test with a quick sample
    test_samples = [
        "Federal Reserve announces interest rate policy update for quarterly review",
        "You won't believe what happens next! Doctors are shocked by this secret trick!"
    ]
    test_tfidf = vectorizer.transform(test_samples)
    test_probs = model.predict_proba(test_tfidf)[:, 1]
    
    print("\nSanity Check:")
    for text, prob in zip(test_samples, test_probs):
        print(f"Headline: '{text}' => Clickbait Probability: {prob * 100:.1f}%")
    
    return model_path, vectorizer_path


if __name__ == "__main__":
    train_and_save_model()
