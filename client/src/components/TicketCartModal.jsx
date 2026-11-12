import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Minus, Plus, Ticket, X } from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/animated-number'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/components/common/Toaster'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'

function PassOption({ tier, selected, onSelect }) {
  return (
    <button type="button" onClick={() => onSelect(tier)} className={clsx(
      'w-full rounded-2xl border p-5 text-left transition-all duration-300',
      selected
        ? 'border-[#DF9638]/60 bg-gradient-to-br from-[#DF9638]/[0.08] to-[#0F5A6E]/[0.05] shadow-[0_0_0_1px_rgba(223,150,56,0.2),0_8px_32px_rgba(223,150,56,0.15)]'
        : 'border-white/[0.09] bg-gradient-to-br from-white/[0.03] to-transparent hover:border-white/20 hover:bg-white/[0.05]'
    )}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge variant={tier.badge ? 'bronze' : 'neutral'} className={selected ? 'ring-1 ring-[#DF9638]/50' : ''}>{tier.badge || tier.name}</Badge>
          <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-white/60">{tier.desc}</p>
        </div>
        <div className="text-right">
          <span className="block text-2xl font-bold text-[#DF9638]">{tier.price}</span>
          <span className="text-[10px] font-medium text-white/45">{tier.period}</span>
        </div>
      </div>
      <div className="mt-4 grid gap-2 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
        {tier.features.map((feature) => <span key={feature} className="flex items-center gap-2 text-[11px] text-white/75"><Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />{feature}</span>)}
      </div>
    </button>
  )
}

export default function TicketCartModal({ open, event, onClose }) {
  const navigate = useNavigate()
  const { addToCart, items } = useCart()
  const toast = useToast()
  const [selectedTier, setSelectedTier] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [cartError, setCartError] = useState('')

  const basePrice = Number(event?.ticketPrice) || 0
  const delegatePrice = Number(event?.passDesign?.delegatePrice) || (basePrice || 299)
  const vipPrice = Number(event?.passDesign?.vipPrice) || (basePrice * 2 + 100)
  const currency = event?.currency || '$'

  const tiers = useMemo(() => [
    {
      _id: 'general', name: 'General Pass', price: `${currency}${basePrice || 10}`, priceNum: basePrice || 10, period: 'General admission',
      desc: 'Access to the exhibition floor, general keynotes, and public demonstrations.',
      features: event?.passDesign?.perks?.general || ['Exhibition Floor Access', 'General Keynote Hall', 'Digital Attendee Pass', 'Event App Networking'],
    },
    {
      _id: 'executive', name: 'Executive Delegate', price: `${currency}${delegatePrice}`, priceNum: delegatePrice, period: 'Full 3-Day Pass', badge: 'Most Popular',
      desc: 'Priority seating, breakout workshops, session recordings, and networking lunch.',
      features: event?.passDesign?.perks?.executive || ['All General Pass perks', 'Reserved Front-Row Seating', 'Workshop & Lab Entry', 'Daily Gourmet Lunch', 'Video Recordings Archive'],
    },
    {
      _id: 'vip', name: 'VIP All-Access', price: `${currency}${vipPrice}`, priceNum: vipPrice, period: 'Exclusive Access',
      desc: 'VIP lounge access, speaker reception, concierge escort, and private meetings.',
      features: event?.passDesign?.perks?.vip || ['All Executive perks', 'VIP Skyline Lounge Access', 'Private Speaker Dinner', 'Fast-Track Entry', 'Private B2B Meeting Suites'],
    },
  ], [basePrice, delegatePrice, vipPrice, currency, event?.passDesign?.perks])

  useEffect(() => {
    if (open) {
      setSelectedTier(null)
      setQuantity(1)
      setAdded(false)
      setCartError('')
    }
  }, [open])

  function addSelectedPass() {
    if (!selectedTier) return
    const accepted = addToCart({ event, tier: selectedTier, quantity })
    if (!accepted) {
      setCartError('Your cart uses another currency. Complete or clear it before adding this event.')
      return
    }
    setAdded(true)
    toast.success('Your pass has been added to your cart.', { title: 'Pass added' })
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[65] flex items-end justify-center p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Close pass selector" onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
          <motion.div initial={{ opacity: 0, y: 28, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} className="relative z-10 max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0E1A26]/95 p-5 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5DAC8]">{event?.title}</p><h2 className="mt-2 text-xl font-semibold text-white">{added ? 'Added to your cart' : 'Choose your pass'}</h2><p className="mt-1 text-sm text-white/55">{added ? 'Review your quantity and payment method in your cart.' : 'Select a pass and quantity. Payment is handled separately in your cart.'}</p></div>
              <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-white/55 hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            {!added ? (
              <>
                {items.some((item) => item.eventId === event?._id) && <p className="mb-3 rounded-xl border border-[#E5DAC8]/20 bg-[#E5DAC8]/[0.06] px-3 py-2 text-xs text-white/65">You already have a pass for this event. Adding a different tier will replace that pass.</p>}
                <div className="space-y-3">
                  {tiers.map((tier) => <PassOption key={tier._id} tier={tier} selected={selectedTier?._id === tier._id} onSelect={setSelectedTier} />)}
                </div>
                <div className="mt-5 flex flex-col gap-4 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-white/60">Quantity</p>
                    <div className="mt-2 inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-1">
                      <button aria-label="Decrease quantity" onClick={() => setQuantity((n) => Math.max(1, n - 1))} className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:bg-white/10"><Minus className="h-4 w-4" /></button>
                      <AnimatedNumber value={quantity} className="font-bold text-lg text-white tabular-nums" />
                      <button aria-label="Increase quantity" onClick={() => setQuantity((n) => Math.min(20, n + 1))} className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 hover:bg-white/10"><Plus className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <Button onClick={addSelectedPass} disabled={!selectedTier} className="gap-2 bg-[#E5DAC8] text-[#070D14] hover:bg-[#F2E8D8] disabled:opacity-45"><Ticket className="h-4 w-4" />Add to cart <ArrowRight className="h-4 w-4" /></Button>
                </div>
                {cartError && <p role="alert" className="mt-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">{cartError}</p>}
              </>
            ) : (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/25 bg-emerald-400/10 text-emerald-300"><Check className="h-7 w-7" /></span>
                <p className="mt-4 text-lg font-semibold text-white">{selectedTier?.name} · {quantity} {quantity === 1 ? 'pass' : 'passes'}</p>
                <p className="mt-1 text-sm text-white/55">{selectedTier?.price} each</p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <button onClick={onClose} className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white/75 hover:bg-white/[0.06]">Continue browsing</button>
                  <button onClick={() => { onClose(); navigate('/cart') }} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E5DAC8] px-6 py-3 text-sm font-bold text-[#070D14] hover:bg-[#F2E8D8]">View cart <ArrowRight className="h-4 w-4" /></button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
