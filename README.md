# Quickeee

Quickeee is a polished, responsive Indian ecommerce storefront built as a five-screen React experience.

## Features

- Editorial product discovery with search, categories, sorting, variants and wishlist
- Persistent shopping bag with quantity controls, removal and undo
- Shared paise-based pricing engine for MRP, discounts, coupons and delivery
- Coupon eligibility, manual codes, best-offer highlighting and removal
- Address and payment validation for UPI, cards, net banking and COD
- Mock payment success/failure/retry flow with duplicate-pay protection
- Animated order confirmation and downloadable text receipt

## Stack

React 19, Vite, TypeScript, React Router, Zustand, Framer Motion, Tailwind CSS, React Hook Form, Zod, Lucide, Sonner, Vitest and Playwright.

## Architecture

- `src/pages`: route-level screens
- `src/components`: shared layout
- `src/data.ts`: fictional product and coupon catalogs
- `src/store.ts`: persisted cart, wishlist and checkout state
- `src/lib/pricing.ts`: centralized integer-paise pricing logic
- `src/types.ts`: domain types

Cart, coupon and address data persist through Zustand. Card numbers, CVV and temporary payment credentials are never persisted.

## Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Commands

```bash
npm run build
npm run lint
npm test
npm run dev
npm run preview
```

## Mock payments

Use fictional information only. A UPI ID in the form `name@bank` succeeds; including `fail` in the UPI ID demonstrates failure and retry. Card validation accepts only a 16-digit fictional number, current/future MM/YY expiry and a 3-digit CVV. COD is disabled when the payable amount is ₹5,000 or more.

## Design decisions

The warm ivory, deep ink and fresh lime system creates an editorial Indian retail identity. Desktop layouts use deliberate asymmetry and sticky summaries; mobile layouts reduce to compact cards, horizontal category navigation and an expandable checkout summary.

## Known limitations

Products and payments are mocked. Images use remote Unsplash URLs. Checkout is not connected to a real courier or payment provider.

## Future improvements

Add real image assets and a content backend, server-side pricing verification, product detail routes, accessible multi-step checkout and end-to-end Playwright coverage.
