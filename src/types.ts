export type Category = 'All' | 'Women' | 'Men' | 'Footwear' | 'Accessories' | 'Beauty'

export type Variant = {
  id: string
  label: string
  stock: number
}

export type Product = {
  id: string
  brand: string
  name: string
  category: Exclude<Category, 'All'>
  mrp: number
  price: number
  image: string
  rating: number
  reviews: number
  variants: Variant[]
  badge?: string
}

export type CartItem = {
  productId: string
  variantId: string
  quantity: number
}

export type Coupon = {
  code: string
  title: string
  description: string
  type: 'percent' | 'flat'
  value: number
  minOrder: number
  maxDiscount?: number
  expiresAt: string
}

export type Address = {
  id: string
  name: string
  phone: string
  line1: string
  city: string
  pin: string
}
