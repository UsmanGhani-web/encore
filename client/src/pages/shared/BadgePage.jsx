import { useEffect, useState, useRef, useMemo } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import {
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  Camera,
  Trash2,
  MapPin,
  ExternalLink,
  Sparkles,
  ArrowLeft,
  Calendar,
  Clock,
  Ticket as TicketIcon,
  ShieldCheck,
  Building2,
} from 'lucide-react'
import QRCode from 'qrcode'
import PublicHeader from '@/components/navigation/PublicHeader'
import PublicFooter from '@/components/navigation/PublicFooter'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useToast } from '@/components/common/Toaster'
import { formatDateRange } from '@/lib/format'
import { ShareSheet } from '@/components/ui/share-sheet'

// WhatsApp and LinkedIn SVG Icons
const LinkedInIcon = ({ className = 'h-4 w-4' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
)

const WhatsAppIcon = ({ className = 'h-4 w-4' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.301-.15-1.78-.877-2.056-.977-.276-.1-.477-.15-.678.15-.2.3-.778.978-.954 1.178-.176.2-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.495-.896-.799-1.502-1.787-1.678-2.088-.176-.3-.019-.462.132-.612.136-.135.301-.351.452-.527.15-.176.2-.301.301-.502.1-.2.05-.376-.025-.526-.075-.15-.678-1.635-.929-2.239-.245-.589-.494-.509-.678-.519l-.578-.01c-.2 0-.527.075-.803.376s-1.054 1.029-1.054 2.509 1.079 2.91 1.23 3.111c.15.2 2.124 3.243 5.146 4.549.719.311 1.28.497 1.718.636.723.23 1.38.197 1.9-.12.578-.352 1.78-1.229 2.032-2.418.251-1.189.251-2.208.176-2.418-.076-.2-.276-.301-.577-.451zM12.042 21.848a9.8 9.8 0 0 1-5.002-1.368l-.358-.213-3.719.975.992-3.626-.233-.371A9.82 9.82 0 0 1 2.2 12.04c0-5.426 4.414-9.84 9.842-9.84 2.628 0 5.099 1.023 6.958 2.882a9.8 9.8 0 0 1 2.883 6.96c0 5.427-4.415 9.84-9.841 9.84zM12.042 0C5.39 0 0 5.39 0 12.042a12 12 0 0 0 1.838 6.425L0 24l5.688-1.802A12.02 12.02 0 0 0 12.042 24c6.652 0 12.042-5.39 12.042-12.042S18.694 0 12.042 0z" />
  </svg>
)

const FacebookIcon = ({ className = 'h-4 w-4' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
)

// Fallback Rich Badge Data
const FALLBACK_BADGE_EVENT = {
  _id: 'devworld-2026',
  title: 'DevWorld 2026 (Global Edition)',
  category: 'Conference',
  startDate: '2026-03-24T09:00:00Z',
  endDate: '2026-03-26T18:00:00Z',
  venue: 'Hall 5, The Obsidian Grand Dome, Expo Centre',
  city: 'Dubai, UAE',
  coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
  organizerName: 'Encore Global Enterprise',
}

const SPONSORS = [
  { name: 'Global Exhibitions', tag: 'Show Owner' },
  { name: 'Startup Pakistan', tag: 'Media Partner' },
  { name: 'MERAAL', tag: 'Strategic' },
  { name: 'OptiSphere', tag: 'Community' },
  { name: 'Incognative', tag: 'Content' },
  { name: 'Beyond Tahir', tag: 'Outreach' },
]

export default function BadgePage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const toast = useToast()

  const [registration, setRegistration] = useState(null)
  const [event, setEvent] = useState(null)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('')
  const [photoUrl, setPhotoUrl] = useState(() => {
    try {
      return localStorage.getItem(`encore-badge-photo:${id || 'guest'}`) || ''
    } catch {
      return ''
    }
  })
  const [jobTitle, setJobTitle] = useState('')
  const [badgeName, setBadgeName] = useState('')
  const [badgeCompany, setBadgeCompany] = useState('')
  const [badgeEmail, setBadgeEmail] = useState('')
  const [badgePhone, setBadgePhone] = useState('')
  const [badgeCountryCode, setBadgeCountryCode] = useState('+1')
  const [isEditingCaption, setIsEditingCaption] = useState(false)
  const [caption, setCaption] = useState('')
  const [copied, setCopied] = useState(false)
  const [downloadingCard, setDownloadingCard] = useState(false)

  const fileInputRef = useRef(null)
  const badgeCardRef = useRef(null)

  // Load registration or event details
  useEffect(() => {
    let active = true
    async function loadData() {
      try {
        // Try loading registration by id
        const { registration: reg } = await api.get(`/registrations/${id}`)
        if (!active) return
        if (reg) {
          setRegistration(reg)
          setEvent(reg.event)
          return
        }
      } catch {
        // Try loading event directly if id is an event id
        try {
          const { event: ev } = await api.get(`/events/${id}`)
          if (!active) return
          if (ev) setEvent(ev)
        } catch {
          // Fallback rich event
          if (active) setEvent(FALLBACK_BADGE_EVENT)
        }
      }
    }

    if (id && id !== 'guest') loadData()
    else setEvent(FALLBACK_BADGE_EVENT)

    return () => {
      active = false
    }
  }, [id])

  const currentEvent = event || FALLBACK_BADGE_EVENT
  // Pre-fill badge details from registration.badgeInfo — explicitly overwrite on registration load
  useEffect(() => {
    if (!registration) return // Don't run until registration data is actually loaded

    const bi = registration.badgeInfo || {}
    const att = registration.attendee || {}

    // Explicitly set from badgeInfo first, then attendee, then user — do NOT use (v) => v || ...
    // because that keeps stale initial values from user profile and never applies fetched badgeInfo
    setBadgeName(bi.fullName || att.name || user?.name || registration?.name || '')
    setBadgeCompany(bi.company || att.companyName || user?.companyName || '')
    setJobTitle(bi.jobTitle || att.jobTitle || user?.jobTitle || user?.title || 'Delegate')
    setBadgeEmail(bi.email || att.email || user?.email || '')

    // Handle phone with country code detection
    const rawPhone = bi.phone || att.phone || user?.phone || ''
    if (rawPhone) {
      handlePhoneChange(rawPhone)
    }

    // Country code
    if (bi.countryCode) {
      setBadgeCountryCode(bi.countryCode)
    } else if (!user?.countryCode) {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
        if (tz.includes('Karachi') || tz.includes('Pakistan')) setBadgeCountryCode('+92')
        else if (tz.includes('Dubai') || tz.includes('United_Arab_Emirates')) setBadgeCountryCode('+971')
        else if (tz.includes('London') || tz.includes('Europe/London')) setBadgeCountryCode('+44')
        else if (tz.includes('Calcutta') || tz.includes('Kolkata') || tz.includes('Asia/Kolkata')) setBadgeCountryCode('+91')
        else if (tz.includes('Riyadh')) setBadgeCountryCode('+966')
        else if (tz.includes('Berlin') || tz.includes('Europe/Berlin')) setBadgeCountryCode('+49')
        else if (tz.includes('Paris') || tz.includes('Europe/Paris')) setBadgeCountryCode('+33')
        else if (tz.includes('Tokyo')) setBadgeCountryCode('+81')
        else if (tz.includes('Singapore')) setBadgeCountryCode('+65')
        else if (tz.includes('America') || tz.includes('US/')) setBadgeCountryCode('+1')
      } catch {
        setBadgeCountryCode('+1')
      }
    } else {
      setBadgeCountryCode(user?.countryCode || '+1')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registration])

  function handlePhoneChange(val) {
    let clean = val
    const knownCodes = ['+971', '+966', '+92', '+91', '+44', '+49', '+33', '+81', '+86', '+65', '+1']
    for (const code of knownCodes) {
      if (clean.startsWith(code)) {
        setBadgeCountryCode(code)
        clean = clean.slice(code.length).trim()
        break
      }
    }
    setBadgePhone(clean)
  }

  const isPhoneValid = !badgePhone || /^[\d\s\-()]{7,15}$/.test(badgePhone.trim())

  const attendeeName =
    badgeName ||
    registration?.attendee?.name ||
    user?.name ||
    registration?.name ||
    'Registered Attendee'
  const orderNumber = useMemo(() => {
    if (registration?._id) return `ENC-${registration._id.slice(-8).toUpperCase()}`
    if (id && id.length >= 8) return `ENC-${id.slice(-8).toUpperCase()}`
    return `ENC-${Date.now().toString(36).toUpperCase().slice(-8)}`
  }, [registration, id])

  const ticketCode = useMemo(() => {
    return orderNumber.replace('ENC-', '').slice(0, 6)
  }, [orderNumber])

  const passTier = registration?.ticketTier
    ? `${registration.ticketTier.toUpperCase()} PASS`
    : 'Trade & Corporate Visitor'

  // Generate Real-time QR Code
  useEffect(() => {
    const verifyPayload = `https://encore.events/verify/${orderNumber || 'ENC-VERIFIED'}?code=${ticketCode || '000000'}&attendee=${encodeURIComponent(attendeeName || 'Attendee')}`

    QRCode.toDataURL(verifyPayload, {
      width: 280,
      margin: 1,
      color: {
        dark: '#070D14',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => {
        console.warn('Local QR generation error, using fallback:', err)
        setQrCodeDataUrl(`https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(verifyPayload)}`)
      })
  }, [orderNumber, ticketCode, currentEvent, attendeeName, passTier])

  // Set default social caption once event loads
  useEffect(() => {
    if (currentEvent) {
      setCaption(
        `Join us at ${currentEvent.title} where global technology, innovation, enterprise architecture, and artificial intelligence come together! Looking forward to connecting with fellow leaders.`,
      )
    }
  }, [currentEvent])

  // Handle Photo Upload
  function handlePhotoUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast?.error?.('Please upload a valid image file.')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result
      setPhotoUrl(dataUrl)
      try {
        localStorage.setItem(`encore-badge-photo:${id || 'guest'}`, dataUrl)
      } catch {
        // storage overflow fallback
      }
      toast?.success?.('Badge photo updated!')
    }
    reader.readAsDataURL(file)
  }

  function handleRemovePhoto() {
    setPhotoUrl('')
    try {
      localStorage.removeItem(`encore-badge-photo:${id || 'guest'}`)
    } catch {
      // storage
    }
    toast?.success?.('Photo removed.')
  }

  const isEmailValid = Boolean(badgeEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(badgeEmail.trim()))
  const isNameValid = Boolean(badgeName && badgeName.trim().length >= 2)
  const isJobTitleValid = Boolean(jobTitle && jobTitle.trim().length >= 2)
  const isCompanyValid = Boolean(badgeCompany && badgeCompany.trim().length >= 2)

  const isBadgeFormValid =
    isNameValid && isJobTitleValid && isCompanyValid && isEmailValid && isPhoneValid

  const badgeValidationErrors = useMemo(() => {
    const errors = {}
    if (!isNameValid) errors.name = 'Full name is required (min 2 characters)'
    if (!isJobTitleValid) errors.jobTitle = 'Job title is required'
    if (!isCompanyValid) errors.company = 'Company is required'
    if (!isEmailValid) errors.email = badgeEmail ? 'Enter a valid email address' : 'Email is required'
    if (!isPhoneValid) errors.phone = 'Enter a valid 7–15 digit phone number'
    return errors
  }, [isNameValid, isJobTitleValid, isCompanyValid, isEmailValid, isPhoneValid, badgeEmail])

  // Print Badge — requires every badge field to be valid
  function handlePrint() {
    if (!isBadgeFormValid) {
      const missing = Object.values(badgeValidationErrors).join(' ')
      toast?.error?.(missing || 'Please fill in all required fields before printing.')
      return
    }
    window.print()
  }

  // Download Badge PDF (opens clean browser print dialog with formatted PDF target)
  function handleDownloadPDF() {
    if (!isBadgeFormValid) {
      const missing = Object.values(badgeValidationErrors).join(' ')
      toast?.error?.(missing || 'Please fill in all required fields before downloading.')
      return
    }
    window.print()
  }

  // Copy Badge Link
  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast?.success?.('Badge URL copied to clipboard!')
    } catch {
      toast?.error?.('Unable to copy link.')
    }
  }

  // Share to LinkedIn
  function handleLinkedInShare() {
    const shareUrl = encodeURIComponent(window.location.href)
    const title = encodeURIComponent(`${attendeeName}'s Official Badge for ${currentEvent.title}`)
    const summary = encodeURIComponent(caption)
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}&title=${title}&summary=${summary}`,
      '_blank',
      'width=600,height=600',
    )
  }

  // Share to WhatsApp
  function handleWhatsAppShare() {
    const text = encodeURIComponent(
      `I'm attending ${currentEvent.title}! Here is my official badge: ${window.location.href}\n\n${caption}`,
    )
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  // Share to Facebook
  function handleFacebookShare() {
    const shareUrl = encodeURIComponent(window.location.href)
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
      '_blank',
      'width=600,height=600',
    )
  }

  // Native Share
  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `My Badge - ${currentEvent.title}`,
          text: caption,
          url: window.location.href,
        })
      } catch {
        // user cancelled or dismissed share dialog
      }
    } else {
      handleCopyLink()
    }
  }

  return (
    <div className="min-h-screen bg-[#070D14] text-white selection:bg-[#0E4B5E]/60 print:bg-white print:text-black">
      {/* Print-only CSS to format cleanly into standard A4 badge pass */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          header, footer, .no-print {
            display: none !important;
          }
          .print-area {
            display: block !important;
            box-shadow: none !important;
            border: 1px solid #ccc !important;
            width: 100% !important;
            max-width: 650px !important;
            margin: 0 auto 16px auto !important;
            page-break-inside: avoid !important;
          }
          .print-badge-mockup {
            display: block !important;
            margin: 16px auto 0 auto !important;
            page-break-inside: avoid !important;
            max-width: 320px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="no-print">
        <PublicHeader />
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Top Header Actions Bar */}
        <div className="no-print mb-8 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Link
                to="/attendee/registrations"
                className="flex items-center gap-1 text-xs text-white/50 transition-colors hover:text-[#E5DAC8]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>My Tickets</span>
              </Link>
              <span className="text-white/20">/</span>
              <span className="text-xs font-semibold text-[#E5DAC8]">Official Badge</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Your badge
            </h1>
            <p className="mt-1 text-xs text-white/60">
              Order <span className="font-mono text-[#E5DAC8]">{orderNumber}</span> · {attendeeName}
            </p>
            <p className="text-[11px] text-white/40">
              Issued by {currentEvent.organizerName || 'Encore Global Enterprise'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              disabled={!isBadgeFormValid}
              title={!isBadgeFormValid ? 'Fill required fields to print' : 'Print Badge'}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
                !isBadgeFormValid
                  ? 'border-white/10 bg-white/[0.02] text-white/40 cursor-not-allowed opacity-60'
                  : 'border-white/15 bg-white/[0.04] text-white hover:border-white/30 hover:bg-white/[0.08] active:scale-95 cursor-pointer'
              }`}
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={!isBadgeFormValid}
              title={!isBadgeFormValid ? 'Fill required fields to download' : 'Download PDF'}
              className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition shadow-lg ${
                !isBadgeFormValid
                  ? 'bg-[#0E4B5E]/40 text-white/40 cursor-not-allowed opacity-60'
                  : 'bg-[#0E4B5E] text-white hover:bg-[#125D74] active:scale-95 cursor-pointer'
              }`}
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN: The Official Entrance Admission Pass (Exact Image 1 Spec) */}
          <div className="lg:col-span-7">
            <div
              ref={badgeCardRef}
              className="print-area overflow-hidden rounded-3xl border border-white/[0.12] bg-white p-5 shadow-2xl sm:p-7 text-[#070D14]"
            >
              {/* Event Header Banner (Matching Image 1) */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#003882] via-[#0052B4] to-[#0066D6] p-5 text-white shadow-md sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block rounded bg-white/20 px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase text-white backdrop-blur-sm">
                      Official Attendee Pass
                    </span>
                    <h2 className="mt-2 font-display text-lg font-black tracking-tight sm:text-2xl uppercase">
                      {currentEvent.title}
                    </h2>
                    <p className="mt-1 text-[11px] font-medium tracking-wide text-white/80">
                      {currentEvent.category ? currentEvent.category.toUpperCase() : 'CONFERENCE'} · {currentEvent.startDate ? new Date(currentEvent.startDate).getFullYear() : new Date().getFullYear()} EDITION
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[9px] font-bold tracking-widest uppercase text-white/70">
                      OFFICIAL REGISTRATION PARTNER
                    </p>
                    <div className="mt-1 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 backdrop-blur-md">
                      <Sparkles className="h-3 w-3 text-[#E5DAC8]" />
                      <span className="font-display text-sm font-bold tracking-wider text-white">
                        encore
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informational Guidance Notice */}
              <div className="my-5 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-center text-xs text-blue-900 font-medium">
                Please keep your ticket with you and present it at the entrance for a smooth and hassle-free check-in.
              </div>

              {/* Event Meta Information */}
              <div className="text-center">
                <h3 className="font-display text-xl font-bold tracking-tight text-gray-950 sm:text-2xl">
                  {currentEvent.title}
                </h3>
                <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-700">
                  <Calendar className="h-3.5 w-3.5 text-blue-700" />
                  <span>
                    {formatDateRange(currentEvent.startDate, currentEvent.endDate)} · 10:00 AM – 6:00 PM
                  </span>
                </p>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-gray-600">
                  <MapPin className="h-3.5 w-3.5 text-rose-600" />
                  <span>{currentEvent.venue || 'Exhibition Hall 5, Expo Centre'}</span>
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentEvent.venue || currentEvent.city || 'Expo Centre')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="no-print mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <span>Get directions</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {/* Real-time High-Resolution QR Code & Alphanumeric Pass ID */}
              <div className="my-6 flex flex-col items-center justify-center">
                <div className="rounded-2xl border-2 border-gray-200 bg-white p-3 shadow-inner">
                  {qrCodeDataUrl ? (
                    <img
                      src={qrCodeDataUrl}
                      alt="Attendee Admission QR Code"
                      className="h-44 w-44 object-contain sm:h-52 sm:w-52"
                    />
                  ) : (
                    <div className="flex h-44 w-44 items-center justify-center bg-gray-100 text-xs text-gray-400">
                      Generating QR...
                    </div>
                  )}
                </div>
                <p className="mt-2.5 font-mono text-base font-bold tracking-[0.25em] text-gray-900">
                  {ticketCode}
                </p>
              </div>

              {/* Attendee Details & Pass Classification */}
              <div className="text-center border-t border-gray-100 pt-4">
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-blue-800">
                  {passTier}
                </span>
                <p className="mt-2 font-display text-xl font-extrabold uppercase tracking-tight text-gray-950 sm:text-2xl">
                  {attendeeName}
                </p>
              </div>

              {/* Attendee Photo (prints on badge) */}
              {photoUrl && (
                <div className="my-4 flex justify-center">
                  <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-gray-200 bg-gray-50 shadow-md">
                    <img
                      src={photoUrl}
                      alt={attendeeName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* SPONSORS BANNER & LOGO GRID (Matching Spec) */}
              <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200">
                <div className="bg-[#003882] py-2 text-center text-[11px] font-black tracking-[0.2em] text-white uppercase">
                  SPONSORS & PARTNERS
                </div>
                <div className="grid grid-cols-3 gap-2 bg-gray-50/80 p-3 sm:grid-cols-6">
                  {SPONSORS.map((s) => (
                    <div
                      key={s.name}
                      className="flex flex-col items-center justify-center rounded-lg border border-gray-200/60 bg-white p-2 text-center shadow-xs"
                    >
                      <span className="text-[8px] font-bold uppercase tracking-wider text-gray-400">
                        {s.tag}
                      </span>
                      <span className="mt-0.5 line-clamp-1 font-display text-[10px] font-extrabold text-gray-800">
                        {s.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: "Tell people you're going" Social Badge Card & Sharing (Exact Image 2 Spec) */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/[0.1] bg-[#0E1A26] p-5 shadow-2xl backdrop-blur-2xl sm:p-7">
              <div className="no-print">
                <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Tell people you're going
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-white/60">
                  Confirm your details below — they're printed on your badge. Add a photo and share your card when ready.
                </p>
              </div>

              {/* Badge details form — pre-filled from your profile, editable before print */}
              <div className="no-print mt-5 space-y-3.5 w-full">
                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Full name *</span>
                  <input
                    type="text"
                    value={badgeName}
                    onChange={(e) => setBadgeName(e.target.value)}
                    placeholder="Your full name"
                    className={`mt-1 w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/25 ${
                      badgeValidationErrors.name ? 'border-rose-500/60 ring-1 ring-rose-500/30' : 'border-white/10 focus:border-[#DF9638]/50'
                    }`}
                  />
                  {badgeValidationErrors.name && (
                    <p className="mt-1 text-[10px] text-rose-400">{badgeValidationErrors.name}</p>
                  )}
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Job title *</span>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Product Manager"
                      className={`mt-1 w-full rounded-xl border bg-white/[0.04] px-3 py-2 text-sm text-white outline-none transition placeholder:text-white/25 ${
                        badgeValidationErrors.jobTitle ? 'border-rose-500/60 ring-1 ring-rose-500/30' : 'border-white/10 focus:border-[#DF9638]/50'
                      }`}
                    />
                    {badgeValidationErrors.jobTitle && (
                      <p className="mt-1 text-[10px] text-rose-400">{badgeValidationErrors.jobTitle}</p>
                    )}
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Company *</span>
                    <input
                      type="text"
                      value={badgeCompany}
                      onChange={(e) => setBadgeCompany(e.target.value)}
                      placeholder="e.g. Acme Inc."
                      className={`mt-1 w-full rounded-xl border bg-white/[0.04] px-3 py-2 text-sm text-white outline-none transition placeholder:text-white/25 ${
                        badgeValidationErrors.company ? 'border-rose-500/60 ring-1 ring-rose-500/30' : 'border-white/10 focus:border-[#DF9638]/50'
                      }`}
                    />
                    {badgeValidationErrors.company && (
                      <p className="mt-1 text-[10px] text-rose-400">{badgeValidationErrors.company}</p>
                    )}
                  </label>
                </div>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Email *</span>
                  <input
                    type="email"
                    value={badgeEmail}
                    onChange={(e) => setBadgeEmail(e.target.value)}
                    placeholder="your@email.com"
                    className={`mt-1 w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/25 ${
                      badgeValidationErrors.email ? 'border-rose-500/60 ring-1 ring-rose-500/30' : 'border-white/10 focus:border-[#DF9638]/50'
                    }`}
                  />
                  {badgeValidationErrors.email && (
                    <p className="mt-1 text-[10px] text-rose-400">{badgeValidationErrors.email}</p>
                  )}
                </label>

                <label className="block">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">Phone</span>
                  <div className="mt-1 flex items-center gap-2">
                    <select
                      value={badgeCountryCode}
                      onChange={(e) => setBadgeCountryCode(e.target.value)}
                      style={{ colorScheme: 'dark', backgroundColor: '#0A131F', color: '#E5DAC8' }}
                      className="w-28 shrink-0 rounded-xl border border-white/10 bg-[#0A131F] px-2.5 py-2.5 text-xs text-[#E5DAC8] outline-none transition focus:border-[#DF9638]/50"
                    >
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+91">🇮🇳 +91</option>
                      <option value="+971">🇦🇪 +971</option>
                      <option value="+966">🇸🇦 +966</option>
                      <option value="+92">🇵🇰 +92</option>
                      <option value="+61">🇦🇺 +61</option>
                      <option value="+49">🇩🇪 +49</option>
                      <option value="+33">🇫🇷 +33</option>
                      <option value="+81">🇯🇵 +81</option>
                      <option value="+86">🇨🇳 +86</option>
                      <option value="+65">🇸🇬 +65</option>
                      <option value="+852">🇭🇰 +852</option>
                      <option value="+60">🇲🇾 +60</option>
                      <option value="+63">🇵🇭 +63</option>
                      <option value="+62">🇮🇩 +62</option>
                      <option value="+84">🇻🇳 +84</option>
                      <option value="+66">🇹🇭 +66</option>
                      <option value="+82">🇰🇷 +82</option>
                      <option value="+55">🇧🇷 +55</option>
                      <option value="+52">🇲🇽 +52</option>
                      <option value="+27">🇿🇦 +27</option>
                      <option value="+234">🇳🇬 +234</option>
                      <option value="+254">🇰🇪 +254</option>
                      <option value="+20">🇪🇬 +20</option>
                      <option value="+90">🇹🇷 +90</option>
                      <option value="+7">🇷🇺 +7</option>
                      <option value="+39">🇮🇹 +39</option>
                      <option value="+34">🇪🇸 +34</option>
                      <option value="+31">🇳🇱 +31</option>
                      <option value="+41">🇨🇭 +41</option>
                      <option value="+46">🇸🇪 +46</option>
                      <option value="+47">🇳🇴 +47</option>
                      <option value="+45">🇩🇰 +45</option>
                      <option value="+358">🇫🇮 +358</option>
                      <option value="+48">🇵🇱 +48</option>
                      <option value="+420">🇨🇿 +420</option>
                      <option value="+36">🇭🇺 +36</option>
                      <option value="+40">🇷🇴 +40</option>
                      <option value="+380">🇺🇦 +380</option>
                    </select>
                    <input
                      type="tel"
                      value={badgePhone}
                      onKeyDown={(e) => {
                        const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Enter']
                        if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return
                        if (!/^[0-9+\-\s()]$/.test(e.key)) {
                          e.preventDefault()
                        }
                      }}
                      onChange={(e) => {
                        const cleanVal = e.target.value.replace(/[^0-9+\-\s()]/g, '')
                        handlePhoneChange(cleanVal)
                      }}
                      placeholder="555 123 4567"
                      className={`min-w-0 flex-1 rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/25 ${
                        !isPhoneValid ? 'border-rose-500 bg-rose-500/10 ring-1 ring-rose-500/40 text-white' : 'border-white/10 focus:border-[#DF9638]/50'
                      }`}
                    />
                  </div>
                  {!isPhoneValid && (
                    <p className="mt-1 text-[11px] text-rose-400 font-medium">Please enter a valid 7–15 digit phone number.</p>
                  )}
                </label>
              </div>

              {/* Realistic 3D Lanyard Badge Mockup Visual (Prints with Attendee Photo) */}
              <div className="print-badge-mockup relative mx-auto mt-6 max-w-[280px]">
                {/* Lanyard Top Strap & Clip */}
                <div className="mx-auto flex flex-col items-center">
                  <div className="h-6 w-10 rounded-b-md bg-[#1B2937] border-x border-b border-white/20" />
                  <div className="h-3 w-5 rounded-full border-2 border-white/40 bg-zinc-400 shadow-sm" />
                </div>

                {/* Badge Card Container */}
                <div className="relative -mt-1.5 overflow-hidden rounded-2xl border-2 border-white/20 bg-gradient-to-b from-[#0B1522] via-[#0E1E2E] to-[#08111A] p-4 text-center shadow-2xl">
                  {/* Glowing Event Top Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[9px] font-extrabold tracking-widest text-[#E5DAC8] uppercase">
                      ENCORE 2026
                    </span>
                    <span className="text-[8px] font-medium text-white/50">27–28 OCT</span>
                  </div>

                  {/* "I'M ATTENDING" Badge Ribbon */}
                  <div className="my-3">
                    <span className="inline-block rounded-md bg-[#DF9638] px-2.5 py-0.5 text-[10px] font-black tracking-wider text-[#070D14] uppercase shadow-md">
                      I'M ATTENDING
                    </span>
                  </div>

                  {/* Attendee Photo with Upload / Change Action */}
                  <div className="relative mx-auto my-3 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5DAC8] bg-[#070D14] shadow-lg">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={attendeeName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-white/40">
                        <Camera className="h-6 w-6" />
                        <span className="mt-1 text-[9px]">Add photo</span>
                      </div>
                    )}
                  </div>

                  {/* Hidden File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />

                  {/* Photo Actions */}
                  <div className="no-print mt-2 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-[10px] font-semibold text-white/90 hover:bg-white/10"
                    >
                      <Camera className="h-3 w-3" />
                      <span>{photoUrl ? 'Change photo' : 'Upload photo'}</span>
                    </button>
                    {photoUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="rounded-full p-1 text-white/40 hover:bg-rose-500/10 hover:text-rose-300"
                        title="Remove photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Attendee Name & Title */}
                  <div className="mt-3">
                    <p className="font-display text-sm font-extrabold uppercase tracking-wide text-white">
                      {attendeeName}
                    </p>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Your job title"
                      className="mt-0.5 w-full bg-transparent text-center text-[10px] font-semibold text-[#E5DAC8] outline-none placeholder:text-white/30"
                    />
                    {badgeCompany && (
                      <p className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-white/45">
                        {badgeCompany}
                      </p>
                    )}
                  </div>

                  {/* "JOIN ME!" Bottom Ribbon */}
                  <div className="mt-4 rounded-lg bg-gradient-to-r from-[#0E4B5E] to-[#125D74] py-1 text-[9px] font-black tracking-widest text-white uppercase shadow-inner">
                    JOIN ME AT ENCORE
                  </div>
                </div>
              </div>

              {/* Social actions & caption — hidden on print */}
              <div className="no-print">
                {/* Official ShareSheet Modal (Matching Event Details Page) */}
                <div className="mt-6 flex flex-col gap-3">
                  <div className="relative flex justify-center">
                    <ShareSheet
                      url={window.location.href}
                      title={`${attendeeName}'s Official Pass - ${currentEvent?.title || 'Encore'}`}
                      theme="dark"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrint}
                      disabled={!isBadgeFormValid}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition ${
                        !isBadgeFormValid
                          ? 'border-white/10 bg-white/[0.02] text-white/30 cursor-not-allowed'
                          : 'border-white/15 bg-white/[0.04] text-white hover:border-white/30 hover:bg-white/[0.08] active:scale-95 cursor-pointer'
                      }`}
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      disabled={!isBadgeFormValid}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition shadow-sm ${
                        !isBadgeFormValid
                          ? 'bg-[#0E4B5E]/30 text-white/30 cursor-not-allowed'
                          : 'bg-[#0E4B5E] text-white hover:bg-[#125D74] active:scale-95 cursor-pointer'
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>

                {/* Explanatory Guide Notice */}
                <p className="mt-4 text-[11px] leading-relaxed text-white/50">
                  Posts your badge card and custom caption to your LinkedIn network with the event's direct link.
                  LinkedIn opens in a new tab. If your card has no photo, your avatar is displayed.
                </p>

                {/* Caption Box with Edit Option */}
                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                      Your caption
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditingCaption(!isEditingCaption)}
                      className="text-[10px] font-bold text-[#E5DAC8] hover:underline"
                    >
                      {isEditingCaption ? 'Done' : 'Edit caption'}
                    </button>
                  </div>

                  {isEditingCaption ? (
                    <textarea
                      rows={3}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.04] p-3 text-xs text-white outline-none focus:border-[#E5DAC8]/60"
                    />
                  ) : (
                    <p className="mt-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs italic text-white/70">
                      "{caption}"
                    </p>
                  )}

                  <p className="mt-2 text-[10px] text-white/40">
                    Any photo from your phone or device works. It is used only on this card for your attendee pass.
                  </p>
                </div>

                {/* Powered by Encore (Spec Requirement) */}
                <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-white/[0.06] pt-4 text-[11px] font-semibold text-white/50">
                  <span>Powered by</span>
                  <span className="font-display font-bold text-[#E5DAC8]">Encore</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="no-print">
        <PublicFooter />
      </div>
    </div>
  )
}

