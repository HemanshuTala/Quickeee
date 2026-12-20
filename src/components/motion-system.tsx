import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import * as Dialog from '@radix-ui/react-dialog'
import * as Tooltip from '@radix-ui/react-tooltip'
import { Check } from 'lucide-react'

const ease = [0.22, 1, 0.36, 1] as const

export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return <motion.div initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .24, ease }}>{children}</motion.div>
}

export function FadeIn({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -30px 0px' }} transition={{ duration: .45, ease }}>{children}</motion.div>
}

export function SlideIn({ children, className, from = 'left' }: { children: ReactNode; className?: string; from?: 'left' | 'right' }) {
  return <motion.div className={className} initial={{ opacity: 0, x: from === 'left' ? -22 : 22 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .45, ease }}>{children}</motion.div>
}

export function StaggerContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -25px 0px' }} variants={{ hidden: {}, show: { transition: { staggerChildren: .07 } } }}>{children}</motion.div>
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={{ hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0, transition: { duration: .35, ease } } }}>{children}</motion.div>
}

export function AnimatedNumber({ value, format = String, className }: { value: number; format?: (value: number) => string; className?: string }) {
  return <AnimatePresence mode="popLayout" initial={false}><motion.span key={value} className={className} initial={{ opacity: .35, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -7 }} transition={{ duration: .18 }}>{format(value)}</motion.span></AnimatePresence>
}

export function ProductImageReveal({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, clipPath: 'inset(0 0 12% 0)' }} whileInView={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} viewport={{ once: true }} transition={{ duration: .5, ease }}>{children}</motion.div>
}

export function MagneticButton({ children, className, ...props }: ComponentProps<typeof motion.button>) {
  return <motion.button className={className} whileHover={{ y: -2 }} whileTap={{ scale: .98 }} transition={{ duration: .16 }} {...props}>{children}</motion.button>
}

export function AnimatedModal({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay asChild><motion.div className="dialog-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} /></Dialog.Overlay>
        <Dialog.Content asChild><motion.div className="dialog-content" initial={{ opacity: 0, y: 14, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: .2, ease }}><Dialog.Title className="sr-only">{title}</Dialog.Title>{children}</motion.div></Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function AnimatedDrawer({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay asChild><motion.div className="dialog-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} /></Dialog.Overlay>
        <Dialog.Content asChild><motion.aside className="drawer-content" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: .26, ease }}><Dialog.Title className="sr-only">{title}</Dialog.Title>{children}</motion.aside></Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function AnimatedTooltip({ label, children }: { label: string; children: ReactNode }) {
  return <Tooltip.Provider delayDuration={350}><Tooltip.Root><Tooltip.Trigger asChild>{children}</Tooltip.Trigger><Tooltip.Portal><Tooltip.Content className="tooltip-content" sideOffset={6}>{label}<Tooltip.Arrow className="tooltip-arrow" /></Tooltip.Content></Tooltip.Portal></Tooltip.Root></Tooltip.Provider>
}

export function JourneyProgress({ stage }: { stage: 'bag' | 'delivery' | 'payment' }) {
  const bagDone = stage !== 'bag'
  const deliveryDone = stage === 'payment'
  const progress = stage === 'payment' ? '50%' : '0%'
  const steps = [
    { id: 'bag', title: 'Bag', detail: bagDone ? 'Confirmed' : 'Review items', complete: bagDone },
    { id: 'delivery', title: 'Delivery', detail: deliveryDone ? 'Address saved' : 'Add address', complete: deliveryDone },
    { id: 'payment', title: 'Payment', detail: 'Secure checkout', complete: false },
  ] as const

  return (
    <ol className="journey-progress" aria-label="Shopping journey" style={{ '--journey-progress': progress } as CSSProperties}>
      <span className="journey-progress-track" aria-hidden="true" />
      {steps.map((step) => {
        const current = step.id === stage
        return (
          <li key={step.id} className={`${step.complete ? 'complete' : ''} ${current ? 'current' : ''}`} aria-current={current ? 'step' : undefined}>
            <span className="journey-marker">{step.complete ? <Check size={13} /> : step.id === 'bag' ? '01' : step.id === 'delivery' ? '02' : '03'}</span>
            <span className="journey-label"><strong>{step.title}</strong><small>{step.detail}</small></span>
          </li>
        )
      })}
    </ol>
  )
}
