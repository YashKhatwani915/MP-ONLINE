# FinPulse AI — Real-Time Stock Market Dashboard & AI Analyzer

### 🔗 **Live Demo:** [https://public-theta-eight-16.vercel.app](https://public-theta-eight-16.vercel.app)

---

## 📌 About FinPulse AI

**FinPulse AI** is a premium, real-time stock market tracking dashboard and conversational AI analyst. Designed with a futuristic glassmorphic dark-mode interface, it allows users to monitor active stock watchlists, view live interactive performance charts, and converse with an AI analyst to understand market trends.

The application leverages **FastAPI** on the backend to pull live and historical stock data directly from **Yahoo Finance** (using `yfinance`), ensuring up-to-the-minute updates without requiring paid third-party APIs. The frontend uses **Chart.js** for interactive price charting across multiple timeframes (1D to 5Y) and includes an integrated chat panel powered by **Groq LLaMA-3.3-70B** for natural-language stock analyses.

---

## ⚡ Key Features

*   📈 **Live Watchlist & Movers**: Track major tickers (AAPL, TSLA, NVDA, MSFT, etc.) with real-time price updates and automatic calculation of top gainers and losers.
*   📊 **Interactive Charting**: Interactive price history charts powered by Chart.js featuring smooth rendering, point tooltips, and timeframe toggles (1D, 1M, 3M, 6M, 1Y, 5Y).
*   📋 **Detailed Stock Cards**: Detailed quote metrics including current price, change %, market cap, trailing P/E, volume, and 52-week highs/lows.
*   🤖 **AI Market Analyst**: Conversational interface with live stock data context injected into Groq LLaMA-3.3-70B to answer questions like:
    *   *"Analyze AAPL stock performance and outlook"*
    *   *"Compare TSLA vs NVDA — which has better momentum?"*
    *   *"Is NVDA overvalued at its current P/E?"*
*   🔄 **Auto-Refresh**: 30-second countdown timer that silently updates prices and cards in the background.
*   💫 **Glassmorphic Dark UI**: Modern dark theme with ambient green, blue, and gold glow orbs, sleek glass blur panels, and real-time clocks.

---

## 🛠️ Technology Stack

*   **Backend**: FastAPI (Python 3.11), Uvicorn, yfinance, Groq API Client, Pydantic, Python-dotenv
*   **Frontend**: Pure HTML5, CSS3 (Vanilla Glassmorphism), JavaScript (ES6+), Chart.js, FontAwesome
*   **DevOps**: Docker, Docker Compose, Render Config (`render.yaml`), Vercel config

---

## 🚀 How to Run Locally

1.  **Clone & Enter Project**:
    ```bash
    git clone https://github.com/YashKhatwani915/MP-ONLINE.git
    cd "MP-ONLINE/FinPulse AI (Capstone Project) - Render"
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run Application**:
    *   *Optional (for AI Chat)*: Get a free API key from [Groq Console](https://console.groq.com) and set it:
        ```bash
        export GROQ_API_KEY="your_groq_api_key"
        ```
    *   Start the FastAPI server:
        ```bash
        python main.py
        ```
    *   Open your browser to `http://localhost:8000`.
