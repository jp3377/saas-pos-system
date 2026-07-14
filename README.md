# Tillo — Multi-tenant POS SaaS

A full-stack point-of-sale platform: public marketing site, owner registration, staff accounts,
POS checkout, inventory with hard stock validation, customers, expenses, and reports.

## Structure

```
backend/   Node.js + Express + MongoDB (Mongoose), JWT auth, multi-tenant by businessId
frontend/  React + Vite + Tailwind v4 + React Router
```

## Backend setup

```bash
cd backend
npm install
cp .env.example .env      # fill in MONGODB_URI and JWT_SECRET
npm run dev                # http://localhost:5000
```

No seed script — the first business is created via the frontend's "Start free trial" / register page.

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_URL=http://localhost:5000
npm run dev                 # http://localhost:5173
```

## What's real vs. what's flagged as a follow-up

Everything below is fully wired to the backend — no mock data, no placeholder pages:
- Registration/login (JWT), owner-only public signup, owner-created staff accounts
- POS checkout with hard stock validation (orders are rejected if stock is insufficient)
- Inventory: stock adjustments, full stock-history audit log, CSV import/export
- Customers: directory, purchase history, total spend
- Staff: create/edit role/deactivate/reset password, sales auto-attributed to whoever is logged in
- Expenses, and Reports (sales/inventory/product/staff/expense/profit) with CSV export
- Business-defined categories (no hardcoded business logic anywhere)
- Light/dark mode

Explicitly deferred (flagged, not faked):
- PDF/Excel report export — CSV export is implemented; PDF/Excel need an added library and were out of scope for this pass
- Loyalty points — the field exists on Customer and is tracked, but there's no redemption flow yet
- Contact page form — client-side only (opens a mail client); wire it to a real endpoint + email service before relying on it
- Fine-grained manager permissions — the `manager` role exists and is assignable, but currently shares the same permission gate as `staff` on owner-only actions; role-specific permission scoping is a distinct follow-up

## Deploying

Same pattern as most MERN apps: backend to Railway/Render, frontend to Vercel, MongoDB Atlas for the database.
Set `FRONTEND_URL` on the backend and `VITE_API_URL` on the frontend to your deployed URLs.
