import type { CartItem, Coupon, Product } from '../types'

export type Pricing = {
  totalMrp: number
  productDiscount: number
  couponDiscount: number
  delivery: number
  payable: number
  savings: number
  subtotal: number
}

function couponExpired(expiresAt: string, now: number) {
  const expiryDate = Date.parse(`${expiresAt}T00:00:00.000Z`)
  return !Number.isFinite(expiryDate) || now >= expiryDate + 86400000
}

export function calculatePricing(items: CartItem[], products: Product[], coupon?: Coupon, now = Date.now()): Pricing {
  let totalMrp = 0
  let subtotal = 0
  for (const item of items) {
    const product = products.find((entry) => entry.id === item.productId)
    if (!product) continue
    totalMrp += product.mrp * item.quantity
    subtotal += product.price * item.quantity
  }

  let couponDiscount = 0
  if (coupon) {
    if (!couponExpired(coupon.expiresAt, now) && subtotal >= coupon.minOrder) {
      couponDiscount = coupon.type === 'percent'
        ? Math.floor(subtotal * coupon.value / 100)
        : coupon.value
      if (coupon.maxDiscount) couponDiscount = Math.min(couponDiscount, coupon.maxDiscount)
    }
  }

  const delivery = subtotal > 99900 ? 0 : (subtotal > 0 ? 4900 : 0)
  const payable = Math.max(0, subtotal - couponDiscount + delivery)
  const productDiscount = totalMrp - subtotal

  return { totalMrp, productDiscount, couponDiscount, delivery, payable, savings: productDiscount + couponDiscount, subtotal }
}

export function couponStatus(coupon: Coupon, subtotal: number, now = Date.now()) {
  if (couponExpired(coupon.expiresAt, now)) return 'Expired'
  if (subtotal < coupon.minOrder) return `Add ${formatInr(coupon.minOrder - subtotal)} more`
  return 'Available'
}

export const formatInr = (paise: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(paise / 100)
