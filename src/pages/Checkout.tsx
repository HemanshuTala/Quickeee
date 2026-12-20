import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, CreditCard, Landmark, LoaderCircle, MapPin, Plus, Smartphone, Wallet } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Header } from '../components/Header'
import { products } from '../data'
import { useStore } from '../store'
import { calculatePricing, formatInr } from '../lib/pricing'
import { toast } from 'sonner'
import { AnimatedNumber, JourneyProgress } from '../components/motion-system'

const addressSchema = z.object({
  name: z.string().trim().min(2, 'Enter a valid name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit number'),
  line1: z.string().trim().min(5, 'Enter a complete address'),
  city: z.string().trim().min(2, 'Enter a city'),
  pin: z.string().regex(/^\d{6}$/, 'Enter a valid PIN code'),
})

type AddressForm = z.infer<typeof addressSchema>

export function Checkout() {
  const navigate = useNavigate()
  const cart = useStore((state) => state.cart)
  const coupon = useStore((state) => state.coupon)
  const address = useStore((state) => state.address)
  const setAddress = useStore((state) => state.setAddress)
  const clearCart = useStore((state) => state.clearCart)
  const pricing = calculatePricing(cart, products, coupon)
  const [payment, setPayment] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi')
  const [editing, setEditing] = useState(!address)
  const [upi, setUpi] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '' })
  const [failure, setFailure] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [cardError, setCardError] = useState('')
  const [upiError, setUpiError] = useState('')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<AddressForm>({
    defaultValues: address,
    resolver: zodResolver(addressSchema),
  })

  function saveAddress(data: AddressForm) {
    const result = addressSchema.safeParse(data)
    if (!result.success) return
    setAddress({ id: address?.id || 'address-1', ...result.data })
    setEditing(false)
    toast.success('Delivery address saved')
  }

  async function pay() {
    if (processing) return
    if (!address) { setEditing(true); toast.error('Save a delivery address first'); return }
    if (payment === 'upi' && !/^[\w.-]+@[\w.-]+$/.test(upi)) { setUpiError('Enter a valid UPI ID, for example name@bank'); return }
    setUpiError('')
    if (payment === 'card') {
      const expiryValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)
      const [month, year] = card.expiry.split('/')
      const expiryDate = year ? new Date(2000 + Number(year), Number(month), 0, 23, 59, 59) : null
      if (!/^\d{16}$/.test(card.number) || !expiryValid || !expiryDate || expiryDate < new Date() || !/^\d{3}$/.test(card.cvv)) {
        setCardError('Check the fictional card number, expiry and 3-digit CVV')
        return
      }
      setCardError('')
    }
    if (payment === 'cod' && pricing.payable >= 500000) { toast.error('Cash on delivery is unavailable above ₹5,000'); return }
    setProcessing(true)
    setFailure(false)
    const loadingToast = toast.loading('Connecting to the demo payment service…')
    await new Promise((resolve) => setTimeout(resolve, 900))
    const shouldFail = payment !== 'cod' && upi.toLowerCase().includes('fail')
    toast.dismiss(loadingToast)
    setProcessing(false)
    if (shouldFail) { setFailure(true); toast.error('Payment failed. Your bag is unchanged.'); return }
    const order = {
      id: `QQ${Date.now().toString().slice(-8)}`,
      amount: pricing.payable,
      payment,
      date: new Date(),
    }
    sessionStorage.setItem('quickeee-last-order', JSON.stringify({ ...order, date: order.date.toISOString(), cart }))
    clearCart()
    toast.success('Payment successful. Your order is confirmed.')
    navigate('/success')
  }

  if (cart.length === 0) return (
    <>
      <Header />
      <main className="page-shell"><div className="empty-bag"><p>Your bag is empty.</p><button className="primary-button" onClick={() => navigate('/')}>Continue shopping</button></div></main>
    </>
  )

  return (
    <>
      <Header />
      <main className="page-shell checkout-page">
        <div className="page-title checkout-title"><p className="eyebrow">Secure checkout</p><h1>Almost yours.</h1></div>
        <JourneyProgress stage={address ? 'payment' : 'delivery'} />
        <div className="checkout-layout">
          <div className="checkout-main">
            <section className="checkout-section">
              <div className="checkout-section-heading"><span>01</span><h2>Delivery address</h2>{address && !editing && <button onClick={() => setEditing(true)}>Edit</button>}</div>
              {address && !editing ? (
                <div className="saved-address"><MapPin size={20} /><div><strong>{address.name}</strong><p>{address.line1}, {address.city} — {address.pin}</p><p>Phone: {address.phone}</p></div><span>Default</span></div>
              ) : (
                <form id="address-form" className="address-form" onSubmit={handleSubmit(saveAddress)}>
                  <div className="field-grid">
                    <label>Full name<input {...register('name')} />{errors.name && <small>{errors.name.message}</small>}</label>
                    <label>Phone number<input {...register('phone')} inputMode="numeric" />{errors.phone && <small>{errors.phone.message}</small>}</label>
                  </div>
                  <label>Address<input {...register('line1')} />{errors.line1 && <small>{errors.line1.message}</small>}</label>
                  <div className="field-grid">
                    <label>City<input {...register('city')} />{errors.city && <small>{errors.city.message}</small>}</label>
                    <label>PIN code<input {...register('pin')} inputMode="numeric" />{errors.pin && <small>{errors.pin.message}</small>}</label>
                  </div>
                  <button className="text-button" type="submit"><Plus size={16} /> Save address</button>
                </form>
              )}
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading"><span>02</span><h2>Payment method</h2></div>
              <div className="payment-options">
                {([
                  ['upi', 'UPI', Smartphone],
                  ['card', 'Card', CreditCard],
                  ['netbanking', 'Net banking', Landmark],
                  ['cod', 'Cash on delivery', Wallet],
                ] as const).map(([id, label, Icon]) => (
                  <button key={id} type="button" className={payment === id ? 'selected' : ''} onClick={() => { setPayment(id); setFailure(false) }} disabled={id === 'cod' && pricing.payable >= 500000}>
                    <Icon size={20} /><span>{label}</span>{id === 'cod' && pricing.payable >= 500000 && <small>Unavailable above ₹5,000</small>}
                  </button>
                ))}
              </div>
              {payment === 'upi' && <div className="payment-detail"><label>UPI ID<input value={upi} onChange={(e) => { setUpi(e.target.value); setUpiError('') }} placeholder="name@bank" aria-invalid={Boolean(upiError)} /></label>{upiError && <p className="field-error" role="alert">{upiError}</p>}{upi && !/^[\w.-]+@[\w.-]+$/.test(upi) && !upiError && <p className="field-error">Enter a valid UPI ID</p>}<p>Use a fictional ID ending with <strong>@bank</strong>. Add <strong>fail</strong> to simulate failure.</p></div>}
              {payment === 'card' && <div className="payment-detail card-fields"><label>Card number<input value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, '').slice(0, 16) })} placeholder="16 digits" inputMode="numeric" /></label><label>Expiry<input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="MM/YY" /></label><label>CVV<input type="password" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })} placeholder="3 digits" /></label><p>Never enter real card information.</p></div>}
              {payment === 'card' && cardError && <p className="field-error" role="alert">{cardError}</p>}
              {payment === 'netbanking' && <div className="payment-detail"><label>Choose bank<select><option>Fictional Bank</option><option>Demo Bank</option></select></label></div>}
              {failure && <div className="payment-error" role="alert"><strong>Payment could not be completed.</strong><p>No amount was deducted. Check your details and retry.</p></div>}
            </section>
          </div>
          <aside className="checkout-summary">
            <button className="mobile-summary" onClick={() => setSummaryOpen(!summaryOpen)}>Order total <strong>{formatInr(pricing.payable)}</strong><ChevronDown size={17} /></button>
            <div className={summaryOpen ? 'summary-open' : ''}>
              <h2>Order summary</h2>
              {cart.map((item) => {
                const product = products.find((entry) => entry.id === item.productId)!
                return <div className="checkout-product" key={`${item.productId}-${item.variantId}`}><img src={product.image} alt="" /><div><strong>{product.brand}</strong><p>{product.name}</p><span>Qty {item.quantity}</span></div><b>{formatInr(product.price * item.quantity)}</b></div>
              })}
              <dl className="price-list"><div><dt>Subtotal</dt><dd>{formatInr(pricing.subtotal)}</dd></div>{coupon && <div><dt>Coupon</dt><dd className="saving">−{formatInr(pricing.couponDiscount)}</dd></div>}<div><dt>Delivery</dt><dd>{pricing.delivery === 0 ? 'Free' : formatInr(pricing.delivery)}</dd></div></dl>
              <div className="summary-total"><div><span>Amount payable</span><strong><AnimatedNumber value={pricing.payable} format={formatInr} /></strong></div></div>
              <button className="primary-button pay-button" onClick={pay} disabled={processing || (payment === 'cod' && pricing.payable >= 500000)}>{processing ? 'Processing securely…' : <>Pay <AnimatedNumber value={pricing.payable} format={formatInr} /></>}</button>
              <p className="secure-note">256-bit secure mock checkout</p>
            </div>
          </aside>
        </div>
      </main>
      <div className="mobile-pay-dock" aria-label="Payment action">
        <div><span>Amount payable</span><strong>{formatInr(pricing.payable)}</strong></div>
        <button className="primary-button" onClick={pay} disabled={processing || (payment === 'cod' && pricing.payable >= 500000)}>
          {processing ? 'Processing…' : `Pay ${formatInr(pricing.payable)}`}
        </button>
      </div>
      <AnimatePresence>{processing && <motion.div className="processing-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="processing-card" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}><LoaderCircle className="processing-spinner" size={27} /><p className="eyebrow">One moment</p><h2>Confirming your payment.</h2><span>Please keep this page open while we talk to the demo payment service.</span></motion.div></motion.div>}</AnimatePresence>
    </>
  )
}
