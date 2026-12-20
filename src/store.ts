import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Address, CartItem, Coupon } from './types'

type Store = {
  cart: CartItem[]
  coupon?: Coupon
  wishlist: string[]
  address?: Address
  removedItem?: CartItem
  addItem: (productId: string, variantId: string) => void
  setQuantity: (productId: string, variantId: string, quantity: number) => void
  removeItem: (productId: string, variantId: string) => void
  undoRemove: () => void
  setCoupon: (coupon?: Coupon) => void
  toggleWishlist: (productId: string) => void
  setAddress: (address: Address) => void
  clearCart: () => void
}

export const useStore = create<Store>()(persist((set) => ({
  cart: [],
  wishlist: [],
  addItem: (productId, variantId) => set((state) => {
    const existing = state.cart.find((item) => item.productId === productId && item.variantId === variantId)
    return {
      cart: existing
        ? state.cart.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item)
        : [...state.cart, { productId, variantId, quantity: 1 }],
    }
  }),
  setQuantity: (productId, variantId, quantity) => set((state) => ({
    cart: state.cart.map((item) => item.productId === productId && item.variantId === variantId
      ? { ...item, quantity: Math.max(1, quantity) }
      : item),
  })),
  removeItem: (productId, variantId) => set((state) => {
    const removed = state.cart.find((item) => item.productId === productId && item.variantId === variantId)
    return { removedItem: removed, cart: state.cart.filter((item) => !(item.productId === productId && item.variantId === variantId)) }
  }),
  undoRemove: () => set((state) => state.removedItem ? {
    cart: [...state.cart, state.removedItem],
    removedItem: undefined,
  } : state),
  setCoupon: (coupon) => set({ coupon }),
  toggleWishlist: (productId) => set((state) => ({
    wishlist: state.wishlist.includes(productId)
      ? state.wishlist.filter((id) => id !== productId)
      : [...state.wishlist, productId],
  })),
  setAddress: (address) => set({ address }),
  clearCart: () => set({ cart: [], coupon: undefined, removedItem: undefined }),
}), {
  name: 'quickeee-store',
  partialize: (state) => ({ cart: state.cart, coupon: state.coupon, wishlist: state.wishlist, address: state.address }),
}))
