# TradeLog Deployment Guide

Deploy publicly with **MongoDB Atlas** (database), **Render** (backend API), and **Vercel** (frontend SPA).

## 1. MongoDB Atlas Setup
1. Create a free M0 cluster at MongoDB Atlas.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow connections from `0.0.0.0/0` (or Render's outbound IPs).
4. Copy the connection string and replace `<username>`, `<password>`, and add database name `/tradelog`:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tradelog?retryWrites=true&w=majority
   ```

## 2. Backend Deployment on Render
1. Push your repository to GitHub (confirm no `.env` files are tracked).
2. Create a new **Web Service** on Render (or connect via `render.yaml` Blueprint).
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/v1/health`
4. Environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `JWT_SECRET=<generate-64-char-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CORS_ORIGINS=https://<your-vercel-domain>.vercel.app`
5. Verify live health endpoint: `https://<your-render-url>.onrender.com/api/v1/health`.

## 3. Frontend Deployment on Vercel
1. Import the GitHub repository on Vercel.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Environment variable:
   - `VITE_API_URL=https://<your-render-url>.onrender.com/api/v1`
4. Deploy. `frontend/vercel.json` handles React Router SPA rewrites and security headers.
5. Go back to Render and confirm `CORS_ORIGINS` matches your exact Vercel production URL (no trailing slash).

## 4. Post-Deployment Checklist
- Register a new user account on the live frontend URL.
- Add a Closed Buy trade, a Closed Sell trade, and an Open trade.
- Confirm Dashboard KPIs, Analytics charts, Calendar, Risk metrics, and Journal linked trades update cleanly.
- Export CSV and verify file downloads properly.
- Test reloading `/trades` and `/analytics` directly (verifies Vercel SPA rewrites).
