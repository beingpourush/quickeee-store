# Kinetic Supply — Quickeee Shopping Flow

A responsive 5-screen mocked e-commerce checkout flow built with React, Vite, and Tailwind CSS for the Quickeee Software Development Intern engineering assignment.

- **Live Demo:** https://quickeee-store-2o22.vercel.app/
- **GitHub Repository:** https://github.com/beingpourush/quickeee-store

## Tech Stack
- **Framework & Bundler:** React + Vite
- **Styling:** Tailwind CSS (`@tailwindcss/vite`)
- **Icons:** `lucide-react`
- **State & Persistence:** React Context (`StoreContext`) with `localStorage` persistence and mocked client-side pricing/coupon/order logic

## Screens & Features

### 01 · Product Listing
- 12 desk-gear products across **Keycaps**, **Cables**, **Desk Mats**, and **Audio** categories.
- Indian currency formatting (`₹1,299`, `₹12,499`) across prices, struck-through MRP, and discount badges.
- Sorting by price (low to high, high to low) and discount percentage, plus category filtering and a resettable empty state.
- Variant selector per product card, live bag item count in the sticky header, and a skeleton loading state.

### 02 · Bag
- Displays item image, brand, name, editable variant selector (merges quantities automatically if switched to an existing variant), quantity stepper (`+` / `-`), and remove action.
- Live price breakdown: Total MRP, MRP discount, coupon discount, delivery fee, and amount payable.
- Free delivery above ₹999 (otherwise ₹49), with a dynamic *"Add ₹X more for free delivery"* prompt.
- Link to Coupons, active coupon badge with quick removal, and an empty-bag state with a return to the catalogue.

### 03 · Coupons
- 6 coupons (flat ₹ off and percentage % off with maximum discount caps), each showing code, title, description, minimum order value, and expiry date.
- Automatically grouped into **Available** and **Unavailable** (showing exact shortfall like *"Add ₹X more to unlock"*).
- Highlights the **Best Offer** for the current bag subtotal, supports copying codes, and validates manual coupon inputs with clear error messages.

### 04 · Checkout & Payment
- Saved dummy delivery addresses with address switching and adding a new address.
- Always-visible order summary (side panel on desktop, sticky bar on mobile).
- Mocked payment methods:
  - **UPI:** Quick app options (Google Pay, PhonePe, Paytm) + UPI ID format validation (`fail@upi` simulates a payment failure path so you can retry).
  - **Card:** Auto-grouped card number, **Visa / Mastercard / RuPay** detection, MM/YY expiry, CVV, and cardholder name.
  - **Net Banking:** Popular banks quick picks + full bank selector.
  - **Cash on Delivery:** Enabled only for orders under ₹5,000.
- Pay button displays the exact payable amount, stays disabled until the chosen method is valid, and blocks double-taps during processing.

### 05 · Payment Success
- Order confirmation view with entrance motion, Order ID, amount paid, payment method, date & time, items summary, delivery address, and estimated delivery date.
- **Continue Shopping** clears the bag and active coupon state and returns to the product listing.

## Thought Process & Key Decisions
- **Visual Direction:** Designed around **Kinetic Supply**, an editorial desk-hardware storefront using high-contrast ink borders, warm paper surfaces (`#F5F2EB`), signal accents (`#E84A27`), and monospaced figures for crisp price alignment.
- **Single Source of Truth for Pricing:** Kept cart mutations, coupon rules, and derived totals (`useMemo`) in `StoreContext` so item updates, coupon discounts, and delivery rules stay consistent across screens and survive page reloads.
- **Scope & Trade-offs:** Built strictly client-side with mocked data and payments as specified, prioritizing core must-have edge cases (empty states, invalid inputs, disabled states, double-tap prevention, and a mock UPI failure test case) over backend complexity.

## What I Would Improve With More Time
- Add instant keyword search and wishlist persistence on the product listing screen.
- Add an "Undo" toast on item removal and a printable/downloadable receipt view on the confirmation screen.
- Add client-side route syncing so users can share or reload specific steps directly.

## Local Setup

```bash
npm install
npm run dev