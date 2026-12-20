import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Check, Heart, Plus, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import type { Product } from '../types'
import { formatInr } from '../lib/pricing'
import { useStore } from '../store'
import { AnimatedModal } from './motion-system'

export function ProductQuickView({ product }: { product: Product }) {
  const [open, setOpen] = useState(false)
  const [variant, setVariant] = useState(product.variants.find((item) => item.stock > 0)?.id)
  const addItem = useStore((state) => state.addItem)
  const toggleWishlist = useStore((state) => state.toggleWishlist)
  const saved = useStore((state) => state.wishlist.includes(product.id))
  const selected = product.variants.find((item) => item.id === variant)
  const navigate = useNavigate()

  function addToBag() {
    if (!selected || selected.stock < 1) return
    addItem(product.id, selected.id)
    toast.custom((id) => (
      <div className="product-toast">
        <img src={product.image} alt="" />
        <div><strong>Added to your bag</strong><span>{product.name} · {formatInr(product.price)}</span></div>
        <button onClick={() => { toast.dismiss(id); navigate('/bag') }}>View bag</button>
      </div>
    ), { id: `quick-added-${product.id}-${selected.id}`, duration: 3600 })
    setOpen(false)
  }

  return (
    <>
      <button className="quick-view" onClick={() => setOpen(true)}>Quick view <Plus size={13} /></button>
      <AnimatedModal open={open} onOpenChange={setOpen} title={`Quick view: ${product.name}`}>
        <Dialog.Close className="quickview-close" aria-label="Close quick view"><X size={19} /></Dialog.Close>
        <div className="quickview-layout">
          <div className="quickview-image"><img src={product.image} alt={product.name} /><span>01 / 01</span></div>
          <div className="quickview-details">
            <p className="eyebrow">{product.brand} / {product.category}</p>
            <h2>{product.name}</h2>
            <div className="price-row"><strong>{formatInr(product.price)}</strong><s>{formatInr(product.mrp)}</s><span>{Math.round((1 - product.price / product.mrp) * 100)}% off</span></div>
            <p className="quickview-description">Thoughtfully selected for everyday wear. Made with care by independent makers.</p>
            <p className="quickview-label">Choose {product.variants.some((item) => item.label.startsWith('UK')) ? 'size' : 'variant'}</p>
            <div className="variant-row">
              {product.variants.map((item) => <button key={item.id} disabled={item.stock === 0} className={variant === item.id ? 'selected' : ''} onClick={() => setVariant(item.id)}>{item.label}</button>)}
            </div>
            <button className="primary-button quickview-add" disabled={!selected || selected.stock < 1} onClick={addToBag}>{selected?.stock ? <Plus size={16} /> : <Check size={16} />}{selected?.stock ? 'Add to bag' : 'Out of stock'}</button>
            <button className="quickview-wishlist" onClick={() => { toggleWishlist(product.id); toast.success(saved ? 'Removed from your wish list' : 'Saved to your wish list', { id: `quick-wishlist-${product.id}` }) }}><Heart size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved to wishlist' : 'Add to wishlist'}</button>
            <p className="quickview-stock">{selected?.stock ? `${selected.stock} available` : 'Currently unavailable'}</p>
          </div>
        </div>
      </AnimatedModal>
    </>
  )
}
