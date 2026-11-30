# Nexora — Multi-Vendor Marketplace Demo

Nexora is a curated multi-vendor e-commerce marketplace demonstration built with a static HTML, CSS, and vanilla JavaScript architecture. It connects three portals—Customer Storefront, Vendor Portal, and Admin Console—through a shared `localStorage`-backed data layer (`nexora_db_v4`) with cross-tab synchronization.

## Architecture & Technologies

- **Frontend:** Vanilla HTML5, CSS3 (`assets/theme.css`, `assets/shop.css`), and modular ES6+ JavaScript (no build step or framework required). Tailwind CSS 4.1 is loaded via CDN in the HTML entry points as an optional utility layer, while custom CSS provides the complete styling system.
- **Routing:** Hash-based SPA routing within each portal (`#/shop`, `#/product/p1`, `#/vendors`, etc.), paired with clean-URL HTTP redirects in `server.js` so direct visits and refreshes work seamlessly.
- **Shared Data Layer (`assets/store.js`):** Single `localStorage` store (`nexora_db_v4`) seeded with 7 vendors, 12 products, 5 customers, 18 orders, categories, and platform settings. Changes in one portal propagate across tabs via `window.addEventListener('storage', ...)`.
- **Local Server (`server.js`):** Zero-dependency Node.js HTTP server (`http`, `fs`, `path`) serving all three portals, static assets, MIME types, clean URL redirects, and path-traversal protection.

## Prerequisites

- **Node.js** 18+ (for running `server.js`)

## Running Locally

1. Start the zero-dependency development server from the project root:
   ```bash
   npm start
   # or
   node server.js
   ```
2. Open any of the three portals in your browser:
   - **Customer Storefront:** http://localhost:3000/ (hash routes such as `/#/shop`, `/#/product/p1`, `/#/cart`, `/#/login`)
   - **Vendor Portal:** http://localhost:3000/vendor (hash routes such as `/vendor#/overview`, `/vendor#/products`, `/vendor#/orders`)
   - **Admin Console:** http://localhost:3000/admin (hash routes such as `/admin#/overview`, `/admin#/vendors`, `/admin#/orders`)

Clean URLs such as `/login`, `/shop`, `/vendor/dashboard`, and `/admin/vendors` automatically redirect to their corresponding hash routes so direct access and page refreshes work cleanly.

## Deploying to Vercel

Nexora is configured for **static deployment on Vercel** via [`vercel.json`](./vercel.json) with no build step or serverless functions required.

### 1. Prepare a GitHub Repository

From the project root:
```bash
git init
git add .
git commit -m "Prepare Nexora marketplace for Vercel static deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Confirm the project settings (automatically read from `vercel.json`):
   - **Framework Preset:** `Other`
   - **Build Command:** *(none / empty)*
   - **Output Directory:** `.`
3. Click **Deploy**.

Alternatively, deploy from the CLI:
```bash
npx vercel --prod
```

### 3. Vercel Portal URL Structure

Once deployed to `https://<your-project>.vercel.app`:
- **Customer Storefront:** `https://<your-project>.vercel.app/` (`/#/shop`, `/#/categories`, `/#/product/[id]`, `/#/cart`, `/#/checkout`, `/#/account`, `/#/login`, `/#/register`)
- **Vendor Portal:** `https://<your-project>.vercel.app/vendor` (`/vendor#/overview`, `/vendor#/products`, `/vendor#/orders`, `/vendor#/inventory`, `/vendor#/analytics`, `/vendor#/store`)
- **Admin Console:** `https://<your-project>.vercel.app/admin` (`/admin#/overview`, `/admin#/vendors`, `/admin#/products`, `/admin#/customers`, `/admin#/orders`, `/admin#/categories`, `/admin#/analytics`, `/admin#/settings`)

`vercel.json` rewrites `/`, `/vendor`, and `/admin` to `pages/index.html`, `pages/vendor/index.html`, and `pages/admin/index.html`, and redirects clean sub-paths (e.g. `/login`, `/vendor/dashboard`, `/admin/vendors`) to their hash-routed equivalents so browser refreshes never produce a 404. [`.vercelignore`](./.vercelignore) excludes local-only files (`server.js`, docs) from the static deployment bundle.

## Demo Accounts

See [DEMO_ACCOUNTS.md](./DEMO_ACCOUNTS.md) for full walkthroughs.

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **Customer** | `amelia@example.com` | `demo1234` | http://localhost:3000/#/login |
| **Vendor** | `nora@ateliernora.com` | `demo1234` | http://localhost:3000/vendor |
| **Admin** | `admin@nexora.market` | `admin1234` | http://localhost:3000/admin |

## Project Structure

```text
nexora-marketplace/
├── server.js               # Zero-dependency Node.js dev server
├── package.json            # npm start / dev scripts
├── pages/
│   ├── index.html          # Customer Storefront entry
│   ├── vendor/index.html   # Vendor Portal entry
│   └── admin/index.html    # Admin Console entry
├── assets/
│   ├── store.js            # Shared localStorage data store, seed data, helpers
│   ├── shop.js             # Storefront core, cart, catalog, product detail
│   ├── shop2.js            # Storefront checkout, account, auth, 404
│   ├── dash.js             # Shared Vendor/Admin dashboard shell
│   ├── vendor.js           # Vendor portal views & logic
│   ├── admin.js            # Admin console views & logic
│   ├── theme.css           # Shared design tokens, typography, dashboard styles
│   └── shop.css            # Customer storefront styles
├── images/                 # 20 local PNG product/category/hero images
└── fonts/                  # 18 local DM Sans & Instrument Serif TTF fonts
```

## Key Features

- **Customer Storefront:** Browse curated collections, search, filter by category/price/vendor, sort, view product & vendor pages, manage cart & wishlist, apply simulated checkout (including test card decline via card ending `0000` or CVC `000`), and track orders.
- **Vendor Portal:** Register new vendor applications (pending approval), sign in, manage products (create, edit, delete), track inventory, fulfill multi-vendor order items, view revenue analytics, and update store settings.
- **Admin Console:** Approve/reject/suspend/reactivate vendors, moderate products, manage categories, inspect customer & order records, view marketplace analytics, and configure commission & shipping settings.

## Limitations (Demo Scope)

- **Browser-local persistence:** Data is stored in `localStorage` (`nexora_db_v4`) within a single browser profile and does not persist across different devices or browsers.
- **Simulated payments:** Checkout is a client-side simulation (card ending `0000` or CVC `000` simulates a payment decline; any other valid-looking input succeeds). No real payment processor is connected.
- **Demo authentication:** Passwords and admin seed credentials are stored in client-side seed data for demonstration convenience only.

## Production Requirements

To deploy Nexora for production use, replace the demo layer with:
1. A server-side database (e.g., PostgreSQL / Supabase) with row-level security.
2. Token/session-based authentication (e.g., JWT or HTTP-only cookies) with hashed passwords and server-side RBAC.
3. A real payment gateway (e.g., Stripe Connect for multi-vendor split payouts).
4. Object storage/CDN for vendor-uploaded product imagery and transactional email notifications.
