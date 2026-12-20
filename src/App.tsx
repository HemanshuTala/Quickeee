import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'sonner'
import Lenis from 'lenis'

const Home = lazy(() => import('./pages/Home').then((module) => ({ default: module.Home })))
const Bag = lazy(() => import('./pages/Bag').then((module) => ({ default: module.Bag })))
const Coupons = lazy(() => import('./pages/Coupons').then((module) => ({ default: module.Coupons })))
const Checkout = lazy(() => import('./pages/Checkout').then((module) => ({ default: module.Checkout })))
const Success = lazy(() => import('./pages/Success').then((module) => ({ default: module.Success })))

function AppRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={location.pathname} className="route-transition" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: .2 }}>
        <Suspense fallback={<div className="route-loading" role="status">Loading your edit…</div>}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/bag" element={<Bag />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

function App() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true })
    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [])

  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster position="bottom-right" richColors closeButton duration={3200} />
    </BrowserRouter>
  )
}

export default App
