import os
import yfinance as yf
from groq import Groq
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

# ------------------------------------------------------------
# Watchlist of popular tickers
# ------------------------------------------------------------
WATCHLIST = ["AAPL", "MSFT", "GOOGL", "TSLA", "AMZN", "NVDA", "META", "NFLX"]

SECTOR_MAP = {
    "AAPL": "Technology", "MSFT": "Technology", "GOOGL": "Technology",
    "TSLA": "Automotive / EV", "AMZN": "E-Commerce / Cloud",
    "NVDA": "Semiconductors", "META": "Social Media / Ad-Tech",
    "NFLX": "Streaming / Entertainment",
}

# ------------------------------------------------------------
# System prompt for AI Analyst
# ------------------------------------------------------------
ANALYST_PROMPT = """You are FinPulse AI, an elite financial analyst and market strategist with deep expertise in equities, macroeconomics, and technical analysis.

**Your Role:**
- Provide sharp, data-driven analysis of stocks and market trends
- Interpret live market data provided in the context below
- Give actionable insights: bullish/bearish signals, key levels, catalysts
- Keep responses concise but insightful — no fluff

**Formatting Rules:**
1. **Bold** key figures, ticker symbols, and important terms
2. Use bullet points for multi-part analysis
3. Always end with a 📊 **Quick Take** (1–2 sentence verdict)
4. Never give explicit buy/sell advice — frame as "signals suggest" or "technicals indicate"

**Live Market Context:**
{context}
"""

# ------------------------------------------------------------
# Data Functions
# ------------------------------------------------------------

def get_quote(ticker: str) -> dict:
    """Fetch live quote data for a single ticker."""
    try:
        t = yf.Ticker(ticker.upper())
        info = t.info
        hist = t.history(period="2d", interval="1d")

        price = info.get("currentPrice") or info.get("regularMarketPrice") or info.get("previousClose", 0)
        prev_close = info.get("previousClose") or info.get("regularMarketPreviousClose", price)
        change = price - prev_close
        change_pct = (change / prev_close * 100) if prev_close else 0

        return {
            "ticker": ticker.upper(),
            "name": info.get("longName") or info.get("shortName", ticker),
            "price": round(price, 2),
            "change": round(change, 2),
            "change_pct": round(change_pct, 2),
            "market_cap": info.get("marketCap"),
            "pe_ratio": info.get("trailingPE"),
            "volume": info.get("volume") or info.get("regularMarketVolume"),
            "avg_volume": info.get("averageVolume"),
            "52w_high": info.get("fiftyTwoWeekHigh"),
            "52w_low": info.get("fiftyTwoWeekLow"),
            "sector": info.get("sector") or SECTOR_MAP.get(ticker.upper(), "N/A"),
            "exchange": info.get("exchange", "N/A"),
            "currency": info.get("currency", "USD"),
        }
    except Exception as e:
        print(f"[Quote Error] {ticker}: {e}")
        return {"ticker": ticker.upper(), "error": str(e), "price": 0, "change": 0, "change_pct": 0}


def get_history(ticker: str, period: str = "1mo") -> dict:
    """Fetch OHLCV price history for charting."""
    valid_periods = {"1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y"}
    if period not in valid_periods:
        period = "1mo"
    try:
        t = yf.Ticker(ticker.upper())
        # Choose interval based on period
        interval = "1h" if period in ("1d", "5d") else "1d"
        hist = t.history(period=period, interval=interval)
        hist = hist.dropna()

        data = []
        for dt, row in hist.iterrows():
            data.append({
                "date": dt.strftime("%Y-%m-%d %H:%M") if interval == "1h" else dt.strftime("%Y-%m-%d"),
                "open": round(float(row["Open"]), 2),
                "high": round(float(row["High"]), 2),
                "low": round(float(row["Low"]), 2),
                "close": round(float(row["Close"]), 2),
                "volume": int(row["Volume"]),
            })
        return {"ticker": ticker.upper(), "period": period, "interval": interval, "data": data}
    except Exception as e:
        print(f"[History Error] {ticker}: {e}")
        return {"ticker": ticker.upper(), "period": period, "data": [], "error": str(e)}


def get_movers() -> dict:
    """Fetch all watchlist quotes and compute gainers/losers."""
    quotes = []
    for ticker in WATCHLIST:
        q = get_quote(ticker)
        if "error" not in q:
            quotes.append(q)

    sorted_quotes = sorted(quotes, key=lambda x: x.get("change_pct", 0), reverse=True)
    gainers = [q for q in sorted_quotes if q.get("change_pct", 0) > 0][:4]
    losers = [q for q in sorted_quotes if q.get("change_pct", 0) <= 0][-3:][::-1]

    return {
        "watchlist": quotes,
        "gainers": gainers,
        "losers": losers,
        "timestamp": datetime.utcnow().isoformat() + "Z",
    }


# ------------------------------------------------------------
# AI Analyst Engine
# ------------------------------------------------------------

class StockAnalyst:
    def __init__(self):
        self.chat_history: list = []
        api_key = os.getenv("GROQ_API_KEY")
        self.groq = Groq(api_key=api_key) if api_key else None

    def _build_context(self, query: str) -> str:
        """Extract ticker from query and build live data context."""
        # Detect tickers mentioned in the query (uppercase 1-5 letter words)
        import re
        mentioned = re.findall(r'\b([A-Z]{1,5})\b', query.upper())
        known = set(WATCHLIST)
        tickers = [t for t in mentioned if t in known] or ["AAPL"]

        parts = []
        for ticker in tickers[:2]:
            q = get_quote(ticker)
            if "error" not in q:
                direction = "▲" if q["change_pct"] >= 0 else "▼"
                parts.append(
                    f"{q['name']} ({ticker}): ${q['price']} {direction}{abs(q['change_pct'])}% today. "
                    f"Market Cap: ${q.get('market_cap', 'N/A'):,} | P/E: {q.get('pe_ratio', 'N/A')} | "
                    f"52W High: ${q.get('52w_high', 'N/A')} | 52W Low: ${q.get('52w_low', 'N/A')} | "
                    f"Sector: {q.get('sector', 'N/A')}"
                )
        return "\n".join(parts) if parts else "No specific ticker data available."

    def clear_history(self):
        self.chat_history.clear()

    def analyze(self, query: str) -> dict:
        """Run AI analysis on a query with live market context."""
        if not self.groq:
            return {
                "reply": "⚠️ AI Analyst is offline — GROQ_API_KEY not configured. The stock dashboard and charts are fully functional. Set GROQ_API_KEY as an environment variable to enable AI market analysis.",
                "context_used": False,
            }

        context = self._build_context(query)
        system_msg = ANALYST_PROMPT.replace("{context}", context)

        messages = [{"role": "system", "content": system_msg}]
        messages.extend(self.chat_history[-8:])
        messages.append({"role": "user", "content": query})

        try:
            response = self.groq.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=0.6,
                max_tokens=900,
            )
            reply = response.choices[0].message.content

            self.chat_history.append({"role": "user", "content": query})
            self.chat_history.append({"role": "assistant", "content": reply})
            if len(self.chat_history) > 16:
                self.chat_history = self.chat_history[-16:]

            return {"reply": reply, "context_used": True, "context": context}
        except Exception as e:
            return {"reply": f"Analysis error: {e}", "context_used": False}


# Singleton
_analyst: StockAnalyst | None = None

def get_analyst() -> StockAnalyst:
    global _analyst
    if _analyst is None:
        _analyst = StockAnalyst()
    return _analyst
