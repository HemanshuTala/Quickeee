import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { Header } from '../components/Header'
import { products } from '../data'
import { useStore } from '../store'
import { calculatePricing, formatInr } from '../lib/pricing'
import { AnimatedNumber, JourneyProgress } from '../components/motion-system'

export function Bag() {
  const cart = useStore((state) => state.cart)
  const coupon = useStore((state) => state.coupon)
  const setQuantity = useStore((state) => state.setQuantity)
  const changeVariant = useStore((state) => state.changeVariant)
  const removeItem = useStore((state) => state.removeItem)
  const undoRemove = useStore((state) => state.undoRemove)
  const setCoupon = useStore((state) => state.setCoupon)
  const pricing = calculatePricing(cart, products, coupon)
  const progress = Math.min(100, (pricing.subtotal / 100000) * 100)

  function remove(productId: string, variantId: string, name: string) {
    removeItem(productId, variantId)
    toast.custom((id) => (
      <div className="undo-toast-card">
        <span><strong>{name}</strong> removed from your bag</span>
        <button onClick={() => { undoRemove(); toast.dismiss(id); toast.success('Item restored to your bag') }}>Undo</button>
      </div>
    ), { id: `removed-${productId}-${variantId}`, duration: 5000 })
  }

  function updateVariant(productId: string, currentVariantId: string, nextVariantId: string, stockLimit: number) {
    const currentItem = cart.find((item) => item.productId === productId && item.variantId === currentVariantId)
    const nextItem = cart.find((item) => item.productId === productId && item.variantId === nextVariantId)
    if (!currentItem || currentItem.quantity + (nextItem?.quantity ?? 0) > stockLimit) {
      toast.error('There is not enough stock to switch to that variant')
      return
    }
    changeVariant(productId, currentVariantId, nextVariantId, stockLimit)
    toast.success('Bag variant updated')
  }

  return (
    <>
      <Header />
      <main className="page-shell bag-page">
        <div className="page-title"><p className="eyebrow">Your selection</p><h1>Shopping bag <span>({cart.reduce((sum, item) => sum + item.quantity, 0)})</span></h1></div>
        {cart.length > 0 && <JourneyProgress stage="bag" />}
        {cart.length === 0 ? (
          <div className="empty-bag"><p>Your bag is waiting for something good.</p><Link className="primary-button" to="/">Continue shopping</Link></div>
        ) : (
          <div className="bag-layout">
            <section className="bag-items">
              <AnimatePresence initial={false}>
              {cart.map((item) => {
                const product = products.find((entry) => entry.id === item.productId)!
                const variant = product.variants.find((entry) => entry.id === item.variantId)
                return (
                  <motion.article className="bag-item" key={`${item.productId}-${item.variantId}`} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -18, height: 0, paddingBlock: 0 }} transition={{ duration: .22 }}>
                    <img src={product.image} alt={product.name} />
                    <div className="bag-item-details">
                      <p className="product-brand">{product.brand}</p>
                      <h3>{product.name}</h3>
                      <p className="variant-label">Variant / {variant?.label}</p>
                      <div className="variant-row bag-variant-row" role="group" aria-label={`Change variant for ${product.name}`}>
                        {product.variants.map((option) => {
                          const existing = cart.find((entry) => entry.productId === item.productId && entry.variantId === option.id)
                          const isCurrent = option.id === item.variantId
                          const unavailable = option.stock === 0 || (!isCurrent && item.quantity + (existing?.quantity ?? 0) > option.stock)
                          return (
                            <button
                              key={option.id}
                              type="button"
                              className={isCurrent ? 'selected' : ''}
                              aria-label={`${option.label}${isCurrent ? ', selected' : ''}`}
                              aria-pressed={isCurrent}
                              disabled={isCurrent || unavailable}
                              title={option.stock === 0 ? 'Out of stock' : unavailable ? 'Not enough stock for this quantity' : option.label}
                              onClick={() => updateVariant(item.productId, item.variantId, option.id, option.stock)}
                            >
                              {option.label}
                            </button>
                          )
                        })}
                      </div>
                      <div className="bag-item-actions">
                        <div className="quantity">
                          <button aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => setQuantity(item.productId, item.variantId, item.quantity - 1)}><Minus size={14} /></button>
                          <AnimatePresence mode="popLayout" initial={false}><motion.span key={item.quantity} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>{item.quantity}</motion.span></AnimatePresence>
                          <button aria-label="Increase quantity" disabled={item.quantity >= (variant?.stock ?? 0)} onClick={() => setQuantity(item.productId, item.variantId, item.quantity + 1)}><Plus size={14} /></button>
                        </div>
                        <button className="remove-button" onClick={() => remove(item.productId, item.variantId, product.name)}><Trash2 size={15} /> Remove</button>
                      </div>
                    </div>
                    <div className="bag-item-price"><strong>{formatInr(product.price * item.quantity)}</strong><s>{formatInr(product.mrp * item.quantity)}</s></div>
                  </motion.article>
                )
              })}
              </AnimatePresence>
            </section>
            <aside className="summary-card">
              <h2>Order summary</h2>
              <div className="delivery-progress">
                <div><span>{pricing.subtotal > 99900 ? 'You unlocked free delivery' : `${formatInr(Math.max(0, 100000 - pricing.subtotal))} away from free delivery`}</span><strong>{pricing.delivery === 0 ? 'FREE' : formatInr(pricing.delivery)}</strong></div>
                <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
              </div>
              {coupon ? (
                <div className="applied-coupon"><span><strong>{coupon.code}</strong> applied</span><button onClick={() => setCoupon(undefined)}>Remove</button></div>
              ) : (
                <Link className="coupon-link" to="/coupons">Apply a coupon <ArrowRight size={16} /></Link>
              )}
              <dl className="price-list">
                <div><dt>Total MRP</dt><dd>{formatInr(pricing.totalMrp)}</dd></div>
                <div><dt>Product discount</dt><dd className="saving">−{formatInr(pricing.productDiscount)}</dd></div>
                {coupon && <div><dt>Coupon discount</dt><dd className="saving">−{formatInr(pricing.couponDiscount)}</dd></div>}
                <div><dt>Delivery</dt><dd>{pricing.delivery === 0 ? 'Free' : formatInr(pricing.delivery)}</dd></div>
              </dl>
              <div className="summary-total"><div><span>Total</span><strong><AnimatedNumber value={pricing.payable} format={formatInr} /></strong></div><p>Inclusive of all taxes</p></div>
              <p className="total-saving">You save <AnimatedNumber value={pricing.savings} format={formatInr} /> on this order</p>
              <Link className="primary-button" to="/checkout">Continue to checkout <ArrowRight size={17} /></Link>
            </aside>
          </div>
        )}
      </main>
    </>
  )
}
