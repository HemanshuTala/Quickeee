import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, ArrowRight } from 'lucide-react'
import { Header } from '../components/Header'
import { coupons, products } from '../data'
import { useStore } from '../store'
import { calculatePricing, couponStatus, formatInr } from '../lib/pricing'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

export function Coupons() {
  const navigate = useNavigate()
  const cart = useStore((state) => state.cart)
  const coupon = useStore((state) => state.coupon)
  const setCoupon = useStore((state) => state.setCoupon)
  const pricing = calculatePricing(cart, products)
  const [code, setCode] = useState('')

  const available = coupons.filter((item) => couponStatus(item, pricing.subtotal) === 'Available')
  const unavailable = coupons.filter((item) => couponStatus(item, pricing.subtotal) !== 'Available')
  const best = [...available].sort((a, b) =>
    calculatePricing(cart, products, b).couponDiscount - calculatePricing(cart, products, a).couponDiscount
  )[0]

  function applyCode(input: string) {
    const found = coupons.find((item) => item.code === input.trim().toUpperCase())
    if (!found) {
      toast.error('That code does not exist')
      return
    }
    const status = couponStatus(found, pricing.subtotal)
    if (status !== 'Available') {
      toast.error(status === 'Expired' ? 'This coupon has expired' : 'Your cart is below the minimum order')
      return
    }
    if (coupon && coupon.code !== found.code) {
      toast.error(`Remove ${coupon.code} before applying another offer`)
      return
    }
    setCoupon(found)
    const saving = calculatePricing(cart, products, found).couponDiscount
    toast.success(`${found.code} applied · You save ${formatInr(saving)}`)
    navigate('/bag')
  }

  async function copyCode(value: string) {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard access is unavailable')
      await navigator.clipboard.writeText(value)
      toast.success('Code copied')
    } catch {
      toast.error('Could not copy the code. Select and copy it manually.')
    }
  }

  const couponCard = (item: (typeof coupons)[number], status?: string) => (
    <motion.article layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }} className={`coupon-card ${coupon?.code === item.code ? 'applied' : ''} ${status ? 'unavailable' : ''}`} key={item.code}>
      <div className="coupon-mark"><span>Q</span></div>
      <div className="coupon-copy">
        {best?.code === item.code && !status && <p className="best-label">Best offer for your bag</p>}
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <p className="coupon-rule">
          {item.minOrder > 0 ? `Minimum order ${formatInr(item.minOrder)}` : 'No minimum order'}
          {item.maxDiscount ? ` · Maximum saving ${formatInr(item.maxDiscount)}` : ''}
        </p>
        <p className="coupon-expiry">{status === 'Expired' ? 'Expired' : 'Expires'} {new Date(`${item.expiresAt}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</p>
        <div className="coupon-code"><strong>{item.code}</strong><button aria-label={`Copy ${item.code}`} onClick={() => copyCode(item.code)}><Copy size={15} /></button></div>
        {status && <p className="coupon-status">{status}</p>}
      </div>
      {!status && (
        coupon?.code === item.code
          ? <button className="coupon-action remove" onClick={() => setCoupon(undefined)}>Remove</button>
          : <button className="coupon-action" onClick={() => applyCode(item.code)}>Apply <ArrowRight size={15} /></button>
      )}
    </motion.article>
  )

  return (
    <>
      <Header />
      <main className="page-shell coupons-page">
        <div className="page-title"><p className="eyebrow">More for less</p><h1>Good deals, <em>good choices.</em></h1></div>
        <form className="coupon-entry" onSubmit={(event) => { event.preventDefault(); applyCode(code) }}>
          <label htmlFor="coupon-code">Have a coupon code?</label>
          <div><input id="coupon-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Enter code" /><button type="submit">Apply</button></div>
        </form>
        <section className="coupon-section">
          <div className="section-title"><h2>Available for you</h2><span>{available.length} offers</span></div>
          {available.length ? <div className="coupon-list">{available.map((item) => couponCard(item))}</div> : <p className="muted">Add more to your bag to unlock offers.</p>}
        </section>
        {unavailable.length > 0 && (
          <section className="coupon-section unavailable-section">
            <div className="section-title"><h2>Unavailable</h2><span>{unavailable.length} offers</span></div>
            <div className="coupon-list">{unavailable.map((item) => couponCard(item, couponStatus(item, pricing.subtotal)))}</div>
          </section>
        )}
      </main>
    </>
  )
}
