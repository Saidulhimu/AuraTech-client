# AuraTech — Complete System Architecture & Engineering Guide

## 1. System Overview
**AuraTech** is a multi-vendor consumer electronics and gadget e-commerce platform built with a **React 19 + Vite** storefront and a modular **Express 5 + MongoDB** REST API, featuring Firebase Authentication, Firebase ID Token -> JWT exchange, ImgBB media uploads, Stripe payments + Cash on Delivery, atomic inventory management, verified purchase reviews, and role-based dashboards (**Buyer**, **Seller**, **Admin**).

```
┌───────────────────────────┐         HTTPS / REST          ┌──────────────────────────────┐
│     AuraTech-client       │ ────────────────────────────► │       AuraTech-server        │
│ React 19 + TanStack Query │   Authorization: Bearer JWT   │ Express 5 + Zod + Helmet     │
│ Firebase Auth + Stripe.js │ ◄──────────────────────────── │ Firebase Admin + Stripe SDK  │
└─────────────┬─────────────┘                               └──────────────┬───────────────┘
              │ Image Upload                                               │ MongoDB Native Driver
              ▼                                                            ▼
       ┌─────────────┐                                            ┌─────────────────┐
       │  ImgBB API  │                                            │  MongoDB Atlas  │
       └─────────────┘                                            │  db: auratech   │
                                                                  └─────────────────┘
```

---

## 2. Database Schema (MongoDB `auratech`)

| Collection | Key Fields & Indexes | Purpose |
| :--- | :--- | :--- |
| `users` | `email` (unique index), `name`, `photoURL`, `phone`, `address`, `role` (`buyer` \| `seller` \| `admin`), `status` (`approved` \| `pending` \| `suspended`), `wishlist` (`ObjectId[]`), `createdAt` | User profiles, roles, seller approval state, wishlist |
| `products` | `title`, `brand`, `category`, `price`, `stock`, `description`, `specs` (object), `imageUrl`, `images` (`string[]`), `sellerEmail` (indexed), `isFeatured`, `avgRating`, `reviewCount`, `soldCount`, `createdAt` | Storefront catalog & seller inventory |
| `orders` | `orderNumber` (unique), `buyerEmail` (indexed), `items` (`[{ productId, title, price, quantity, imageUrl, sellerEmail }]`), `shippingAddress`, `paymentMethod` (`stripe` \| `cod`), `paymentStatus` (`paid` \| `unpaid`), `paymentIntentId`, `couponCode`, `discountAmount`, `shippingFee`, `subtotal`, `totalAmount`, `status` (`pending` \| `confirmed` \| `shipped` \| `delivered` \| `cancelled`), `createdAt` | End-to-end order lifecycle & seller sub-order tracking |
| `reviews` | `productId` (indexed), `buyerEmail`, `buyerName`, `rating` (1–5), `comment`, `verifiedPurchase` (`true`), `createdAt` | Verified-buyer product reviews |
| `coupons` | `code` (unique uppercase), `discountPercent`, `maxDiscount`, `minOrderAmount`, `expiresAt`, `isActive`, `usedCount` | Checkout promo codes |
| `inquiries` | `name`, `email`, `subject`, `message`, `status`, `createdAt` | Contact page inquiries |

---

## 3. Security Architecture

1. **Zero-Trust Auth Exchange (`POST /api/auth/jwt`):**
   - Client signs in with Firebase and sends the **Firebase ID Token** (`idToken`).
   - Server verifies the ID Token using `firebase-admin` (`admin.auth().verifyIdToken(idToken)`) and derives `email` and `uid` strictly from the verified token — never trusting `req.body.email`.
2. **Role & Field Whitelisting (`POST /api/users`):**
   - Request bodies are validated with **Zod**.
   - Self-registration only permits `buyer` (auto `approved`) or `seller` (`pending` until Admin approves). `admin` can never be assigned via signup.
3. **Middleware Chain (`verifyJWT` -> `verifySeller` / `verifyAdmin`):**
   - `verifyJWT` validates the `Authorization: Bearer <token>` header.
   - `verifySeller` queries MongoDB for `req.decoded.email` and requires `role === 'seller' && status === 'approved'`.
   - `verifyAdmin` requires `role === 'admin'`.
4. **Ownership Enforcement:**
   - Product updates/deletes verify `product.sellerEmail === req.decoded.email` (or Admin).
   - Order reads verify the requester is the `buyerEmail`, a `sellerEmail` on one of the order items, or an `admin`.
5. **Server-Side Pricing & Atomic Stock:**
   - Checkout and Stripe `PaymentIntent` creation never trust client prices. Server fetches product prices from MongoDB, validates coupons, and atomically decrements stock with `{ _id, stock: { $gte: qty } }` inside `$inc: { stock: -qty }` (rolling back previously decremented items if any item in the cart lacks stock).
6. **HTTP Hardening:**
   - `helmet` security headers, `express-rate-limit` on auth & API routes, and env-configured CORS origin allowlist.

---

## 4. Routing & Guard Matrix

| Route | Access | Guard | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | Public | — | Storefront landing page (Hero, Categories, Featured DB Products, Verified Reviews, FAQ) |
| `/products` | Public | — | Full catalog with URL-synced search, category, brand, price range, sort & pagination |
| `/products/:id` | Public | — | Product details, specs, stock state, quantity selector, verified reviews |
| `/about`, `/contact` | Public | — | Brand info & DB-persisted customer inquiry form |
| `/login`, `/register` | Guest Only | `GuestRoute` | Firebase Email/Google Auth, Forgot Password modal, redirects away if logged in |
| `/cart` | Public | — | Persistent localStorage shopping cart |
| `/checkout` | Private | `PrivateRoute` | Shipping details, coupon validation, Stripe Card / COD payment |
| `/dashboard` | Private | `PrivateRoute` | Redirects to `/dashboard/overview` |
| `/dashboard/overview` | Private | `PrivateRoute` | Role-aware KPIs, Recharts analytics & profile summary |
| `/dashboard/profile` | Private | `PrivateRoute` | Update name, ImgBB avatar, phone & default address |
| `/dashboard/my-orders` | Buyer | `BuyerRoute` | Order tracking timeline & printable invoice |
| `/dashboard/wishlist` | Buyer | `BuyerRoute` | Saved wishlist products |
| `/dashboard/add-products` | Seller | `SellerRoute` | Add listing with ImgBB upload & specs |
| `/dashboard/my-products` | Seller | `SellerRoute` | Inventory management with edit modal & delete |
| `/dashboard/seller-orders` | Seller | `SellerRoute` | Manage orders containing seller's products |
| `/dashboard/admin/users` | Admin | `AdminRoute` | Approve pending sellers, manage roles/status |
| `/dashboard/admin/products` | Admin | `AdminRoute` | Toggle featured items, moderate listings |
| `/dashboard/admin/orders` | Admin | `AdminRoute` | Global order management |
| `/dashboard/admin/coupons` | Admin | `AdminRoute` | Create/toggle promo codes |

---

## 5. REST API Reference

### Auth & Users
- `POST /api/auth/jwt` — Exchange verified Firebase ID token for API JWT
- `POST /api/users` — Upsert user profile on signup/Google login
- `GET /api/users/me` — Get current authenticated user profile (`verifyJWT`)
- `PATCH /api/users/profile` — Update own profile (`verifyJWT`)
- `PATCH /api/users/wishlist` — Toggle product in user's wishlist (`verifyJWT`)
- `GET /api/users` — List all users (`verifyJWT`, `verifyAdmin`)
- `PATCH /api/users/:id/status` — Approve/suspend seller or update role (`verifyJWT`, `verifyAdmin`)

### Products
- `GET /api/products` — Query catalog (`search`, `category`, `brand`, `minPrice`, `maxPrice`, `inStock`, `featured`, `sort`, `page`, `limit`)
- `GET /api/products/:id` — Single product details
- `GET /api/products/seller/my` — Authenticated seller's listings (`verifyJWT`, `verifySeller`)
- `POST /api/products` — Create product (`verifyJWT`, `verifySeller`)
- `PATCH /api/products/:id` — Update product (`verifyJWT`, `verifySeller` + ownership or `admin`)
- `DELETE /api/products/:id` — Delete product (`verifyJWT`, `verifySeller` + ownership or `admin`)
- `PATCH /api/products/:id/featured` — Toggle featured flag (`verifyJWT`, `verifyAdmin`)

### Orders & Payments
- `POST /api/payments/create-payment-intent` — Compute authoritative total & create Stripe `PaymentIntent` (`verifyJWT`)
- `POST /api/orders` — Validate stock atomically, verify Stripe payment if applicable, create order (`verifyJWT`)
- `GET /api/orders/my` — Buyer's orders (`verifyJWT`)
- `GET /api/orders/seller` — Seller's relevant orders (`verifyJWT`, `verifySeller`)
- `GET /api/orders/admin/all` — All orders + revenue metrics (`verifyJWT`, `verifyAdmin`)
- `PATCH /api/orders/:id/status` — Advance order status (`verifyJWT`, seller/admin or buyer cancel on `pending`)

### Reviews, Coupons & Contact
- `GET /api/reviews/product/:productId` — Reviews for a product
- `GET /api/reviews/featured` — Recent top-rated reviews for Home page
- `POST /api/reviews` — Submit verified-purchase review (`verifyJWT`)
- `POST /api/coupons/validate` — Validate promo code (`verifyJWT`)
- `GET /api/coupons` / `POST /api/coupons` / `PATCH /api/coupons/:id` — Admin coupon management
- `POST /api/contact` — Submit support inquiry
