# TradeLog REST API Documentation

Base URL: `/api/v1`  
Protected routes require: `Authorization: Bearer <JWT_TOKEN>`

## Health
- `GET /health` — Service & MongoDB connection health check.

## Authentication (`/auth`)
- `POST /auth/register` — Create user account (`name`, `email`, `password`, optional `currency`, `startingCapital`). Returns `{ user, token }`.
- `POST /auth/login` — Authenticate user (`email`, `password`). Returns `{ user, token }`.
- `POST /auth/logout` *(Protected)* — Client logout acknowledgment.
- `GET /auth/me` *(Protected)* — Fetch current authenticated user profile.
- `PUT /auth/profile` *(Protected)* — Update `name`, `currency`, `startingCapital`, `defaultRiskPercent`, `themePreference`, `timezone`.
- `PUT /auth/password` *(Protected)* — Change password (`currentPassword`, `newPassword`).

## Trades (`/trades`) — All Protected
- `GET /trades` — Paginated list with filters: `search`, `instrument`, `strategy`, `marketType`, `direction`, `status`, `outcome`, `startDate`, `endDate`, `sortBy`, `sortOrder`, `page`, `limit`.
- `GET /trades/meta` — Distinct instruments & strategies for the current user.
- `GET /trades/export` — Download filtered trade history as safe RFC-4180 CSV (`Content-Type: text/csv`).
- `POST /trades` — Record a new trade. Automatically computes `grossPnl`, `netPnl`, `riskAmount`, `riskRewardRatio`, `realizedR`, and `outcome`.
- `GET /trades/:id` — Get a single trade owned by the current user (`404` otherwise).
- `PUT /trades/:id` — Update a trade and recompute derived metrics.
- `DELETE /trades/:id` — Delete a trade and remove references from journal entries.

## Trading Journal (`/journal`) — All Protected
- `GET /journal` — List entries with optional `search`, `emotion`, `startDate`, `endDate`. Populates `linkedTrades`.
- `POST /journal` — Create entry (`date`, `title`, `setup`, `notes`, `emotions[]`, `mistakes`, `lessonsLearned`, `rating`, `linkedTrades[]`). Ownership of every linked trade is verified server-side.
- `GET /journal/:id` — Get a single entry.
- `PUT /journal/:id` — Update an entry.
- `DELETE /journal/:id` — Delete an entry.

## Analytics (`/analytics`) — All Protected
- `GET /analytics/dashboard` — KPIs, equity curve, monthly P&L, and recent 6 trades (supports `startDate`, `endDate`).
- `GET /analytics/performance` — `dailyPnl`, `weeklyPnl`, `monthlyPnl`, `winLoss`, `byStrategy`, `byInstrument`, `byMarketType`, `tradingFrequency`, `equityCurve`.
- `GET /analytics/risk` — `averagePlannedRR`, `averageRealizedR`, `averageWinningTrade`, `averageLosingTrade`, `expectancy`, `maxDrawdown`, `maxDrawdownPercent`, streaks, `riskPerTrade`, `drawdownCurve`, and documented `formulas`.
- `GET /analytics/calendar?year=2026&month=12` — Monthly P&L summary and trades grouped by `YYYY-MM-DD`.
