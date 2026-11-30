# Nexora Marketplace — Demo Accounts & Walkthrough

Use the credentials below to explore all three portals of the Nexora marketplace demonstration. All portals share the same browser `localStorage` database (`nexora_db_v4`), so actions in one portal immediately reflect in the others.

---

## Demo Credentials

### 1. Customer Account
- **Portal:** http://localhost:3000/#/login
- **Email:** `amelia@example.com`
- **Password:** `demo1234`
- **Capabilities:** Browse products, filter/search catalog, save wishlist items, manage shopping cart, complete simulated checkout, view order history, and track order statuses.

### 2. Vendor Account (Approved)
- **Portal:** http://localhost:3000/vendor
- **Email:** `nora@ateliernora.com`
- **Password:** `demo1234`
- **Capabilities:** View sales dashboard & analytics, create/edit/delete products, manage inventory stock levels, update vendor-specific order fulfillment statuses (`New`, `Processing`, `Shipped`, `Delivered`), and edit store settings.

### 3. Admin Account
- **Portal:** http://localhost:3000/admin
- **Email:** `admin@nexora.market`
- **Password:** `admin1234`
- **Capabilities:** Monitor marketplace KPIs, approve/reject/suspend/reactivate vendor applications, moderate products, manage categories, inspect customer & order records, and configure platform commission & shipping rates.

---

## End-to-End Multi-Vendor Demo Walkthrough

1. **Register a New Vendor:**
   - Open http://localhost:3000/vendor and switch to **Apply as a Vendor**.
   - Fill in your store details and submit. You will see a **Pending Approval** screen (unapproved vendors cannot publish products).
2. **Approve the Vendor as Admin:**
   - Open http://localhost:3000/admin in another tab and sign in with `admin@nexora.market` / `admin1234`.
   - Go to **Vendors**, find your new application, and click **Approve**.
3. **Publish a Product:**
   - Return to the Vendor Portal tab and click **Check Approval Status** (or refresh).
   - Go to **Products → Add Product**, create an item with price and stock, and save.
4. **Shop & Checkout as Customer:**
   - Open http://localhost:3000/#/shop in a tab and find your newly published product.
   - Add it to the cart and proceed to **Checkout**.
   - *(Optional)* Enter a card ending in `0000` or CVC `000` to test the simulated payment decline, then use any other card details (e.g., `4242 4242 4242 4242`, CVC `424`) to place the order.
5. **Fulfill & Track the Order:**
   - In the **Vendor Portal → Orders**, locate the new order and advance its status (e.g., `Processing` → `Shipped` → `Delivered`).
   - In the **Customer Storefront → Account → Orders** and **Admin Console → Orders**, observe the updated order status and decremented product inventory.
