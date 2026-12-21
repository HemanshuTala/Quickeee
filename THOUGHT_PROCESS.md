# Thought process

## Visual direction

Quickeee uses warm ivory, deep black and fresh lime as a small, confident design system. The visual language combines editorial typography with dense, useful commerce surfaces. It avoids common ecommerce gradients and oversized promotional banners.

## Framework choices

React 19 and Vite provide fast iteration and a clear component model. Zustand keeps the small cross-screen cart and checkout state simple, while persistence is limited to app data that should survive refresh.

## State and state ownership

The store owns cart items, active coupon, wishlist and saved address. Each cart item identifies both product and variant, preventing duplicate variants from merging incorrectly. Removed items are retained briefly for undo.

## Pricing

The shared pricing function stores and calculates prices in paise. It calculates MRP, product discount, coupon discount, delivery, payable amount and savings in one place. Every product, bag and checkout view consumes the same function rather than reimplementing arithmetic.

## Coupons

Coupons are validated for expiry and minimum order. Percentage offers honor a maximum discount, flat offers honor a minimum order, and one coupon is active at a time. The coupon screen ranks usable offers against the current cart.

## Mock payments

The mock flow has a processing state and blocks repeated submissions while processing. UPI, card, net banking and COD use separate UI states, with client-side validation. Failure is deterministic for UPI IDs containing `fail`, allowing retry testing. No card details enter persistent state or browser storage.

## Responsiveness and accessibility

Desktop uses multi-column editorial grids and sticky summaries. Mobile uses 360–430px layouts, two-column product grids, larger tap targets, horizontal category navigation and an expandable checkout total. Controls have labels, visible focus states, semantic markup and reduced-motion support.

## Trade-offs

The build prioritizes a reliable finished experience over backend fidelity or broad catalog features. Bundled product and campaign photography and a local mock payment service keep the build self-contained while demonstrating complete interaction flows.

## Future improvements

With more time: local image fallbacks and optimization, server-side catalog/pricing validation, route-level code splitting, stronger E2E tests and automated visual regression across supported viewport sizes.
