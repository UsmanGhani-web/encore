import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Search, Link2, Check, Share2, MoreHorizontal, Mail, MessageSquare, Send } from 'lucide-react'

// Official-style SVG icons for social platforms
function WhatsAppIcon({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.53C9.31 7.53 8.94 7.61 8.63 7.95C8.32 8.28 7.44 9.11 7.44 10.8C7.44 12.49 8.67 14.12 8.84 14.34C9.01 14.56 11.23 17.97 14.64 19.45C15.45 19.8 16.08 20.01 16.57 20.17C17.39 20.43 18.13 20.39 18.72 20.3C19.38 20.2 20.74 19.47 21.03 18.66C21.32 17.85 21.32 17.16 21.23 17.02C21.14 16.88 20.92 16.8 20.59 16.63C20.26 16.47 18.64 15.67 18.34 15.56C18.04 15.45 17.82 15.4 17.6 15.73C17.38 16.06 16.76 16.8 16.57 17.02C16.38 17.24 16.19 17.27 15.86 17.1C15.53 16.94 14.47 16.59 13.21 15.47C12.23 14.6 11.57 13.52 11.38 13.19C11.19 12.86 11.36 12.68 11.53 12.51C11.68 12.36 11.86 12.13 12.03 11.93C12.2 11.73 12.25 11.59 12.36 11.37C12.47 11.15 12.42 10.96 12.34 10.8C12.26 10.63 11.64 9.11 11.39 8.5C11.14 7.9 10.89 7.98 10.7 7.98H10.14C9.92 7.98 9.53 7.53 9.53 7.53Z" />
    </svg>
  )
}

function FacebookIcon({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z" />
    </svg>
  )
}

function InstagramIcon({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  )
}

function XTwitterIcon({ className = 'h-6 w-6' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export default function ShareModal({ open, onClose, url, title, text }) {
  const [copied, setCopied] = useState(false)
  const [search, setSearch] = useState('')

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '')
  const shareTitle = title || 'Check this out on Encore'
  const shareText = text || `${shareTitle}: ${shareUrl}`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  const handleShareApp = (appId) => {
    const encodedUrl = encodeURIComponent(shareUrl)
    const encodedTitle = encodeURIComponent(shareTitle)
    const encodedText = encodeURIComponent(shareText)

    switch (appId) {
      case 'whatsapp':
        window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank', 'noopener,noreferrer')
        break
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank', 'noopener,noreferrer')
        break
      case 'instagram':
        // Direct link copy with instructions for IG stories/dm
        handleCopyLink()
        window.open('https://www.instagram.com', '_blank', 'noopener,noreferrer')
        break
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, '_blank', 'noopener,noreferrer')
        break
      case 'email':
        window.open(`mailto:?subject=${encodedTitle}&body=${encodedText}`)
        break
      case 'telegram':
        window.open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`, '_blank', 'noopener,noreferrer')
        break
      case 'more':
        if (navigator.share) {
          navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(() => {})
        } else {
          handleCopyLink()
        }
        break
      default:
        handleCopyLink()
    }
  }

  const shareOptions = useMemo(() => [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: WhatsAppIcon,
      bgColor: 'bg-[#25D366] text-white',
      shadowColor: 'hover:shadow-[0_8px_25px_rgba(37,211,102,0.45)]',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      icon: FacebookIcon,
      bgColor: 'bg-[#1877F2] text-white',
      shadowColor: 'hover:shadow-[0_8px_25px_rgba(24,119,242,0.45)]',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: InstagramIcon,
      bgColor: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white',
      shadowColor: 'hover:shadow-[0_8px_25px_rgba(221,42,123,0.45)]',
    },
    {
      id: 'twitter',
      name: 'X (Twitter)',
      icon: XTwitterIcon,
      bgColor: 'bg-[#000000] border border-white/20 text-white',
      shadowColor: 'hover:shadow-[0_8px_25px_rgba(255,255,255,0.25)]',
    },
    {
      id: 'copy',
      name: 'Copy Link',
      icon: Link2,
      isCopy: true,
      bgColor: 'bg-gradient-to-tr from-[#0F5A6E] to-[#147B96] text-[#E5DAC8]',
      shadowColor: 'hover:shadow-[0_8px_25px_rgba(15,90,110,0.5)]',
    },
    {
      id: 'more',
      name: 'More',
      icon: MoreHorizontal,
      bgColor: 'bg-white/[0.08] border border-white/10 text-white/90',
      shadowColor: 'hover:shadow-[0_8px_25px_rgba(255,255,255,0.15)]',
    },
  ], [])

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return shareOptions
    return shareOptions.filter((opt) => opt.name.toLowerCase().includes(search.toLowerCase()))
  }, [search, shareOptions])

  if (!open) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#070D14]/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-content-title"
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0E1A26]/95 p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),0_0_40px_rgba(15,90,110,0.2)] backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#0F5A6E]/40 to-[#0F5A6E]/10 border border-[#0F5A6E]/40 text-[#E5DAC8] shadow-[0_0_15px_rgba(15,90,110,0.3)]">
                <Share2 className="h-5 w-5" />
              </div>
              <div>
                <h3 id="share-content-title" className="font-display text-lg font-bold text-white">
                  Share this content
                </h3>
                <p className="text-xs text-white/50">Invite colleagues and network</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close share dialog"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search Input Bar (Matches Screenshot) */}
          <div className="relative mt-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search apps or contacts..."
              className="h-11 w-full rounded-full border border-white/[0.12] bg-white/[0.04] pl-11 pr-4 text-xs font-medium text-white placeholder-white/35 outline-none transition focus:border-[#E5DAC8]/70 focus:bg-white/[0.07]"
            >
            </input>
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Apps Action Grid / Row */}
          <div className="mt-6">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
              {filteredOptions.map((opt) => {
                const Icon = opt.icon
                const isCopyAction = opt.isCopy

                return (
                  <div key={opt.id} className="relative flex flex-col items-center">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => (isCopyAction ? handleCopyLink() : handleShareApp(opt.id))}
                      className={`flex h-13 w-13 items-center justify-center rounded-full shadow-lg transition-all duration-200 cursor-pointer ${opt.bgColor} ${opt.shadowColor}`}
                      aria-label={opt.name}
                    >
                      <Icon className="h-6 w-6" />
                    </motion.button>
                    <span className="mt-2 text-[11px] font-medium text-white/75 truncate max-w-full">
                      {opt.name}
                    </span>

                    {/* Copied Tooltip on Link Button */}
                    <AnimatePresence>
                      {isCopyAction && copied && (
                        <motion.div
                          initial={{ opacity: 0, y: 5, scale: 0.8 }}
                          animate={{ opacity: 1, y: -28, scale: 1 }}
                          exit={{ opacity: 0, y: 5, scale: 0.8 }}
                          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#10B981] px-2 py-0.5 text-[10px] font-bold text-white shadow-xl"
                        >
                          Copied!
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Direct Link Preview & One-click Copy Bar */}
          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">Page link</p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="truncate text-xs font-mono text-white/70 select-all">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  copied
                    ? 'bg-[#10B981] text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                    : 'bg-[#DF9638] text-[#070D14] hover:bg-[#E5DAC8]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

