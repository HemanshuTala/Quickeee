import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, PackageCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { Header } from '../components/Header'
import { products } from '../data'
import { formatInr } from '../lib/pricing'
import { AnimatedNumber, StaggerContainer, StaggerItem } from '../components/motion-system'

type LastOrder = {
  id: string
  amount: number
  payment: 'upi' | 'card' | 'netbanking' | 'cod'
  date: string
  cart: { productId: string; variantId: string; quantity: number }[]
}

export function Success() {
  const orderCardRef = useRef<HTMLDivElement>(null)
  const [order] = useState<LastOrder | null>(() => {
    const saved = sessionStorage.getItem('quickeee-last-order')
    return saved ? JSON.parse(saved) as LastOrder : null
  })
  useEffect(() => {
    if (!order || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const celebrated = sessionStorage.getItem('quickeee-celebrated-order')
    if (celebrated === order.id) return
    sessionStorage.setItem('quickeee-celebrated-order', order.id)
    void import('canvas-confetti').then(({ default: confetti }) => {
      if (sessionStorage.getItem('quickeee-celebrated-order') === order.id) {
        return confetti({ particleCount: 65, spread: 48, origin: { y: .62 }, colors: ['#c8f169', '#171717', '#ffffff'], disableForReducedMotion: true })
      }
    })
  }, [order])

  function downloadReceipt() {
    if (!order) return
    const date = new Date(order.date)
    const receipt = [
      'QUICKEEE — ORDER RECEIPT',
      `Order: ${order.id}`,
      `Amount: ${formatInr(order.amount)}`,
      `Payment: ${order.payment.toUpperCase()}`,
      `Date: ${date.toLocaleString('en-IN')}`,
      '',
      ...order.cart.map((item) => {
        const product = products.find((entry) => entry.id === item.productId)!
        return `${product.name} × ${item.quantity} — ${formatInr(product.price * item.quantity)}`
      }),
    ].join('\n')
    const url = URL.createObjectURL(new Blob([receipt], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${order.id}-receipt.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const paymentLabel = order?.payment === 'cod' ? 'Cash on delivery' : order?.payment === 'upi' ? 'UPI' : order?.payment === 'card' ? 'Card' : 'Net banking'
  const date = new Date(order?.date || '2026-01-01T00:00:00.000Z')

  return (
    <>
      <Header />
      <main className="success-page">
        <motion.div className="success-icon" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}><PackageCheck size={42} /></motion.div>
        <p className="eyebrow">Order confirmed</p>
        <h1>That’s a good choice.</h1>
        <p className="success-lead">We’re packing your pieces with care.</p>
        {order ? (
          <>
            <div className="order-card" ref={orderCardRef}>
              <StaggerContainer className="order-meta"><StaggerItem><div><span>Order ID</span><strong>{order.id}</strong></div></StaggerItem><StaggerItem><div><span>Amount paid</span><strong><AnimatedNumber value={order.amount} format={formatInr} /></strong></div></StaggerItem><StaggerItem><div><span>Payment</span><strong>{paymentLabel}</strong></div></StaggerItem></StaggerContainer>
              <div className="order-products">
                {order.cart.map((item) => {
                  const product = products.find((entry) => entry.id === item.productId)!
                  return <div key={`${item.productId}-${item.variantId}`}><img src={product.image} alt="" /><div><strong>{product.brand}</strong><p>{product.name}</p><span>Qty {item.quantity}</span></div></div>
                })}
              </div>
              <div className="delivery-note"><div><span>Placed on</span><strong>{date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</strong></div><div><span>Estimated delivery</span><strong>{new Date(date.getTime() + 4 * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</strong></div></div>
            </div>
            <div className="success-actions"><Link className="primary-button" to="/">Continue shopping</Link><button className="secondary-button" onClick={() => orderCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><PackageCheck size={16} /> Order details</button><button className="secondary-button" onClick={downloadReceipt}><Download size={16} /> Download receipt</button></div>
          </>
        ) : (
          <div className="success-actions"><Link className="primary-button" to="/">Continue shopping</Link></div>
        )}
      </main>
    </>
  )
}
