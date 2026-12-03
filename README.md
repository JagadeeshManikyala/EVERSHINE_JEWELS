# EVERSHINE JEWELS

Production-ready gold jewellery catalogue, WhatsApp enquiry storefront, and admin management system built with **React + Vite + Tailwind CSS**, **FastAPI + SQLAlchemy + Alembic**, **Neon Serverless PostgreSQL**, **Cloudinary**, and **single-project Vercel deployment**.

> **Catalogue & WhatsApp Enquiry Model:** No online payment gateways or checkout carts are implemented. All customer enquiries route cleanly through WhatsApp Click-to-Chat (`https://wa.me/...`).

---

## Project Architecture

```text
evershine-jewels/
├── frontend/                  # React + Vite + Tailwind CSS SPA
│   ├── public/images/samples/ # Sample editorial jewellery assets
│   ├── src/
│   │   ├── components/        # Common, layout, product gallery/cards, admin layout
│   │   ├── contexts/          # AuthContext (HttpOnly session), SettingsContext
│   │   ├── pages/             # Home, Shop, ProductDetails, About, Contact, Admin/*
│   │   ├── services/          # Axios client, API service, whatsappService.js
│   │   ├── styles/            # Luxury gold/ivory Tailwind theme
│   │   └── utils/             # INR, weight, and Cloudinary image optimization helpers
│   └── tests/                 # Node unit tests for whatsappService.js
├── api/
│   ├── index.py               # Vercel Python Function ASGI entrypoint
│   ├── requirements.txt       # References root requirements.txt
│   └── app/
│       ├── core/              # Settings, Neon URL normalization, bcrypt + PyJWT + cookie helpers
│       ├── database/          # SQLAlchemy engine (NullPool on Vercel/Neon pooler) & session
│       ├── middleware/        # Admin JWT auth dependency (cookie + Bearer fallback)
│       ├── models/            # Admin, Category, Product, ProductImage, WebsiteSettings
│       ├── routers/           # Health, Auth, Categories, Products, Settings, Admin
│       ├── schemas/           # Pydantic v2 request/response schemas
│       ├── services/          # Business logic & Cloudinary validation/upload/delete
│       └── scripts/           # create_admin.py & seed_data.py
├── alembic/                   # Alembic database migrations (Neon PostgreSQL)
├── tests/                     # FastAPI Pytest suite
├── .python-version            # Pins Vercel Python runtime to 3.12
├── requirements.txt           # Root Python dependencies detected by Vercel
├── requirements-dev.txt       # Dev/test tools (pytest, httpx)
└── vercel.json                # Unified Vite SPA + FastAPI Python Function routing
```

---

## Required Credentials & Environment Variables

Copy `.env.example` to `.env` locally (never commit `.env`), or configure these variables in **Vercel Project Settings -> Environment Variables**:

| Variable | Description |
| :--- | :--- |
| `ENVIRONMENT` | `development` locally, `production` on Vercel |
| `DATABASE_URL` | Neon Serverless PostgreSQL URL (use the pooled `-pooler` string for Vercel) or `sqlite:///./evershine_local.db` for quick local preview |
| `JWT_SECRET_KEY` | Strong random secret (e.g. `python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `JWT_ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Session expiry in minutes (default `720`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (backend-only; never exposed in `VITE_*` variables) |
| `CLOUDINARY_UPLOAD_FOLDER` | Target folder in Cloudinary (e.g. `evershine-jewels`) |
| `FRONTEND_URL` | Production site URL (e.g. `https://your-domain.vercel.app`) |

---

## Database Setup & Migrations

Use the project virtual environment (`.venv`) so Windows uses the exact installed packages rather than a different global Python version on `PATH`.

1. Create `.env` from `.env.example` and set `DATABASE_URL` and `JWT_SECRET_KEY`.
2. Run Alembic migrations:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
```

3. Seed initial sample categories, sample products, and placeholder website settings:

```powershell
.\.venv\Scripts\python.exe -m api.app.scripts.seed_data
```

> **Note on Sample Data:** Seeded products (`EJ001`–`EJ006`), categories, and placeholder showroom details (`910000000000` WhatsApp placeholder) are clearly marked as sample data. Replace them through `/admin` before launch.

4. Create your initial admin account securely (no default passwords are hardcoded):

```powershell
.\.venv\Scripts\python.exe -m api.app.scripts.create_admin
```

---

## Local Development (Windows PowerShell)

A project virtual environment `.venv` is already configured with all backend dependencies. Always run commands through `.venv` (or activate it first with `.\.venv\Scripts\Activate.ps1`):

### 1. Backend (FastAPI on port `8000`)

```powershell
.\.venv\Scripts\python.exe -m uvicorn api.index:app --reload --port 8000
```

Swagger API documentation is available at `http://127.0.0.1:8000/api/docs`.

### 2. Frontend (React + Vite on port `5173`)

```powershell
cd frontend
npm install
npm run dev
```

Vite serves the app on `http://localhost:5173` and proxies `/api/*` requests directly to `http://127.0.0.1:8000`, matching Vercel same-origin cookie behavior.

---

## Testing

```powershell
# Backend API & security suite
.\.venv\Scripts\python.exe -m pytest -v

# WhatsApp enquiry formatting & privacy unit tests
node --test frontend/tests/whatsappService.test.mjs

# Production frontend build check
cd frontend; npm run build
```

---

## Single-Project Vercel Deployment

This repository deploys **both** the React/Vite storefront and FastAPI backend in one Vercel project using `vercel.json`:

1. Push this repository to **GitHub**.
2. Import the repository into **Vercel** (leave **Root Directory** as project root so both `frontend/` and `api/` are built together).
3. Add all production environment variables in **Vercel -> Settings -> Environment Variables**.
4. Deploy. Vercel runs:
   - `buildCommand`: `cd frontend && npm install && npm run build` (`outputDirectory`: `frontend/dist`)
   - Python Serverless Function at `/api/index.py` (using root `requirements.txt` and `.python-version` `3.12`)
   - Rewrites `/api/(.*)` to `/api/index.py` and all SPA routes (`/collections`, `/products/:id`, `/admin/*`) to `/index.html`.
5. Run `alembic upgrade head`, `seed_data`, and `create_admin` once pointing `DATABASE_URL` to your Neon production database.
6. Verify live endpoints:
   - Storefront: `https://your-domain.vercel.app/`
   - Admin Panel: `https://your-domain.vercel.app/admin`
   - API Health: `https://your-domain.vercel.app/api/health`
   - Swagger Docs: `https://your-domain.vercel.app/api/docs`
