/* ============================================================
   FinPulse AI — Frontend Script
   ============================================================ */

// ─────────────────────────────────────────────────────────
//  DOM References
// ─────────────────────────────────────────────────────────
const watchlistEl    = document.getElementById('watchlist-container');
const gainersEl      = document.getElementById('gainers-list');
const losersEl       = document.getElementById('losers-list');
const stockDetail    = document.getElementById('stock-detail');
const chartSection   = document.getElementById('chart-section');
const chartLabel     = document.getElementById('chart-label');
const chatWindow     = document.getElementById('chat-window');
const chatInput      = document.getElementById('chat-input');
const sendBtn        = document.getElementById('send-btn');
const clearBtn       = document.getElementById('clear-btn');
const tickerSearch   = document.getElementById('ticker-search');
const searchGoBtn    = document.getElementById('search-btn');
const statsBtn       = document.getElementById('stats-btn');
const statsModal     = document.getElementById('stats-modal');
const closeModal     = document.getElementById('close-modal');
const liveClockEl    = document.getElementById('live-clock');
const refreshBadge   = document.getElementById('refresh-countdown');
const marketStatusEl = document.getElementById('market-status-text');
const toast          = document.getElementById('toast');

let priceChart     = null;
let activeTicker   = null;
let activePeriod   = '1mo';
let refreshTimer   = null;
let countdownSec   = 30;

// ─────────────────────────────────────────────────────────
//  Utility
// ─────────────────────────────────────────────────────────
function fmt(n, digits = 2) {
    if (n == null || isNaN(n)) return 'N/A';
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function fmtCap(n) {
    if (!n) return 'N/A';
    if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
    if (n >= 1e9)  return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6)  return `$${(n / 1e6).toFixed(2)}M`;
    return `$${n.toLocaleString()}`;
}
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2600);
}

// ─────────────────────────────────────────────────────────
//  Live Clock
// ─────────────────────────────────────────────────────────
function updateClock() {
    const now = new Date();
    liveClockEl.textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        timeZone: 'America/New_York'
    }) + ' ET';
}
setInterval(updateClock, 1000);
updateClock();

// ─────────────────────────────────────────────────────────
//  Market Status
// ─────────────────────────────────────────────────────────
function updateMarketStatus() {
    const now = new Date();
    const et  = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }));
    const day = et.getDay();
    const h   = et.getHours();
    const m   = et.getMinutes();
    const mins = h * 60 + m;
    const isWeekday = day >= 1 && day <= 5;
    const isOpen    = isWeekday && mins >= 570 && mins < 960; // 9:30 – 16:00
    const isPreMkt  = isWeekday && mins >= 240 && mins < 570;

    if (isOpen)   marketStatusEl.textContent = 'Markets Open · NYSE/NASDAQ Live';
    else if (isPreMkt) marketStatusEl.textContent = 'Pre-Market Trading Active';
    else          marketStatusEl.textContent = 'Markets Closed · After Hours';
}
updateMarketStatus();
setInterval(updateMarketStatus, 60000);

// ─────────────────────────────────────────────────────────
//  Watchlist Fetch & Render
// ─────────────────────────────────────────────────────────
async function loadWatchlist() {
    try {
        const res  = await fetch(`${API_BASE_URL}/api/movers`);
        const data = await res.json();
        renderWatchlist(data.watchlist || []);
        renderMovers(data.gainers || [], data.losers || []);
    } catch (e) {
        console.error('[Watchlist Error]', e);
    }
}

function renderWatchlist(quotes) {
    watchlistEl.innerHTML = '';
    quotes.forEach(q => {
        const up     = q.change_pct >= 0;
        const arrow  = up ? '▲' : '▼';
        const cls    = up ? 'up' : 'down';
        const card   = document.createElement('div');
        card.className = `ticker-card${activeTicker === q.ticker ? ' active' : ''}`;
        card.dataset.ticker = q.ticker;
        card.innerHTML = `
            <div>
                <div class="ticker-symbol">${q.ticker}</div>
                <div class="ticker-name">${(q.name || q.ticker).substring(0, 18)}</div>
            </div>
            <div class="ticker-price-wrap">
                <div class="ticker-price">$${fmt(q.price)}</div>
                <div class="ticker-change ${cls}">${arrow} ${fmt(Math.abs(q.change_pct))}%</div>
            </div>`;
        card.addEventListener('click', () => selectTicker(q.ticker));
        watchlistEl.appendChild(card);
    });
}

function renderMovers(gainers, losers) {
    gainersEl.innerHTML = gainers.map(q => `
        <div class="mover-item" data-ticker="${q.ticker}">
            <span class="mover-sym">${q.ticker}</span>
            <span class="mover-pct up">▲ ${fmt(q.change_pct)}%</span>
        </div>`).join('');

    losersEl.innerHTML = losers.map(q => `
        <div class="mover-item" data-ticker="${q.ticker}">
            <span class="mover-sym">${q.ticker}</span>
            <span class="mover-pct down">▼ ${fmt(Math.abs(q.change_pct))}%</span>
        </div>`).join('');

    // Mover click → select ticker
    document.querySelectorAll('.mover-item').forEach(el =>
        el.addEventListener('click', () => selectTicker(el.dataset.ticker))
    );
}

// ─────────────────────────────────────────────────────────
//  Select & Detail Ticker
// ─────────────────────────────────────────────────────────
async function selectTicker(ticker) {
    activeTicker = ticker.toUpperCase();
    // Highlight sidebar card
    document.querySelectorAll('.ticker-card').forEach(c =>
        c.classList.toggle('active', c.dataset.ticker === activeTicker)
    );

    // Fetch quote & render detail
    try {
        const res  = await fetch(`${API_BASE_URL}/api/quote/${activeTicker}`);
        const q    = await res.json();
        renderDetailCard(q);
    } catch (e) {
        stockDetail.innerHTML = `<div class="detail-placeholder"><i class="fa-solid fa-triangle-exclamation"></i><p>Could not load data for ${activeTicker}</p></div>`;
    }

    // Load chart
    chartSection.style.display = 'block';
    chartLabel.textContent = `${activeTicker} · Price Chart`;
    loadChart(activeTicker, activePeriod);
}

function renderDetailCard(q) {
    const up  = q.change_pct >= 0;
    const dir = up ? '▲' : '▼';
    stockDetail.innerHTML = `
        <div class="detail-card">
            <div class="detail-main">
                <div class="detail-ticker">${q.ticker}</div>
                <div class="detail-name">${q.name || q.ticker} · ${q.exchange || ''} · ${q.sector || ''}</div>
                <div class="detail-price">$${fmt(q.price)}</div>
                <span class="detail-change ${up ? 'up' : 'down'}">
                    ${dir} $${fmt(Math.abs(q.change))} (${dir} ${fmt(Math.abs(q.change_pct))}%) today
                </span>
                <div class="detail-meta">
                    <div class="meta-pill">Market Cap: <strong>${fmtCap(q.market_cap)}</strong></div>
                    <div class="meta-pill">P/E Ratio: <strong>${q.pe_ratio ? fmt(q.pe_ratio, 1) : 'N/A'}</strong></div>
                    <div class="meta-pill">Volume: <strong>${q.volume ? q.volume.toLocaleString() : 'N/A'}</strong></div>
                    <div class="meta-pill">52W High: <strong>$${fmt(q['52w_high'])}</strong></div>
                    <div class="meta-pill">52W Low: <strong>$${fmt(q['52w_low'])}</strong></div>
                    <div class="meta-pill">Currency: <strong>${q.currency || 'USD'}</strong></div>
                </div>
            </div>
        </div>`;
}

// ─────────────────────────────────────────────────────────
//  Chart Rendering (Chart.js)
// ─────────────────────────────────────────────────────────
async function loadChart(ticker, period) {
    try {
        const res  = await fetch(`${API_BASE_URL}/api/history/${ticker}?period=${period}`);
        const data = await res.json();
        if (!data.data || data.data.length === 0) return;
        renderChart(data.data, ticker, period);
    } catch (e) {
        console.error('[Chart Error]', e);
    }
}

function renderChart(rows, ticker, period) {
    const labels = rows.map(r => r.date);
    const prices = rows.map(r => r.close);
    const first  = prices[0];
    const last   = prices[prices.length - 1];
    const isUp   = last >= first;
    const lineColor = isUp ? '#38d9a9' : '#ff6b6b';
    const fillColor = isUp
        ? 'rgba(56, 217, 169, 0.12)'
        : 'rgba(255, 107, 107, 0.12)';

    if (priceChart) priceChart.destroy();

    const ctx = document.getElementById('price-chart').getContext('2d');
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: `${ticker} Close`,
                data: prices,
                borderColor: lineColor,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: lineColor,
                fill: true,
                backgroundColor: (ctx) => {
                    const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 180);
                    g.addColorStop(0, isUp ? 'rgba(56,217,169,0.25)' : 'rgba(255,107,107,0.25)');
                    g.addColorStop(1, 'rgba(0,0,0,0)');
                    return g;
                },
                tension: 0.35,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(8,18,32,0.95)',
                    titleColor: '#7fa8c0',
                    bodyColor: '#e8f4f8',
                    borderColor: 'rgba(255,255,255,0.09)',
                    borderWidth: 1,
                    padding: 10,
                    callbacks: {
                        label: ctx => ` $${fmt(ctx.parsed.y)}`
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#3a5f7a',
                        font: { family: 'Outfit', size: 10 },
                        maxTicksLimit: 8,
                        maxRotation: 0,
                    },
                    grid: { color: 'rgba(255,255,255,0.04)' }
                },
                y: {
                    position: 'right',
                    ticks: {
                        color: '#7fa8c0',
                        font: { family: 'Outfit', size: 10 },
                        callback: v => `$${fmt(v)}`
                    },
                    grid: { color: 'rgba(255,255,255,0.04)' }
                }
            }
        }
    });
}

// ─────────────────────────────────────────────────────────
//  Period Tabs
// ─────────────────────────────────────────────────────────
document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activePeriod = btn.dataset.period;
        if (activeTicker) loadChart(activeTicker, activePeriod);
    });
});

// ─────────────────────────────────────────────────────────
//  Search
// ─────────────────────────────────────────────────────────
function doSearch() {
    const val = tickerSearch.value.trim().toUpperCase();
    if (!val) return;
    tickerSearch.value = '';
    selectTicker(val);
}
searchGoBtn.addEventListener('click', doSearch);
tickerSearch.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

// ─────────────────────────────────────────────────────────
//  AI Analyst Chat
// ─────────────────────────────────────────────────────────
sendBtn.addEventListener('click', () => sendMessage(chatInput.value.trim()));
chatInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage(chatInput.value.trim());
    }
});

document.querySelectorAll('.chip').forEach(chip =>
    chip.addEventListener('click', () => sendMessage(chip.dataset.query))
);

async function sendMessage(text) {
    if (!text) return;
    appendMessage('user', text);
    chatInput.value = '';

    const loadId = addLoading();

    try {
        const res = await fetch(`${API_BASE_URL}/api/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: text }),
        });
        const data = await res.json();
        removeLoading(loadId);
        appendMessage('bot', data.reply, data.context_used, data.context);
    } catch (e) {
        removeLoading(loadId);
        appendMessage('bot', '⚠️ Could not reach the FinPulse AI backend. Please ensure the server is running on port 8000.');
    }
}

function appendMessage(sender, text, contextUsed = false, context = null) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;

    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const icon = sender === 'bot' ? 'fa-robot' : 'fa-user';
    const avatarCls = sender === 'bot' ? 'bot-avatar' : 'user-avatar';

    // Format markdown bold + newlines
    const html = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');

    const copyBtn = sender === 'bot'
        ? `<button class="copy-btn" onclick="copyMsg(this)" title="Copy"><i class="fa-regular fa-copy"></i></button>`
        : '';

    const badges = sender === 'bot' ? `
        <span class="badge-ai"><i class="fa-solid fa-brain"></i> LLaMA-3.3</span>
        ${contextUsed ? `<span class="badge-live"><i class="fa-solid fa-signal"></i> Live Data</span>` : ''}
        ${copyBtn}
    ` : '';

    div.innerHTML = `
        <div class="avatar ${avatarCls}"><i class="fa-solid ${icon}"></i></div>
        <div class="content-wrap">
            <div class="bubble"><p>${html}</p></div>
            <div class="msg-meta"><span class="timestamp">${ts}</span>${badges}</div>
        </div>`;

    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function addLoading() {
    const id = 'ld-' + Date.now();
    const div = document.createElement('div');
    div.className = 'message bot';
    div.id = id;
    div.innerHTML = `
        <div class="avatar bot-avatar"><i class="fa-solid fa-robot"></i></div>
        <div class="content-wrap">
            <div class="bubble"><div class="loading-dots"><span></span><span></span><span></span></div></div>
        </div>`;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return id;
}

function removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function copyMsg(btn) {
    const p = btn.closest('.content-wrap').querySelector('.bubble p');
    navigator.clipboard.writeText(p.innerText);
    showToast('Response copied to clipboard!');
}

// ─────────────────────────────────────────────────────────
//  Clear Chat
// ─────────────────────────────────────────────────────────
clearBtn.addEventListener('click', async () => {
    if (!confirm('Clear AI conversation history?')) return;
    try { await fetch(`${API_BASE_URL}/api/clear`, { method: 'POST' }); } catch(e){}
    chatWindow.innerHTML = `
        <div class="message bot">
            <div class="avatar bot-avatar"><i class="fa-solid fa-robot"></i></div>
            <div class="content-wrap">
                <div class="bubble"><p>Conversation cleared. I'm ready to analyze any stock — just ask!</p></div>
                <div class="msg-meta"><span class="timestamp">Just now</span></div>
            </div>
        </div>`;
    showToast('Conversation cleared');
});

// ─────────────────────────────────────────────────────────
//  Stats Modal
// ─────────────────────────────────────────────────────────
statsBtn.addEventListener('click', async () => {
    statsModal.classList.remove('hidden');
    try {
        const res  = await fetch(`${API_BASE_URL}/api/stats`);
        const data = await res.json();
        document.getElementById('stat-tickers').textContent = data.watchlist_tickers || 8;
        document.getElementById('stat-model').textContent   = data.ai_model || 'LLaMA-3.3-70B';
    } catch(e){}
});
closeModal.addEventListener('click', () => statsModal.classList.add('hidden'));
statsModal.addEventListener('click', e => { if (e.target === statsModal) statsModal.classList.add('hidden'); });

// ─────────────────────────────────────────────────────────
//  Auto-Refresh (30s countdown)
// ─────────────────────────────────────────────────────────
function startRefreshCycle() {
    countdownSec = 30;
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => {
        countdownSec--;
        refreshBadge.textContent = `${countdownSec}s`;
        if (countdownSec <= 0) {
            loadWatchlist();
            // Refresh active quote silently
            if (activeTicker) {
                fetch(`${API_BASE_URL}/api/quote/${activeTicker}`)
                    .then(r => r.json())
                    .then(q => renderDetailCard(q))
                    .catch(() => {});
            }
            countdownSec = 30;
        }
    }, 1000);
}

// ─────────────────────────────────────────────────────────
//  Init
// ─────────────────────────────────────────────────────────
(async function init() {
    await loadWatchlist();
    // Auto-select AAPL on load
    await selectTicker('AAPL');
    startRefreshCycle();
})();
