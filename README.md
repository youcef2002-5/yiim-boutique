# YIIM Boutique — Storefront & Admin Dashboard

Modern bilingual (Arabic RTL / French LTR) online storefront and full-stack admin dashboard built for **YIIM Boutique** (Mascara, Algeria).

## Features
- **Bilingual Storefront (`/`)**: Arabic & French instant switcher, category filters, quick-view product modal, live stock badges, shopping cart drawer, 58 Algerian wilayas delivery calculator, free store pickup option, and WhatsApp order confirmation.
- **SQLite Database (`db/yiim.db`)**: Zero-dependency persistence powered by Node.js built-in `node:sqlite`, with transactional stock deduction on new orders and automatic stock restoration on cancellation.
- **Protected Admin Panel (`/admin`)**:
  - Live KPI cards & order management (status updates, search, filters, customer WhatsApp button).
  - Product CRUD, instant stock steppers, and direct image uploads (`/uploads/`).
  - Password-protected **Site Images & Settings** section (update logo, hero banner, bridal banner, low-stock threshold, admin phone number, and password).

## Quick Start
Requires **Node.js 22.5+** (tested on Node.js 26). No `npm install` needed:

```bash
npm start
```

- Storefront: `http://localhost:8080`
- Admin Panel: `http://localhost:8080/admin`
- Default initial admin login (on fresh database): `admin` / `yiim2026` (override via `YIIM_ADMIN_PASSWORD` environment variable).
