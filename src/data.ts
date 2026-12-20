import type { Coupon, Product } from './types'

export const products: Product[] = [
  { id: 'q1', brand: 'SUTA', name: 'Mul Chanderi Saree', category: 'Women', mrp: 699000, price: 499000, image: '/products/product-1.jpg', rating: 4.8, reviews: 124, variants: [{ id: 'rose', label: 'Rose', stock: 8 }, { id: 'ivory', label: 'Ivory', stock: 0 }], badge: 'Bestseller' },
  { id: 'q2', brand: 'THE CHIKANKARI', name: 'Ivory Handloom Kurta', category: 'Women', mrp: 349000, price: 279000, image: '/products/product-2.jpg', rating: 4.6, reviews: 89, variants: [{ id: 'xs', label: 'XS', stock: 4 }, { id: 's', label: 'S', stock: 7 }, { id: 'm', label: 'M', stock: 9 }] },
  { id: 'q3', brand: 'JUNOON', name: 'Linen Overshirt', category: 'Men', mrp: 429000, price: 319000, image: '/products/product-3.jpg', rating: 4.7, reviews: 61, variants: [{ id: 'm', label: 'M', stock: 6 }, { id: 'l', label: 'L', stock: 3 }] },
  { id: 'q4', brand: 'MONDAY SWIM', name: 'Relaxed Co-ord Set', category: 'Women', mrp: 549000, price: 389000, image: '/products/product-4.jpg', rating: 4.5, reviews: 73, variants: [{ id: 's', label: 'S', stock: 5 }, { id: 'm', label: 'M', stock: 5 }] },
  { id: 'q5', brand: 'SNEAKER LAB', name: 'Court Low Sneakers', category: 'Footwear', mrp: 599000, price: 479000, image: '/products/product-5.jpg', rating: 4.9, reviews: 156, variants: [{ id: '7', label: 'UK 7', stock: 4 }, { id: '8', label: 'UK 8', stock: 6 }, { id: '9', label: 'UK 9', stock: 0 }], badge: 'New' },
  { id: 'q6', brand: 'SALT WATER', name: 'Leather Sling Bag', category: 'Accessories', mrp: 399000, price: 299000, image: '/products/product-6.jpg', rating: 4.4, reviews: 48, variants: [{ id: 'black', label: 'Black', stock: 7 }, { id: 'tan', label: 'Tan', stock: 4 }] },
  { id: 'q7', brand: 'EARTH RHYTHMS', name: 'Glass Skin Ritual', category: 'Beauty', mrp: 249000, price: 189000, image: '/products/product-7.jpg', rating: 4.8, reviews: 112, variants: [{ id: 'set', label: 'Full set', stock: 11 }] },
  { id: 'q8', brand: 'NOMAD', name: 'Washed Denim Jacket', category: 'Men', mrp: 459000, price: 349000, image: '/products/product-8.jpg', rating: 4.6, reviews: 92, variants: [{ id: 'm', label: 'M', stock: 5 }, { id: 'l', label: 'L', stock: 2 }] },
  { id: 'q9', brand: 'KALKI', name: 'Pearl Drop Earrings', category: 'Accessories', mrp: 289000, price: 209000, image: '/products/product-9.jpg', rating: 4.7, reviews: 67, variants: [{ id: 'gold', label: 'Gold', stock: 9 }, { id: 'silver', label: 'Silver', stock: 6 }] },
  { id: 'q10', brand: 'MELLOW', name: 'Everyday Leather Tote', category: 'Accessories', mrp: 649000, price: 489000, image: '/products/product-10.jpg', rating: 4.9, reviews: 188, variants: [{ id: 'one', label: 'One size', stock: 4 }], badge: 'Limited' },
  { id: 'q11', brand: 'AAVA', name: 'Cotton Block Print Set', category: 'Women', mrp: 379000, price: 299000, image: '/products/product-11.jpg', rating: 4.5, reviews: 54, variants: [{ id: 's', label: 'S', stock: 3 }, { id: 'm', label: 'M', stock: 8 }] },
  { id: 'q12', brand: 'SOLE STORY', name: 'Minimal Leather Flats', category: 'Footwear', mrp: 329000, price: 249000, image: '/products/product-12.jpg', rating: 4.6, reviews: 80, variants: [{ id: '6', label: 'UK 6', stock: 5 }, { id: '7', label: 'UK 7', stock: 6 }] },
]

export const coupons: Coupon[] = [
  { code: 'QUICK20', title: '20% off, just for you', description: 'Extra saving on your entire cart', type: 'percent', value: 20, minOrder: 99900, maxDiscount: 50000, expiresAt: '2027-12-31' },
  { code: 'FLAT500', title: 'Flat ₹500 off', description: 'On orders above ₹4,999', type: 'flat', value: 50000, minOrder: 499900, expiresAt: '2027-12-31' },
  { code: 'WELCOME300', title: 'Welcome saving', description: 'Flat ₹300 off on your first order', type: 'flat', value: 30000, minOrder: 299900, expiresAt: '2027-12-31' },
  { code: 'STYLE10', title: 'Fashion favorite', description: '10% off on fashion picks', type: 'percent', value: 10, minOrder: 149900, maxDiscount: 25000, expiresAt: '2027-12-31' },
  { code: 'EXPIRED50', title: 'Celebration offer', description: 'This deal has expired', type: 'flat', value: 50000, minOrder: 0, expiresAt: '2024-01-01' },
]
