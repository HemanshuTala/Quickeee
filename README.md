# Quickeee

Quickeee is a polished, responsive Indian ecommerce storefront built as a five-screen React experience.

## Live project

- Storefront: https://adorable-tanuki-6f9b3a.netlify.app/
- Source repository: https://github.com/HemanshuTala/Quickeee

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
npm run package:netlify
```

## Mock payments

Use fictional information only. UPI offers Google Pay, PhonePe, Paytm and a demo ID; including `fail` in the ID demonstrates failure and retry. Card validation accepts a supported 16-digit Visa, Mastercard or RuPay demo number, a future MM/YY expiry, a 3-digit CVV and a cardholder name. Card details stay in memory and are never saved. Net banking and COD are mocked; COD is disabled when the payable amount is ₹5,000 or more.

## Design decisions

The warm ivory, deep ink and fresh lime system creates an editorial Indian retail identity. Desktop layouts use deliberate asymmetry and sticky summaries; mobile layouts reduce to compact cards, horizontal category navigation and an expandable checkout summary.

## Known limitations

Products and payments are mocked. Product photography is bundled locally. Checkout is not connected to a real courier or payment provider.

## Future improvements

Add a content backend, server-side pricing verification, product detail routes and end-to-end Playwright coverage.
