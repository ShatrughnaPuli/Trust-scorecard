"""
FastAPI Server for Clickbait & Trust Scorecard.
Exposes endpoints for single analysis, A/B comparison, and unique history management.
"""

from fastapi import FastAPI, HTTPException, Path
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uvicorn
from contextlib import asynccontextmanager

from database import init_db, save_scan, get_recent_scans, delete_scan, clear_history
from nlp import predictor
from url_scraper import fetch_article_headline


# Pydantic models for validation
class UrlExtractRequest(BaseModel):
    url: str = Field(..., min_length=3, description="Article web URL to scrape headline from")


class UrlHeadlineItem(BaseModel):
    id: int
    text: str
    type: str


class UrlExtractResponse(BaseModel):
    url: str
    domain: str
    site_name: str
    total_headlines: int
    primary_headline: str
    headlines: List[UrlHeadlineItem]
    status: str


class AnalyzeRequest(BaseModel):
    headline: str = Field(..., min_length=1, description="Headline string to analyze")


class CompareRequest(BaseModel):
    headline_a: str = Field(..., min_length=1, description="First headline to compare")
    headline_b: str = Field(..., min_length=1, description="Second headline to compare")


class SubScores(BaseModel):
    sensationalism_index: float
    curiosity_gap_risk: float
    urgency_level: float


class AnalyzeResponse(BaseModel):
    id: Optional[int] = None
    headline: str
    clickbait_score: float
    status: str
    trigger_words: List[str]
    confidence: Optional[float] = None
    sub_scores: Optional[SubScores] = None
    suggested_rewrite: Optional[str] = None
    timestamp: Optional[str] = None


class CompareResponse(BaseModel):
    headline_a: AnalyzeResponse
    headline_b: AnalyzeResponse
    score_difference: float
    winner: str
    verdict: str


class HistoryItem(BaseModel):
    id: int
    headline: str
    clickbait_score: float
    status: str
    trigger_words: List[str]
    timestamp: str


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initializes SQLite database and ensures NLP model artifacts are loaded on startup."""
    print("Starting Clickbait & Trust Scorecard API...")
    init_db()
    predictor.load_model()
    yield
    print("Shutting down API...")


app = FastAPI(
    title="Clickbait & Trust Scorecard API",
    description="NLP-powered detection of sensationalism and clickbait in headlines",
    version="2.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "app": "Clickbait & Trust Scorecard API",
        "version": "2.0.0",
        "status": "online",
        "features": [
            "Single headline analysis with trigger extraction",
            "Multi-dimensional risk scoring (Sensationalism, Curiosity Gap, Urgency)",
            "AI objective headline rewriter",
            "A/B Head-to-Head headline comparison",
            "Unique history management with delete and clear support"
        ]
    }


@app.post("/extract-url", response_model=UrlExtractResponse)
async def extract_url_headline(request: UrlExtractRequest):
    """
    Fetches an online article URL, extracts the primary headline/title from HTML metadata (og:title, title tag, h1),
    and formats the domain name for instant scoring.
    """
    url = request.url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="URL cannot be empty.")
    
    result = await fetch_article_headline(url)
    return UrlExtractResponse(**result)


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_headline(request: AnalyzeRequest):
    """
    Analyzes a single headline:
    1. Runs NLP model to determine probability score (0-100%).
    2. Identifies trigger words, sub-scores, and AI suggested neutral rewrite.
    3. Saves/upserts headline into SQLite history (ensuring unique headlines).
    4. Returns complete analysis payload.
    """
    headline_clean = request.headline.strip()
    if not headline_clean:
        raise HTTPException(status_code=400, detail="Headline cannot be empty.")
    
    result = predictor.analyze(headline_clean)
    
    # Save/upsert unique record in SQLite
    scan_id = save_scan(
        headline=result["headline"],
        clickbait_score=result["clickbait_score"],
        status=result["status"],
        trigger_words=result["trigger_words"]
    )
    
    return AnalyzeResponse(
        id=scan_id,
        headline=result["headline"],
        clickbait_score=result["clickbait_score"],
        status=result["status"],
        trigger_words=result["trigger_words"],
        confidence=result.get("confidence"),
        sub_scores=SubScores(**result.get("sub_scores", {})),
        suggested_rewrite=result.get("suggested_rewrite")
    )


@app.post("/compare", response_model=CompareResponse)
def compare_headlines(request: CompareRequest):
    """
    Compares two headlines side-by-side (A/B testing mode).
    Returns both analyses, delta score difference, and credibility verdict.
    """
    head_a = request.headline_a.strip()
    head_b = request.headline_b.strip()
    
    if not head_a or not head_b:
        raise HTTPException(status_code=400, detail="Both headlines must be provided for comparison.")
    
    res_a = predictor.analyze(head_a)
    id_a = save_scan(head_a, res_a["clickbait_score"], res_a["status"], res_a["trigger_words"])
    
    res_b = predictor.analyze(head_b)
    id_b = save_scan(head_b, res_b["clickbait_score"], res_b["status"], res_b["trigger_words"])
    
    score_diff = round(res_a["clickbait_score"] - res_b["clickbait_score"], 1)
    
    if score_diff > 15:
        winner = "Headline B"
        verdict = f"Headline B is significantly more credible ({abs(score_diff)}% lower clickbait risk)."
    elif score_diff < -15:
        winner = "Headline A"
        verdict = f"Headline A is significantly more credible ({abs(score_diff)}% lower clickbait risk)."
    else:
        winner = "Tie / Similar"
        verdict = "Both headlines exhibit comparable credibility levels."
        
    return CompareResponse(
        headline_a=AnalyzeResponse(
            id=id_a,
            headline=res_a["headline"],
            clickbait_score=res_a["clickbait_score"],
            status=res_a["status"],
            trigger_words=res_a["trigger_words"],
            confidence=res_a.get("confidence"),
            sub_scores=SubScores(**res_a.get("sub_scores", {})),
            suggested_rewrite=res_a.get("suggested_rewrite")
        ),
        headline_b=AnalyzeResponse(
            id=id_b,
            headline=res_b["headline"],
            clickbait_score=res_b["clickbait_score"],
            status=res_b["status"],
            trigger_words=res_b["trigger_words"],
            confidence=res_b.get("confidence"),
            sub_scores=SubScores(**res_b.get("sub_scores", {})),
            suggested_rewrite=res_b.get("suggested_rewrite")
        ),
        score_difference=score_diff,
        winner=winner,
        verdict=verdict
    )


@app.get("/history", response_model=List[HistoryItem])
def get_history():
    """Retrieves the last 10 unique scanned headlines from the database."""
    return get_recent_scans(limit=10)


@app.delete("/history/{scan_id}")
def delete_history_item(scan_id: int = Path(..., description="ID of scan to remove")):
    """Deletes a specific scan record from the database."""
    success = delete_scan(scan_id)
    if not success:
        raise HTTPException(status_code=404, detail="Scan record not found.")
    return {"message": f"Scan #{scan_id} deleted successfully."}


@app.delete("/history")
def clear_all_history():
    """Clears all scan history from the database."""
    count = clear_history()
    return {"message": f"All {count} scan records cleared successfully."}


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
