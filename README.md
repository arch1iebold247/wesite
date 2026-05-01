# CommercePro: React + Express + Stripe Ecommerce Starter

A production-oriented starter for an ecommerce store with customer accounts, admin accounts, stock and price management, shipping fees, Stripe Checkout, purchase counting, and threshold-based unique customer codes.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: Prisma with SQLite for local development. For production, switch Prisma to PostgreSQL.
- Payments: Stripe Checkout Sessions plus signed Stripe webhooks
- Authentication: JWT bearer tokens with bcrypt password hashing
- Authorization: `CUSTOMER` and `ADMIN` roles

## Features included

### Customer storefront

- Public product listing with stock and pricing.
- Cart with quantity management.
- Account registration and login are required before checkout.
- Checkout redirects to Stripe Checkout.
- Account page shows purchase count and reward code.

### Admin dashboard

- Add products.
- Adjust stock quantities.
- Set prices in minor currency units, e.g. `5900` = £59.00.
- Activate or deactivate products.
- Create shipping rules.
- View customer purchase counts.
- Generate or replace customer unique codes.
- Add/promote admin accounts by email.

### Payment and order flow

1. Customer creates account or logs in.
2. Customer adds products to cart.
3. Backend validates product IDs, current prices, and stock.
4. Backend creates a pending order.
5. Backend creates a Stripe Checkout Session.
6. Customer pays on Stripe-hosted Checkout.
7. Stripe calls `/api/stripe/webhook`.
8. Webhook verifies the Stripe signature, marks the order paid, decrements stock, increments purchase count, and assigns a unique code when the threshold is reached.

## Local setup

### 1. Install dependencies

```bash
cd ecommerce-starter
npm install
npm run install:all
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:

```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-this-with-a-long-random-secret"
CLIENT_URL="http://localhost:5173"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
PORT=4000
PURCHASE_THRESHOLD=5
```

Edit `client/.env` if the API URL changes:

```bash
VITE_API_URL="http://localhost:4000/api"
```

### 3. Create and seed the database

```bash
npm --prefix server run prisma:migrate -- --name init
npm --prefix server run seed
```

Seed admin account:

- Email: `admin@example.com`
- Password: `ChangeMeAdmin123!`

Change this immediately for real usage.

### 4. Start the app

```bash
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Stripe setup

1. Create a Stripe account and use test mode.
2. Put your test secret key in `server/.env` as `STRIPE_SECRET_KEY`.
3. Install and log in to the Stripe CLI.
4. Forward webhooks locally:

```bash
stripe listen --forward-to localhost:4000/api/stripe/webhook
```

5. Copy the displayed webhook signing secret into `STRIPE_WEBHOOK_SECRET`.
6. Restart the backend.
7. Use a Stripe test card such as `4242 4242 4242 4242` with any future expiry and CVC.

The integration uses server-side Checkout Session creation and webhook signature verification. Stripe recommends creating a new Checkout Session for each payment attempt and verifying webhook signatures with the raw request body.

## Managing products

Log in as an admin and open **Admin**.

- Use **Products** to create a product.
- Prices are stored as integer cents/pence. Example: `2499` means £24.99.
- Stock updates happen in the dashboard and are decremented only after Stripe confirms payment.
- Deactivate a product to hide it from the public store.

## Managing shipping fees

Open **Admin → Shipping**.

Shipping rules are selected by the highest active `minSubtotalCents` less than or equal to the cart subtotal.

Example:

- `Standard`: min subtotal `0`, fee `499`
- `Free shipping over £75`: min subtotal `7500`, fee `0`

The matching shipping fee is added as a Stripe Checkout line item.

## Managing customer accounts and purchase counts

Open **Admin → Customers**.

- `purchaseCount` increments after a paid order is confirmed by webhook.
- A customer's unique code is generated automatically when `purchaseCount >= PURCHASE_THRESHOLD` and the customer does not already have a code.
- Admins can manually generate or replace a code.

## Managing admin accounts

Open **Admin → Admins**.

- Enter an email and temporary password.
- Existing customer accounts are promoted to admin when their email matches.
- In production, replace the temporary password workflow with email invitation and mandatory password reset.

## Production deployment

### Backend

Recommended targets: Render, Fly.io, Railway, AWS ECS, or a container platform.

Production changes to make:

1. Use PostgreSQL instead of SQLite.
2. Update `prisma/schema.prisma` datasource provider to `postgresql`.
3. Set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `PURCHASE_THRESHOLD` as protected environment variables.
4. Run migrations during deployment:

```bash
npm --prefix server run prisma:generate
npx --prefix server prisma migrate deploy
npm --prefix server run start
```

5. Register a production Stripe webhook endpoint:

```text
https://your-api-domain.com/api/stripe/webhook
```

Subscribe to `checkout.session.completed`.

### Frontend

Recommended targets: Vercel, Netlify, Cloudflare Pages, S3 + CloudFront.

Set:

```bash
VITE_API_URL="https://your-api-domain.com/api"
```

Build:

```bash
npm --prefix client run build
```

Deploy `client/dist`.

## Security checklist before launch

- Use HTTPS everywhere.
- Store secrets only in environment variables.
- Use PostgreSQL or another managed production database.
- Rotate the seeded admin credentials.
- Add email verification and password reset.
- Add CSRF protection if switching from bearer tokens to cookies.
- Add order idempotency safeguards for additional webhook event types.
- Add audit logs for admin stock, price, shipping, and role changes.
- Validate available stock again in the payment-confirmation transaction for high-volume stores.
- Consider Stripe Tax if tax calculation is required.
- Add tests for auth, admin permissions, checkout creation, and webhook handling.

## Important files

```text
client/src/App.jsx                 Main React application
client/src/admin/AdminDashboard.jsx Admin product, shipping, customer, and admin management
client/src/context/AuthContext.jsx  Customer/admin auth state
client/src/context/CartContext.jsx  Cart state
server/src/routes/auth.js           Register/login/me endpoints
server/src/routes/products.js       Public/admin product endpoints
server/src/routes/checkout.js       Stripe Checkout and webhook logic
server/src/routes/admin.js          Shipping, customer, code, and admin endpoints
server/prisma/schema.prisma         Database schema
server/prisma/seed.js               Starter data and seeded admin
```
