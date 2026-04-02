<div align="center">

# 📈 EdgeFlo — Local Trading Superapp

**A discipline-first forex trading companion that runs entirely on your machine.**  
No subscriptions. No backend. No data sent anywhere. Everything lives in your browser.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)](https://vite.dev)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![localStorage](https://img.shields.io/badge/Storage-localStorage-orange?style=flat-square)]()

</div>

---

## 🧭 What is EdgeFlo?

EdgeFlo is a **local-first trading journal and risk management app** built for forex traders who want one clean workspace instead of juggling 10 different tools.

It covers your **entire trading loop** — from pre-market preparation to post-trade review — with a focus on discipline, consistency, and self-awareness.

> Built as a local clone inspired by [EdgeFlo.com](https://www.edgeflo.com). No affiliation.

---

## ✨ Features

### 🏦 Multi-Account Support
- Create unlimited accounts: **Personal, Demo, Funded, Prop Firm, Challenge, Custom**
- Switch between accounts instantly with one click — no password required
- All data (trades, plans, notes, logs) is **fully isolated per account**
- Colour-coded with emoji identifiers for quick visual recognition

### 📊 Dashboard
- Live **equity curve** chart with area fill
- **P&L bar chart** per trade
- Key statistics: Win Rate, Profit Factor, Avg Win/Loss, Best/Worst Trade, Discipline Score
- **P&L Calendar** — full monthly heat map showing profit/loss intensity per day
  - Click any day to see individual trade breakdown
  - Monthly stats panel: total P&L, win days, loss days, best/worst day
  - Green/red intensity scales with trade size
- Filter all data by: All Time / 7 Days / 30 Days

### 📓 Trade Journal
- Manually log every trade with full detail:
  - Pair, Direction, Timeframe, Setup type, Entry/SL/TP, P&L, R:R ratio
  - Emotion at entry, Notes, Lesson learned
- **3 dedicated MTF chart image slots**: MTF · HTF · 4HTF
- Additional screenshots (unlimited, labelled)
- **Full-screen image lightbox** — click any screenshot to expand
- Filter trades by All / Long / Short / Wins / Losses
- Search by pair, notes, setup, or emotion

### 🛡️ Risk Management
- **Position Size Calculator** with auto pip values by pair
  - 20+ pairs across Majors, Crosses, Metals, Indices, Crypto
  - Select a pair → pip size and value auto-fill instantly
  - Results: Standard Lots, Mini Lots, Micro Lots, Total Units
  - Honest accuracy labelling: ✓ Exact vs ≈ Approximate with formulas shown
- **Risk:Reward Calculator** — entry/SL/TP → 1:X ratio, breakeven win %
- **Account Risk Settings** — balance, risk %, max daily/weekly loss, max trades
- **Drawdown Tracker** — start/peak/current balance → % drawdown + recovery needed
- **Trading Rules Guardrails** — editable personal rules checklist, toggle on/off
- **Kelly Criterion & Expected Value** — optimal position sizing from your win rate

### 📋 Plan & Notebook
- Create **Trade Plans** with entry criteria, invalidation, management rules
- Interactive **pre-market checklist** per plan (tick off before each session)
- Set one plan as **Active** — it shows pinned during your session
- **Notebook** — free-form notes with tags (Strategy, Review, Mindset, Setup, etc.)

### 📰 Economic Calendar
- High-impact forex events with currency flags, impact level, actual vs forecast vs previous
- Filter by: Today / Tomorrow / High Impact / currency
- Beat/miss indicators with ▲▼ arrows
- ⚠️ Note: Demo data is shown. See [Integrating Live News](#integrating-live-news) to connect a real API.

### 🌿 Sanctuary (Mental Reset)
- **Mental state check-in** before trading (Calm, Anxious, FOMO, Revenge, Frustrated, Overconfident)
- Visual warning when emotional state is dangerous for trading
- **Box Breathing exercise** (4-4-4-2) with animated circular timer
- **Trading affirmations** to reinforce discipline
- Session history log

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18 or higher
- npm (comes with Node.js)

### Installation

```bash
# 1. Clone or unzip the project
git clone https://github.com/yourusername/edgeflo-app.git
cd edgeflo-app

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open your browser at **http://localhost:5173**

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🗂️ Project Structure

```
edgeflo-app/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx          # Navigation + account switcher
│   │   ├── AccountSwitcher.jsx  # Multi-account dropdown
│   │   └── PnlCalendar.jsx      # Monthly P&L heat map calendar
│   ├── pages/
│   │   ├── Dashboard.jsx        # Stats, charts, calendar
│   │   ├── Journal.jsx          # Trade log + image upload
│   │   ├── RiskManagement.jsx   # Calculators + guardrails
│   │   ├── PlanNotebook.jsx     # Plans + notes
│   │   ├── News.jsx             # Economic calendar
│   │   └── Sanctuary.jsx        # Mental reset
│   ├── store.js                 # localStorage data layer (account-scoped)
│   ├── index.css                # Global styles (Apple glass theme)
│   ├── App.jsx                  # Router + account key management
│   └── main.jsx                 # Entry point
├── public/
├── index.html
├── vite.config.js
└── package.json
```

---

## 💾 Data Storage

All data is stored in **localStorage** — it never leaves your browser.

| Data Type         | Storage Key Pattern          |
|-------------------|------------------------------|
| Trades            | `ef_trades_{accountId}`      |
| Plans             | `ef_plans_{accountId}`       |
| Notes             | `ef_notes_{accountId}`       |
| Sanctuary Logs    | `ef_sanctuary_{accountId}`   |
| Risk Settings     | `ef_risk_settings`           |
| Accounts List     | `ef_accounts_list`           |
| Active Account    | `ef_active_account`          |

> ⚠️ Clearing browser data or localStorage will erase all trades. Consider exporting important data regularly (export feature is a planned addition).

---

## 📡 Integrating Live News

The Economic Calendar currently uses demo/mock data. To connect a live feed:

### Option 1: TradingEconomics API (Recommended — paid)
```js
// Replace generateNews() in News.jsx with:
const res = await fetch('https://api.tradingeconomics.com/calendar?c=YOUR_API_KEY');
const data = await res.json();
```
→ [tradingeconomics.com/api](https://tradingeconomics.com/api)

### Option 2: ForexFactory (Unofficial scraping)
ForexFactory doesn't have an official API. You'd need a proxy/backend to scrape their calendar page.

### Option 3: Investing.com Calendar
Similar to ForexFactory — requires a scraping layer or a third-party wrapper.

---

## 🧮 Pip Value Accuracy

| Pair Type                  | Accuracy | Notes |
|----------------------------|----------|-------|
| EUR/USD, GBP/USD, AUD/USD, NZD/USD | ✅ **Exact** | Always $10/pip per standard lot (USD account) |
| USD/JPY, USD/CAD, USD/CHF  | ⚠️ **Approximate** | Changes with live exchange rate |
| All cross pairs (EUR/GBP, GBP/JPY…) | ⚠️ **Approximate** | Depends on multiple rates |
| Metals, Indices, Crypto    | ⚠️ **Broker-dependent** | Contract sizes vary by broker |

**Always verify pip values on your broker's trade ticket before placing a trade.**

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 8 | Build tool / dev server |
| React Router DOM 7 | Client-side routing |
| Recharts | Charts (equity curve, bar chart) |
| Lucide React | Icons |
| localStorage | All data persistence |
| CSS Variables | Theming (Apple Liquid Glass) |
| System fonts | No external font dependencies |

---

## 🎨 Design

- **Theme**: Apple Liquid Glass — frosted white cards, soft purple accents
- **Typography**: System fonts (`-apple-system, SF Pro, Helvetica Neue`) — loads instantly, no network required
- **Responsive**: Sidebar + scrollable main content
- **Animations**: Smooth transitions, modal slide-up, lightbox fade

---

## 🗺️ Roadmap

- [ ] Export trades to CSV / Excel
- [ ] Import trades from MT4/MT5 statement
- [ ] Weekly review template
- [ ] Dark mode toggle
- [ ] Live pip values via free exchange rate API
- [ ] Trade tagging and filtering by tag
- [ ] Streak tracker (consecutive win days)
- [ ] Backup / restore all data as JSON

---

## 📄 License

MIT — free to use, modify, and distribute.

---

## 🙏 Acknowledgements

Inspired by [EdgeFlo](https://www.edgeflo.com) — a trading discipline platform built by Brad Goh.  
This is an independent local implementation for personal use.

---

<div align="center">
  <sub>Built with React + Vite · Runs 100% locally · No accounts, no subscriptions, no tracking</sub>
</div>
