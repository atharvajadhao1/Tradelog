# TradeLog — Smart Trading Journal & Performance Analytics Platform

A production-ready **MERN stack** fintech SaaS application for traders to log executions, document psychology, manage risk exposure, and analyze performance from real MongoDB records.

## Problem Statement
Most retail traders track trades in static spreadsheets, losing visibility into risk-to-reward discipline, strategy profitability, drawdown curves, and emotional mistakes.

## Key Features
- **Authentication & Security:** Register/login/logout, bcrypt password hashing (12 rounds), JWT auth middleware, protected routes, strict user data isolation, rate limiting, Helmet headers, CORS allow-listing, recursive Mongo operator sanitization.
- **Dashboard:** KPI cards (Net P&L, Win Rate, Profit Factor, Total/Winning/Losing Trades, Avg Profit/Loss), Equity Curve, Monthly P&L bar chart, Recent Trades table, and date-range filters.
- **Trade Management:** Full CRUD, Open vs Closed trade distinction, Buy/Sell direction-aware P&L including fees, planned Risk Amount & R:R calculation, search & multi-filter (date, instrument, strategy, market, status), pagination, detail modal, and safe CSV export.
- **Trading Journal:** Daily notes, setups, emotion tags, discipline rating (1–5), mistakes, lessons learned, and direct links to recorded trades (ownership-verified server-side).
- **Performance Analytics:** Interactive Daily/Weekly/Monthly P&L, Cumulative Equity Curve, Winning vs Losing pie chart, Strategy-wise & Instrument-wise horizontal bar charts, and Trading Frequency chart.
- **Calendar:** Monthly P&L grid showing daily net results, green/red day counts, and clickable daily trade breakdown.
- **Risk Management:** Average planned R:R, realized R, expectancy, average winning/losing trade, max historical drawdown (amount & %), consecutive win/loss streaks, per-trade risk table, and transparent documented formulas.
- **Additional:** Dark/Light theme, User Profile & Settings (currency, starting capital, default risk %, password update), responsive sidebar navigation, loading/empty/error states.

## Technology Stack
- **Frontend:** React 18, Vite 6, Tailwind CSS 3, React Router 6, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express 4, JWT, bcryptjs, express-validator, express-rate-limit, Helmet, CORS, Morgan
- **Database:** MongoDB Atlas with Mongoose ODM
- **Testing:** Node.js built-in test runner (`node --test`), Supertest, MongoDB Memory Server
- **Deployment:** Vercel (Frontend) + Render (Backend) + MongoDB Atlas (Database)

## Architecture
```text
Browser (React + Vite on Vercel)
   │  HTTPS REST + Bearer JWT
   ▼
Express API (Node.js on Render)
   │  routes → middleware → controllers → services → models
   ▼
MongoDB Atlas (User, Trade, JournalEntry collections)
```

## Folder Structure
```text
tradelog/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/         # db.js, env.js
│       ├── models/         # User.js, Trade.js, JournalEntry.js
│       ├── middleware/     # auth.js, errorHandler.js, rateLimit.js, validate.js
│       ├── validators/     # authValidators.js, tradeValidators.js, journalValidators.js
│       ├── services/       # authService.js, tradeService.js, journalService.js, analyticsService.js
│       ├── controllers/    # authController.js, tradeController.js, journalController.js, analyticsController.js
│       ├── routes/         # index.js + resource routers
│       ├── utils/          # ApiError.js, asyncHandler.js, calculations.js, csv.js, sanitize.js
│       ├── seeds/          # seedDemo.js (optional CLI demo data)
│       └── tests/          # calculations.test.js, api.test.js
├── frontend/
│   ├── .env.example
│   ├── vercel.json
│   ├── package.json
│   └── src/
│       ├── api/            # Axios client & API modules
│       ├── context/        # AuthContext, ThemeContext, ToastContext
│       ├── components/     # layout, ui, trades, journal, charts
│       ├── pages/          # Login, Register, Dashboard, Trades, Journal, Analytics, Calendar, Risk, Settings
│       └── utils/          # constants.js, format.js
├── docs/
│   ├── API.md
│   └── DEPLOYMENT.md
├── render.yaml
└── .gitignore
```

## Local Setup

1. **Install dependencies**
   ```bash
   npm run install:all
   ```
2. **Configure environment variables**
   - Copy `backend/.env.example` → `backend/.env` and set `MONGODB_URI` and a strong `JWT_SECRET`.
   - Copy `frontend/.env.example` → `frontend/.env` (`VITE_API_URL=http://localhost:5000/api/v1`).
3. **Optional: Seed demo data (never loaded automatically)**
   ```bash
   npm run seed:demo
   ```
   Creates `demo@tradelog.app` / `DemoPass123` with 12 sample trades and 3 journal entries.
4. **Run locally**
   ```bash
   # Terminal 1
   npm run dev:backend
   # Terminal 2
   npm run dev:frontend
   ```
5. **Run tests & build**
   ```bash
   npm run test:backend
   npm run build:frontend
   ```

## Documentation
- [API Reference](docs/API.md)
- [Deployment Guide (Atlas + Render + Vercel)](docs/DEPLOYMENT.md)

## Screenshots
_Add screenshots of Dashboard, Trade Log, Analytics, Calendar, Risk Management, and Journal after deploying or seeding local demo data._

## Future Enhancements
- Broker CSV auto-import templates (Zerodha, Interactive Brokers, Binance)
- Trade chart screenshot uploads via Cloudinary
- Email reports & weekly performance digest
- Multi-account / portfolio switching

## License
MIT
