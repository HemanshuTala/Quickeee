import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Heart, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { products } from '../data'
import { useStore } from '../store'

export function Header() {
  const cart = useStore((state) => state.cart)
  const wishlist = useStore((state) => state.wishlist)
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const navigate = useNavigate()
  const location = useLocation()
  const activeCategory = new URLSearchParams(location.search).get('category')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(`/?search=${encodeURIComponent(query.trim())}#shop`)
    setSearchOpen(false)
  }

  return (
    <>
      <motion.div className="announcement" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .3 }}>
        <span>Complimentary delivery on orders over ₹999</span>
        <Link to="/coupons">A little extra, just for you <span aria-hidden="true">↗</span></Link>
      </motion.div>
      <header className="header">
        <Link className="brand" to="/" aria-label="Quickeee home">QUICKEEE<span>®</span></Link>
        <nav className="main-nav" aria-label="Primary navigation">
          <Link className={activeCategory === 'Women' ? 'active' : ''} to="/?category=Women#shop">Women</Link>
          <Link className={activeCategory === 'Men' ? 'active' : ''} to="/?category=Men#shop">Men</Link>
          <Link className={activeCategory === 'Footwear' ? 'active' : ''} to="/?category=Footwear#shop">Shoes</Link>
          <Link className={activeCategory === 'Accessories' ? 'active' : ''} to="/?category=Accessories#shop">Objects</Link>
          <Link className={location.pathname === '/coupons' ? 'active' : ''} to="/coupons">Offers</Link>
        </nav>
        <div className="header-actions">
          <form className="header-search" onSubmit={search}>
            <Search size={17} />
            <label className="sr-only" htmlFor="global-search">Search products</label>
            <input id="global-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything" list="global-product-suggestions" />
            <datalist id="global-product-suggestions">{products.map((product) => <option key={product.id} value={product.name} />)}</datalist>
          </form>
          <button className="icon-button mobile-search-toggle" aria-label={searchOpen ? 'Close search' : 'Open search'} onClick={() => setSearchOpen(!searchOpen)}>
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>
          <Link className="icon-button" to="/?wishlist=1#shop" aria-label={`${wishlist.length} wishlist items`}><Heart size={19} /><AnimatePresence mode="popLayout" initial={false}><motion.span key={wishlist.length} className="header-count" initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 4, opacity: 0 }}>{wishlist.length}</motion.span></AnimatePresence></Link>
          <Link className="icon-button account-link" to="/checkout" aria-label="Account and checkout"><UserRound size={18} /></Link>
          <Link className="icon-button bag-link" to="/bag" aria-label={`Shopping bag with ${count} items`}><motion.span key={count} initial={{ scale: .8 }} animate={{ scale: [1, 1.16, 1] }} transition={{ duration: .28 }}><ShoppingBag size={19} /></motion.span><AnimatePresence mode="popLayout" initial={false}><motion.span key={count} className="bag-count" initial={{ scale: .65, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .65, opacity: 0 }}>{count}</motion.span></AnimatePresence></Link>
        </div>
      </header>
      {searchOpen && (
        <form className="mobile-search-panel" onSubmit={search}>
          <Search size={18} />
          <label className="sr-only" htmlFor="mobile-search">Search products</label>
          <input id="mobile-search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are you looking for?" list="global-product-suggestions" />
          <button type="submit">Search</button>
        </form>
      )}
    </>
  )
}
