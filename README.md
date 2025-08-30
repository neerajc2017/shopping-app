# E-commerce Mobile App Suite (Starter)

This is a **full-stack starter** for a mobile e-commerce app, including:
- `mobile` – React Native (Expo) buyer app
- `server` – Node.js/Express API with SQLite via Prisma (seeded data)
- `admin` – Lightweight admin panel served by the API

> This is an MVP scaffold that covers all major flows: auth, browsing, cart, checkout (mock payment/UPI placeholder), orders, coupons, wishlist, addresses, notifications (local), returns, and basic admin CRUD. Integrations for payments/logistics are stubbed with clear TODOs.

## Quick Start

### 0) Requirements
- Node.js LTS (>=18)
- npm or yarn
- (optional) Android Studio / Xcode for running the mobile app

### 1) Install & Run the API
```bash
cd server
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```
The API runs at `http://localhost:4000`.

### 2) Start the Mobile App
```bash
cd mobile
npm install
npm start
```
Use Expo to run on emulator or physical device. The app expects API at `http://localhost:4000` (see `mobile/src/config.ts`).

### 3) Admin Panel
With the API running, open `http://localhost:4000/admin` for a minimal admin UI (Products, Orders, Coupons).

---

## What’s Included
- Auth: email + OTP (mocked), JWT sessions
- Product catalog with categories, search, filters
- Wishlist, Cart, Coupons, Address book
- Checkout with COD + Mock Payment (UPI stub)
- Orders with status, tracking notes
- Returns/Refund requests flow
- Notifications: local (example) + push-ready stubs
- Basic analytics endpoints
- Admin: product CRUD, inventory, order status updates, coupon management

## Notes
- Replace `JWT_SECRET` in `server/.env`.
- Replace mock payment & logistics with real integrations (Razorpay, Shiprocket, etc.).
- This is a teaching-quality scaffold—tighten security and validation before production.
