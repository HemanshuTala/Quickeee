import { describe, expect, it } from 'vitest'
import { calculatePricing } from './pricing'
import type { Coupon, Product } from '../types'

const product: Product = {
  id: 'test',
  brand: 'TEST',
  name: 'Test product',
  category: 'Women',
  mrp: 100000,
  price: 80000,
  image: '',
  rating: 4.5,
  reviews: 10,
  variants: [{ id: 'm', label: 'M', stock: 10 }],
}

describe('calculatePricing', () => {
  it('adds delivery below ₹999 and calculates product savings', () => {
    const result = calculatePricing([{ productId: 'test', variantId: 'm', quantity: 1 }], [product])
    expect(result.totalMrp).toBe(100000)
    expect(result.productDiscount).toBe(20000)
    expect(result.delivery).toBe(4900)
    expect(result.payable).toBe(84900)
  })

  it('removes delivery at ₹999', () => {
    const result = calculatePricing([{ productId: 'test', variantId: 'm', quantity: 2 }], [product])
    expect(result.delivery).toBe(0)
  })

  it('enforces percentage coupon maximum discount', () => {
    const coupon: Coupon = { code: 'MAX', title: 'Max', description: '', type: 'percent', value: 30, minOrder: 0, maxDiscount: 25000, expiresAt: '2027-12-31' }
    const result = calculatePricing([{ productId: 'test', variantId: 'm', quantity: 2 }], [product], coupon)
    expect(result.couponDiscount).toBe(25000)
  })

  it('rejects coupons below minimum order', () => {
    const coupon: Coupon = { code: 'MIN', title: 'Min', description: '', type: 'flat', value: 50000, minOrder: 300000, expiresAt: '2027-12-31' }
    const result = calculatePricing([{ productId: 'test', variantId: 'm', quantity: 1 }], [product], coupon)
    expect(result.couponDiscount).toBe(0)
  })

  it('never makes the payable amount negative', () => {
    const coupon: Coupon = { code: 'BIG', title: 'Big', description: '', type: 'flat', value: 90000, minOrder: 0, expiresAt: '2027-12-31' }
    const result = calculatePricing([{ productId: 'test', variantId: 'm', quantity: 1 }], [product], coupon)
    expect(result.payable).toBeGreaterThanOrEqual(0)
  })

  it('rejects an expired coupon', () => {
    const coupon: Coupon = { code: 'OLD', title: 'Old', description: '', type: 'flat', value: 50000, minOrder: 0, expiresAt: '2024-01-01' }
    const result = calculatePricing([{ productId: 'test', variantId: 'm', quantity: 2 }], [product], coupon)
    expect(result.couponDiscount).toBe(0)
  })
})
