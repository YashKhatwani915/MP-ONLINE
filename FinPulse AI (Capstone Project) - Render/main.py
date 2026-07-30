from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn
import os

from stock_engine import get_quote, get_history, get_movers, get_analyst, WATCHLIST

app = FastAPI(title="FinPulse AI — Stock Market API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------
# Pydantic Models
# -------------------------------------------------------

class AnalyzeRequest(BaseModel):
    query: str

class AnalyzeResponse(BaseModel):
    reply: str
    context_used: bool
    context: Optional[str] = None

# -------------------------------------------------------
# API Endpoints
# -------------------------------------------------------

@app.get("/health")
def health():
    return {"status": "ok", "version": "1.0.0", "service": "FinPulse AI Stock Engine"}


@app.get("/api/watchlist")
def watchlist():
    """Return all tickers in the watchlist."""
    return {"tickers": WATCHLIST}


@app.get("/api/quote/{ticker}")
def quote(ticker: str):
    """Live quote for a single ticker."""
    data = get_quote(ticker.upper())
    if "error" in data and data.get("price", 0) == 0:
        raise HTTPException(status_code=404, detail=f"Could not fetch data for {ticker.upper()}")
    return data


@app.get("/api/history/{ticker}")
def history(ticker: str, period: str = "1mo"):
    """OHLCV price history for Chart.js rendering."""
    data = get_history(ticker.upper(), period)
    return data


@app.get("/api/movers")
def movers():
    """Fetch all watchlist quotes + gainers/losers."""
    return get_movers()


@app.post("/api/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest):
    """AI-powered market analysis via Groq LLaMA."""
    analyst = get_analyst()
    result = analyst.analyze(req.query)
    return AnalyzeResponse(
        reply=result["reply"],
        context_used=result["context_used"],
        context=result.get("context"),
    )


@app.post("/api/clear")
def clear_chat():
    """Clear AI analyst conversation history."""
    try:
        analyst = get_analyst()
        analyst.clear_history()
        return {"status": "success", "message": "Conversation history cleared."}
    except Exception as e:
        return JSONResponse(status_code=500, content={"status": "error", "message": str(e)})


@app.get("/api/stats")
def stats():
    """System info for the stats modal."""
    import os
    groq_active = bool(os.getenv("GROQ_API_KEY"))
    return {
        "watchlist_tickers": len(WATCHLIST),
        "data_source": "Yahoo Finance (yfinance)",
        "ai_model": "Groq LLaMA-3.3-70B Versatile" if groq_active else "Offline (no GROQ_API_KEY)",
        "ai_active": groq_active,
        "refresh_interval_sec": 30,
        "status": "online",
    }


# Mount static files (frontend)
app.mount("/", StaticFiles(directory="public", html=True), name="public")

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
