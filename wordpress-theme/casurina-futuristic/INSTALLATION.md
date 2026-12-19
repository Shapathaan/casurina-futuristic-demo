# CASURINA FUTURISTIC — WordPress Theme Installation Guide

> **Safety Notice:** Always test this theme on a **staging copy** of `casurina.in` first before activating on the live store. Do **not** modify your live database when testing.

## 1. Install via WordPress Admin
1. Log in to **WordPress Admin → Appearance → Themes → Add New → Upload Theme**.
2. Choose **`CASURINA-FUTURISTIC-THEME.zip`**.
3. Click **Install Now**, then **Live Preview** (recommended on staging) or **Activate**.

## 2. What Is Preserved Automatically
Because this theme does **not** alter the WordPress database or override core WooCommerce `cart.php` / `checkout.php` templates:
- All existing **WooCommerce products**, descriptions, SKUs, categories, and **variations (`Color` / `Size`)** stay intact.
- All existing **customers**, **orders**, **coupons**, **shipping zones**, and **taxes** stay intact.
- All installed **payment gateway plugins** (UPI, Razorpay, PhonePe, Stripe, Cash on Delivery, etc.) continue working natively on `/cart/` and `/checkout/`.
- All **SEO-friendly URLs / permalinks** and SEO plugins continue operating through standard `wp_head()` and `wp_footer()` hooks.

## 3. Recommended Post-Activation Settings
1. **Settings → Reading:** Ensure your homepage is set to a **Static Page** so `front-page.php` renders the compiled futuristic showroom experience.
2. **Appearance → Customize → Site Identity:** Optionally upload your custom logo (defaults cleanly to `assets/images/Casurina-Logo.png`).
3. **Appearance → Menus:** Assign your primary menu to **Primary Navigation** (fallback links point automatically to `/shop/`, `/product-category/bra/`, `/product-category/panty/`, `/product-category/two-pieces-set/`, `/about-us/`).
4. **Permalinks:** Visit **Settings → Permalinks → Save Changes** once to flush rewrite rules if needed.

## 4. Rebuilding Front-Page Assets (Optional Developer Workflow)
After updating the React source and running `npm run build`:
1. Copy the contents of `dist/` into `wordpress-theme/casurina-futuristic/assets/app/`.
2. Copy `public/img/Casurina-Logo.png`, `public/img/guaranteed-safe-checkout-filled.png`, and `public/img/lingerie-cursor.png` into `wordpress-theme/casurina-futuristic/assets/images/`.
3. `functions.php` automatically discovers hashed `index-*.css` and `index-*.js` files via `glob()` and injects `window.__CASURINA_WP__` — no manual hash updates required.
4. Re-zip the `casurina-futuristic` directory so `style.css` sits one level inside the ZIP root (`casurina-futuristic/style.css`).

## 5. Verification Note
- Local PHP CLI (`php -l`) was not installed in the build environment; test activation on a WordPress staging site running PHP 7.4+ (PHP 8.1/8.2 recommended) and WooCommerce 7+.
