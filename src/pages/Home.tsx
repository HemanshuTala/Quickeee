import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUp, Check, ChevronLeft, ChevronRight, Heart, Plus, Search, SlidersHorizontal, Star } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import useEmblaCarousel from 'embla-carousel-react'
import { toast } from 'sonner'
import { Header } from '../components/Header'
import { ProductQuickView } from '../components/ProductQuickView'
import { products } from '../data'
import { useStore } from '../store'
import { formatInr } from '../lib/pricing'
import type { Category, Product } from '../types'

const categories: { title: string; label: string; image: string; category: Category }[] = [
  { title: 'The new uniform', label: 'WOMEN · CLOTHING', image: '/products/category-women.jpg', category: 'Women' },
  { title: 'Off-duty, on point', label: 'MEN · CLOTHING', image: '/products/category-men.jpg', category: 'Men' },
  { title: 'Little things, daily', label: 'OBJECTS · ACCESSORIES', image: '/products/category-objects.jpg', category: 'Accessories' },
]

function ProductCard({ product, number }: { product: Product; number?: string }) {
  const [variant, setVariant] = useState(product.variants.find((item) => item.stock > 0)?.id)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const addItem = useStore((state) => state.addItem)
  const wishlist = useStore((state) => state.wishlist)
  const toggleWishlist = useStore((state) => state.toggleWishlist)
  const navigate = useNavigate()
  const selected = product.variants.find((item) => item.id === variant)
  const saved = wishlist.includes(product.id)

  function addToBag() {
    if (!selected || adding || added) return
    setAdding(true)
    window.setTimeout(() => {
      addItem(product.id, selected.id)
      setAdding(false)
      setAdded(true)
      toast.custom((id) => (
        <div className="product-toast">
          <img src={product.image} alt="" />
          <div><strong>Added to your bag</strong><span>{product.name} · {formatInr(product.price)}</span></div>
          <button onClick={() => { toast.dismiss(id); navigate('/bag') }}>View bag</button>
        </div>
      ), { id: `added-${product.id}-${selected.id}`, duration: 3600 })
      window.setTimeout(() => setAdded(false), 1400)
    }, 260)
  }

  return (
    <motion.article layout className="product-card" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -35px 0px' }} transition={{ duration: .35 }}>
      <div className={`product-image-wrap ${imageLoaded ? 'image-ready' : 'image-loading'}`}>
        {number && <span className="product-number">{number}</span>}
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <motion.button className={`wishlist ${saved ? 'active' : ''}`} whileTap={{ scale: .82 }} onClick={() => { toggleWishlist(product.id); toast.success(saved ? 'Removed from your wish list' : 'Saved to your wish list', { id: `wishlist-${product.id}` }) }} aria-label={`${saved ? 'Remove' : 'Add'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}>
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </motion.button>
        <img src={product.image} alt={product.name} loading="lazy" onLoad={() => setImageLoaded(true)} onError={(event) => { event.currentTarget.src = '/products/product-1.jpg' }} />
        <ProductQuickView product={product} />
        <button className="quick-add" onClick={addToBag} disabled={!selected || selected.stock === 0 || adding}><Plus size={16} /> {adding ? 'Adding…' : added ? 'Added' : 'Quick add'}</button>
      </div>
      <div className="product-info">
        <div className="product-heading"><div><p className="product-brand">{product.brand} <span>/ {product.category}</span></p><h3>{product.name}</h3></div><div className="product-rating"><Star size={12} fill="currentColor" /><span>{product.rating}</span></div></div>
        <div className="price-row">
          <strong>{formatInr(product.price)}</strong>
          <s>{formatInr(product.mrp)}</s>
          <span>{Math.round((1 - product.price / product.mrp) * 100)}% off</span>
        </div>
        <div className="variant-row" aria-label={`Choose a variant for ${product.name}`}>
          {product.variants.map((item) => (
            <button key={item.id} type="button" disabled={item.stock === 0} className={variant === item.id ? 'selected' : ''} onClick={() => setVariant(item.id)} title={item.stock === 0 ? 'Out of stock' : item.label}>
              {item.label}
            </button>
          ))}
        </div>
        <button className="add-button" disabled={!selected || selected.stock === 0 || adding} onClick={addToBag}>
          {added ? <Check size={15} /> : <Plus size={15} />} {selected?.stock === 0 ? 'Out of stock' : adding ? 'Adding…' : added ? 'Added to bag' : 'Add to bag'}
        </button>
      </div>
    </motion.article>
  )
}

function ProductRail({ title, kicker, items, link }: { title: string; kicker: string; items: Product[]; link?: string }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps' })
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const updateControls = useCallback(() => {
    if (!emblaApi) return
    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())
  }, [emblaApi])
  useEffect(() => {
    if (!emblaApi) return
    const frame = requestAnimationFrame(updateControls)
    emblaApi.on('select', updateControls)
    emblaApi.on('reInit', updateControls)
    return () => { cancelAnimationFrame(frame); emblaApi.off('select', updateControls); emblaApi.off('reInit', updateControls) }
  }, [emblaApi, updateControls])

  return (
    <section className="feature-rail">
      <div className="section-heading">
        <div><p className="eyebrow">{kicker}</p><h2>{title}</h2></div>
        <div className="rail-actions">
          {link && <a className="text-link" href={link}>View the edit <ArrowRight size={15} /></a>}
          <button aria-label="Previous products" disabled={!canScrollPrev} onClick={() => emblaApi?.scrollPrev()}><ChevronLeft size={17} /></button>
          <button aria-label="Next products" disabled={!canScrollNext} onClick={() => emblaApi?.scrollNext()}><ChevronRight size={17} /></button>
        </div>
      </div>
      <div className="product-carousel" ref={emblaRef}><div className="product-carousel-track">{items.map((product) => <div className="product-carousel-slide" key={product.id}><ProductCard product={product} /></div>)}</div></div>
    </section>
  )
}

const campaigns = [
  { eyebrow: 'A little less ordinary', title: <>Make room<br />for <em>the good.</em></>, copy: 'Meet the small-batch labels doing things their own way. Made slowly, worn on repeat, and better for being found.', image: '/products/campaign.jpg', imageAlt: 'A portrait from the Quickeee new-season campaign', link: '/?category=Women#shop', cta: 'Meet the makers', issue: 'THE QUICKeee JOURNAL / VOL. 01' },
  { eyebrow: 'The considered wardrobe', title: <>Better pieces.<br /><em>Longer stories.</em></>, copy: 'Discover the makers putting meaning back into getting dressed: fewer things, chosen well, made to come with you.', image: '/products/category-men.jpg', imageAlt: 'A curated rail of thoughtfully made clothing', link: '/?category=Men#shop', cta: 'Explore the makers', issue: 'THE QUICKeee JOURNAL / VOL. 02' },
]

function CatalogSearch({ search, onInput, onSearch }: { search: string; onInput: (value: string) => void; onSearch: (value: string) => void }) {
  const [value, setValue] = useState(search)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current)
    }
  }, [])

  function changeValue(next: string) {
    setValue(next)
    onInput(next)
    if (timer.current !== undefined) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => onSearch(next), 250)
  }

  return (
    <label className="search-box">
      <Search size={17} />
      <span className="sr-only">Search products</span>
      <input value={value} onChange={(event) => changeValue(event.target.value)} placeholder="Search the collection" list="product-suggestions" />
      <datalist id="product-suggestions">{products.map((product) => <option key={product.id} value={product.name} />)}</datalist>
    </label>
  )
}

function CampaignCarousel() {
  const [active, setActive] = useState(0)
  const campaign = campaigns[active]
  const change = (direction: number) => setActive((index) => (index + direction + campaigns.length) % campaigns.length)

  return (
    <section className="campaign content-width" aria-label="Quickeee campaign stories">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div className="campaign-slide" key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .3 }}>
          <div className="campaign-image"><img src={campaign.image} alt={campaign.imageAlt} loading="lazy" /><span>Q. / CAMPAIGN 0{active + 1}</span></div>
          <div className="campaign-copy"><p className="eyebrow">{campaign.eyebrow}</p><h2>{campaign.title}</h2><p>{campaign.copy}</p><Link to={campaign.link} className="campaign-link">{campaign.cta} <ArrowRight size={16} /></Link><span className="campaign-issue">{campaign.issue}</span></div>
        </motion.div>
      </AnimatePresence>
      <div className="campaign-controls"><span>0{active + 1} <i /> 0{campaigns.length}</span><button aria-label="Previous campaign" onClick={() => change(-1)}><ChevronLeft size={17} /></button><button aria-label="Next campaign" onClick={() => change(1)}><ChevronRight size={17} /></button></div>
    </section>
  )
}

export function Home() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') || ''
  const [searchDraft, setSearchDraft] = useState<string | null>(null)
  const filterSearch = searchDraft ?? search
  const category = (params.get('category') as Category) || 'All'
  const wishlistOnly = params.get('wishlist') === '1'
  const sort = params.get('sort') || 'featured'
  const wishlist = useStore((state) => state.wishlist)
  const [showTop, setShowTop] = useState(() => window.scrollY > 700)
  const categoryNames: Category[] = ['All', 'Women', 'Men', 'Footwear', 'Accessories', 'Beauty']
  const commitSearch = useCallback((value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set('search', value)
    else next.delete('search')
    setParams(next, { preventScrollReset: true, replace: true })
  }, [params, setParams])

  function updateParam(key: string, value: string, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { preventScrollReset: true, replace })
  }

  useEffect(() => {
    const updateScroll = () => setShowTop(window.scrollY > 700)
    window.addEventListener('scroll', updateScroll, { passive: true })
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cancelled = false
    let revert = () => {}
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, scrollModule]) => {
      if (cancelled) return
      const { gsap } = gsapModule
      gsap.registerPlugin(scrollModule.ScrollTrigger)
      const context = gsap.context(() => {
        gsap.fromTo('.hero-image img', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.05, ease: 'power3.out', delay: .12 })
        gsap.to('.campaign-image img', { scale: 1.045, ease: 'none', scrollTrigger: { trigger: '.campaign', start: 'top bottom', end: 'bottom top', scrub: .6 } })
      })
      revert = () => context.revert()
    })
    return () => { cancelled = true; revert() }
  }, [])

  const filtered = useMemo(() => {
    let result = products.filter((product) => (
      (category === 'All' || product.category === category) &&
      (!wishlistOnly || wishlist.includes(product.id)) &&
      `${product.brand} ${product.name} ${product.category}`.toLowerCase().includes(filterSearch.toLowerCase())
    ))
    if (sort === 'low') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'high') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'discount') result = [...result].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp)
    return result
  }, [category, filterSearch, sort, wishlistOnly, wishlist])

  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <motion.div className="hero-copy" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .45 }}>
            <p className="eyebrow"><span className="lime-dot" /> The everyday edit / No. 04</p>
            <h1>Wear what<br />moves <em>you.</em></h1>
            <p className="hero-description">Independent labels. Thoughtful details. Pieces that feel like you, only a little more so.</p>
            <div className="hero-actions"><a href="#shop" className="hero-cta">Shop the edit <ArrowRight size={16} /></a><span>NEW SEASON · 2026</span></div>
            <div className="hero-footnote"><span>01 — 04</span><span>Made for the in-between</span></div>
          </motion.div>
          <motion.div className="hero-image" initial={{ opacity: 0, scale: 1.015 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7 }}>
            <img src="/products/hero.jpg" alt="Quickeee new season fashion editorial" fetchPriority="high" />
            <div className="hero-image-caption"><span>STUDIO NOTES / 04</span><span>THE EVERYDAY, REIMAGINED</span></div>
            <div className="hero-sticker"><span>Q</span><small>GOOD THINGS<br />LIVE HERE</small></div>
          </motion.div>
        </section>

        <div className="ticker" aria-label="Quickeee brand message"><span>GOOD FINDS, GOOD FEELING</span><span>✳</span><span>INDEPENDENT BY NATURE</span><span>✳</span><span>MADE FOR YOUR EVERYDAY</span><span>✳</span><span>GOOD FINDS, GOOD FEELING</span></div>

        <section className="category-section content-width">
          <div className="section-heading">
            <div><p className="eyebrow">Find your kind of thing</p><h2>Start somewhere good.</h2></div>
            <p className="section-aside">A considered collection for the way you actually live.</p>
          </div>
          <div className="category-grid">
            {categories.map((item, index) => (
              <Link to={`/?category=${item.category}#shop`} className={`category-tile category-tile-${index + 1}`} key={item.category}>
                <img src={item.image} alt="" loading="lazy" />
                <span className="tile-index">0{index + 1}</span>
                <div className="category-tile-copy"><span>{item.label}</span><h3>{item.title}</h3><span className="tile-arrow"><ArrowDownRight size={20} /></span></div>
              </Link>
            ))}
          </div>
        </section>

        <div className="feature-rail-wrap content-width">
          <ProductRail title="Pieces with a point of view." kicker="The ones you came for" items={[products[0], products[4], products[8], products[9]]} link="#shop" />
        </div>

        <CampaignCarousel />

        <div className="feature-rail-wrap content-width new-arrivals">
          <ProductRail title="Fresh from the makers." kicker="Just landed" items={[products[1], products[2], products[3], products[10]]} />
        </div>

        <section className="offer-band">
          <div><span className="offer-mark">Q.</span><p className="eyebrow">The nice little extra</p><h2>Your first good find<br />comes with <em>20% off.</em></h2></div>
          <p>Because finding your new favourite should feel even better. Take a little off your first order.</p>
          <Link to="/coupons" className="offer-button">Find your offer <ArrowRight size={16} /></Link>
        </section>

        <section className="shop-section content-width" id="shop">
          <div className="shop-heading">
            <div><p className="eyebrow">{wishlistOnly ? 'Saved for later' : 'Your next favourite'}</p><h2>{wishlistOnly ? 'The wish list' : category === 'All' ? 'Shop the whole edit.' : `The ${category.toLowerCase()} edit.`}</h2></div>
            <p>{filtered.length.toString().padStart(2, '0')} pieces</p>
          </div>
          <div className="catalog-controls">
            <CatalogSearch key={search} search={search} onInput={setSearchDraft} onSearch={commitSearch} />
            <div className="category-strip" role="tablist" aria-label="Product categories">
              {categoryNames.map((item) => <button role="tab" aria-selected={category === item} className={category === item ? 'active' : ''} key={item} onClick={() => { const next = new URLSearchParams(params); if (item === 'All') next.delete('category'); else next.set('category', item); next.delete('wishlist'); setParams(next, { preventScrollReset: true }) }}>{item}</button>)}
            </div>
            <label className="sort-box"><SlidersHorizontal size={16} /><span className="sr-only">Sort products</span><select value={sort} onChange={(event) => updateParam('sort', event.target.value === 'featured' ? '' : event.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="discount">Biggest saving</option></select></label>
          </div>
          {filtered.length > 0 ? <div className="product-grid catalog-grid">{filtered.map((product, index) => <ProductCard key={product.id} product={product} number={String(index + 1).padStart(2, '0')} />)}</div> : <div className="empty-state"><p>{wishlistOnly ? 'Your wish list is a blank canvas.' : 'No pieces match your search.'}</p><button onClick={() => { setParams({}); }}>Explore the collection</button></div>}
        </section>
      </main>
      <footer className="footer">
        <div className="footer-top"><div><Link className="brand" to="/">QUICKEEE<span>®</span></Link><p>Find your own kind of good.</p></div><div className="footer-signoff">GOOD THINGS<br /><em>LIVE HERE.</em></div></div>
        <div className="footer-links"><div><span>THE EDIT</span><Link to="/">New arrivals</Link><Link to="/?category=Women">Women</Link><Link to="/?category=Men">Men</Link><Link to="/?category=Accessories">Objects</Link></div><div><span>HERE TO HELP</span><Link to="/bag">Your bag</Link><Link to="/coupons">Offers</Link><Link to="/checkout">Checkout</Link></div><div><span>THE SMALL PRINT</span><a href="#shop">Thoughtfully sourced</a><a href="#shop">Made to be kept</a></div><div className="footer-note"><p>Good finds, delivered with care.</p><span>© QUICKEEE 2026 · MADE IN INDIA</span></div></div>
      </footer>
      <AnimatePresence>{showTop && <motion.button className="back-to-top" aria-label="Back to top" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={17} /></motion.button>}</AnimatePresence>
    </>
  )
}
