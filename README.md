# Hyperlocal E-Commerce Platform with Nearby Store Delivery Using Cloud and Security

**Program:** BCA (Cloud and Cyber Security), Semester 6 — Amity University Online  
**Project Guide:** Pawan Saini (Full Stack Developer, 10+ years of experience)  
**Tech Stack:** React (Frontend), Laravel REST API (Backend), MySQL (Database), AWS (Cloud)

---

## Overview

Traditional e-commerce platforms ship daily essentials from distant regional warehouses, leading to late deliveries and order cancellations. This platform connects customers directly to nearby registered retail stores. At checkout, the system measures Haversine distance from the customer's delivery address to all open stores within **15 km**, verifies real-time stock for every item in the cart, and automatically assigns the order to the closest store that can fulfill the entire basket.

## Key Modules (19 Modules)

- **Customer Storefront (Modules 1–6):** Registration, login, profile & saved addresses, product search, location/PIN & 15 km nearest-store detection, shopping cart, automatic store-assigned checkout, order tracking & cancellation, Cash on Delivery & simulated online payment with receipts.
- **Store Owner & Admin Panels (Modules 7–13):** Role-specific KPI dashboards, product & category management, store onboarding with coordinates and live open/closed toggle, per-store inventory (`store_products`) with low-stock alerts, order & delivery management, customer directory, and sales reports.
- **Cyber Security (Modules 14–17):** Password strength policy + bcrypt hashing, 5-attempt 15-minute account lockout, Laravel Sanctum token authentication, Role-Based Access Control (`customer`, `store_owner`, `admin`), input validation, rate limiting, HTTP security headers, and `audit_logs`.
- **Cloud Infrastructure (Modules 18–19):** AWS EC2 (Ubuntu + Nginx + PHP 8.2) with Let's Encrypt HTTPS, daily `mysqldump` backups to AWS S3, and CloudWatch monitoring.

## Project Structure

```text
hyperlocal-ecommerce/
├── frontend/                     # React + Vite web application (Customer, Store Owner, Admin)
├── backend/                      # Laravel REST API (place hyperlocal-backend-laravel.zip contents here)
├── docs/                         # Self-contained GitHub Pages live demo (index.html)
├── PROJECT_MASTER_DOCUMENT.md    # Amity portal fields, 19-module spec, certificates, survey, viva
├── Hyperlocal_Ecommerce_Extended_Abstract.md
├── .gitignore                    # Excludes .env, node_modules, vendor, secrets
└── README.md
```

## One-Click Live Preview (GitHub Pages)

Enable **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs`** on GitHub to publish the verified interactive demo at:  
`https://social-ai-tools.github.io/hyperlocal-ecommerce/`

## Demo Accounts (Seeded / Built-in Demo Mode)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@hyperlocal.test` | `Admin@1234` |
| **Store Owner** | `owner1@hyperlocal.test` | `Owner@1234` |
| **Customer** | `customer@hyperlocal.test` | `Customer@1234` |

## Running Locally

### 1. Frontend (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
> **Dual Mode:** When `VITE_API_URL` points to a running Laravel server, the app calls the live REST API. When no backend URL is set (or `VITE_DEMO_MODE=true`), the frontend runs in interactive local demo mode using the exact Haversine 15 km + full-cart stock algorithm, 5-attempt lockout, RBAC, and audit log simulation so all 19 modules can be tested and demonstrated directly.

### 2. Backend (`backend/`)
1. Install PHP 8.2+, Composer, and MySQL.
2. Create a Laravel project in `backend/`, install `laravel/sanctum`, and copy the backend `app/`, `database/`, and `routes/api.php` files.
3. Configure `.env` (never commit `.env` to GitHub), create MySQL database `hyperlocal`, and run:
   ```bash
   php artisan migrate --seed
   php artisan serve
   ```

## Security Notice

Never commit `.env`, private keys (`.pem`), or database dumps to Git. Both `.env` and `backend/.env` are excluded in `.gitignore`.
