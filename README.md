# AuraTech — Consumer Electronics E-Commerce Platform

Full-stack multi-vendor e-commerce platform built with **React 19, Vite, Tailwind CSS, TanStack Query, Firebase Auth, ImgBB, Stripe, Express 5, and MongoDB**.

> Full system & security documentation: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)

## Implemented Features
- **Authentication & Security:** Firebase Email/Google Sign-In + Forgot Password, Firebase ID Token verification -> API JWT exchange, role-based guards (`GuestRoute`, `PrivateRoute`, `SellerRoute`, `RoleRoute`).
- **Storefront:** DB-driven Featured Products, URL-synced Product Catalog (search, category, brand, price range, in-stock filter, sort, pagination), Product Details with specs table & verified buyer reviews.
- **Cart & Checkout:** Persistent Cart Drawer + `/cart` page, coupon validation, **Stripe Card Checkout** (`@stripe/react-stripe-js`) & **Cash on Delivery** with atomic stock reservation.
- **Role Dashboards:**
  - **Buyer:** Order timeline tracking, printable receipts, wishlist, profile settings.
  - **Seller:** ImgBB image upload, Add/Edit/Delete inventory, incoming seller order fulfillment, Recharts activity chart.
  - **Admin:** Seller approval workflow, user role/status management, featured product control, global orders, coupon management.

## Local Setup
1. Configure **AuraTech-server**:
   - Copy `AuraTech-server/.env.example` to `AuraTech-server/.env` and fill in your credentials.
   - Run `npm install` and `npm run dev`.
2. Configure **AuraTech-client**:
   - Copy `.env.example` to `.env.local` and fill in Firebase, ImgBB, Stripe, and `VITE_API_URL=http://localhost:4000`.
   - Run `npm install` and `npm run dev`.
