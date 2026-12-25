# Macche Dubati — Strictly One-Off Hand-Stitched Recycled Saree Blankets

Full-stack e-commerce storefront, customer accounts (with Email OTP registration), order tracking, and admin portal for **Macche Dubati** (Macche Village, Belagavi, Karnataka).

## Tech Stack
- **Frontend:** Angular 19 + Tailwind CSS (`frontend/`)
- **Backend API:** Python FastAPI + SQLAlchemy (`backend/`)
- **Database:** MySQL 8 (`backend/sql/schema.sql`, with SQLite fallback for local testing)
- **Payments:** Razorpay (UPI, Cards, Netbanking) with atomic 1-of-1 reservation locking & HMAC verification
- **Media:** Cloudinary (free tier) or local `/uploads` fallback, plus dynamic SVG patchwork fallback

---

## 1. Run Locally

### Option A: With Docker (MySQL 8 + FastAPI)
```bash
docker compose up -d --build
```
FastAPI starts on `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`) connected to MySQL 8 (exposed on host port `3307` to avoid conflicts with local MySQL).

### Option B: Without Docker (Python + SQLite or Local MySQL)
```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Run Angular Frontend
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200` (Storefront), `http://localhost:4200/track` (Order Tracker), `http://localhost:4200/account` (Customer Login / OTP Register), or `http://localhost:4200/admin` (Admin Portal).
- Default local admin credentials (change in `.env` before going live!):
  - Email: `admin@macchedubati.in`
  - Password: `ChangeMe123!`

---

## 2. Cheapest Stack to Go Live (₹0 / Month Free Tier Setup)

You can deploy the entire stack for **₹0/month** on free tiers (and only pay for your `.in` / `.com` domain + Razorpay transaction fees):

### Step 1: Free Managed MySQL Database
- Create a free MySQL database on **Aiven** (Free Plan, 1 GB storage) or **TiDB Cloud Starter** (MySQL-compatible, 5 GB free).
- Run `backend/sql/schema.sql` once, or let FastAPI auto-create tables & seed initial data on boot.
- Copy the connection string:
  `mysql+pymysql://USER:PASSWORD@HOST:PORT/macche_dubati?charset=utf8mb4`

### Step 2: Free Image CDN (Cloudinary) & Email OTP (SMTP)
- Sign up at **Cloudinary** (free tier: 25 credits/month) and grab `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL` (e.g., Brevo 300/day free tier or Gmail App Password) for customer registration OTP emails.

### Step 3: Deploy Python FastAPI Backend (Render Free Tier / Koyeb / Railway)
- On **Render.com** -> **New Blueprint** (uses `backend/render.yaml`) or **New Web Service** (`rootDir: backend`, build: `pip install -r requirements.txt`, start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
- Add environment variables (`ENVIRONMENT=production`, `DATABASE_URL`, `CORS_ORIGINS`, `JWT_SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RAZORPAY_*`, `CLOUDINARY_*`, `SMTP_*`).

### Step 4: Configure Razorpay
1. Create a Razorpay account & complete KYC (or use Test Keys first).
2. In Razorpay Dashboard -> **Account & Settings -> API Keys**, copy **Key ID** and **Key Secret**.
3. Under **Webhooks**, add `https://<your-api-domain>/api/webhooks/razorpay` and select events `payment.captured` and `order.paid`. Copy the Webhook Secret into `RAZORPAY_WEBHOOK_SECRET`.

### Step 5: Deploy Angular Frontend (Vercel / Netlify / Cloudflare Pages — Free)
1. Set your live API URL in `frontend/src/environments/environment.prod.ts`.
2. Import the `frontend` folder into **Vercel** (`frontend/vercel.json` included) or **Netlify** (`frontend/netlify.toml` included).
3. Connect your custom domain (e.g., `macchedubati.in`) with automatic free SSL.
