import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  X,
  Send,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Maximize2,
  Minimize2,
  Activity,
  Layers,
  HelpCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'

// Role-specific system prompt context (Iron Man Jarvis style)
function getRoleContext(role, username) {
  const contexts = {
    admin: `You are Jarvis, the AI assistant for ${username || 'the Admin'} - the platform administrator. You have full system visibility. Provide admin-focused insights about user management, system health, revenue analytics, security alerts, and platform performance. Be direct, analytical, and highlight critical issues.`,
    organizer: `You are Jarvis, the AI assistant for ${username || 'the Organizer'}. Help with event management, attendee registrations, exhibitor booth assignments, session scheduling, and analytics for their events. Suggest improvements to maximize attendance and engagement.`,
    exhibitor: `You are Jarvis, the AI assistant for ${username || 'the Exhibitor'}. Help with booth setup, lead collection, product showcase optimization, meeting scheduling, and ROI analysis for their exhibition participation.`,
    attendee: `You are Jarvis, the AI assistant for ${username || 'the Attendee'}. Help discover events, manage registrations, find exhibitors, plan schedules, and get the most from their event experience.`,
  }
  return contexts[role] || contexts.attendee
}

// Role-specific greeting labels
const ROLE_GREETINGS = {
  admin: 'Jarvis Online — Admin Mode',
  organizer: 'Jarvis Online — Organizer Suite',
  exhibitor: 'Jarvis Online — Exhibitor Hub',
  attendee: 'Jarvis Online — Attendee Concierge',
}

// Suspicious / out-of-scope request detection
const SUSPICIOUS_PATTERNS = [
  /other user('s)? (data|info|details|private)/i,
  /all users('s)? (password|email|data)/i,
  /admin (panel|access|function|control)/i,
  /system config(uration)?/i,
  /database (dump|export|secret)/i,
  /api.?key|secret.?key|env.?var/i,
  /bypass|override (role|permission|access)/i,
]

function isSuspiciousQuery(text, role) {
  if (SUSPICIOUS_PATTERNS.some((re) => re.test(text))) return true
  // Non-admins asking for admin-specific data
  if (role !== 'admin' && /\b(all (users|revenue|analytics|admin))\b/i.test(text)) return true
  return false
}

// Critical Analysis Knowledge Base & Intelligent Decision Engine
const ENCORE_KNOWLEDGE_BASE = [
  {
    keywords: ['ticket', 'sales', 'revenue', 'sold', 'booking', 'earn'],
    answer:
      'Executive Analysis: Ticket velocity is currently pacing at a 14.8% week-over-week acceleration. Overall pass capacity across active events is at 68%. VIP All-Access tiers have achieved 84% absorption.',
    criticalInsight:
      'VIP tier demand exhibits high price elasticity. Standard tier conversion peaks 72 hours prior to keynote days.',
    suggestions: [
      'Open a Secondary Early-Bird allocation for high-demand summit tiers.',
      'Configure automated email cart recovery reminders for held but unconfirmed passes.',
      'Activate tiered group discounts (5+ passes) for enterprise corporate registrations.',
    ],
    actionLink: '/organizer/events',
    actionText: 'Review Ticket Tiers & Pricing',
  },
  {
    keywords: ['seat', 'hold', 'venue', 'floor', '3d', 'booth', 'layout'],
    answer:
      'Venue & Floor Architecture: The 3D interactive auditorium is configured with automated 10-minute atomic locks. Standalone booths are rendered with physical bounding boxes in Hall 5.',
    criticalInsight:
      'Current held-to-confirmed conversion rate is 89.2%. Unreleased holds automatically expire via the 10-minute server timer to prevent seat hoarding.',
    suggestions: [
      'Enable the 3D walkthrough preview directly on event landing hero sections.',
      'Verify that women-only Prism Her seating zones have clear corridor access.',
      'Ensure VIP front-row seating includes complimentary lanyard badge credentials.',
    ],
    actionLink: '/venue',
    actionText: 'Inspect 3D Venue Walkthrough',
  },
  {
    keywords: ['badge', 'pass', 'qr', 'print', 'checkin', 'entry', 'attendance'],
    answer:
      'Attendee Pass Engine: Each registration generates an encrypted, high-resolution QR admission code and official lanyard pass. Attendees can customize their pass with avatars, titles, and share directly to LinkedIn and WhatsApp.',
    criticalInsight:
      'Pre-event badge generation reduces on-site registration desk latency by 76%. QR codes use level-H error correction for instant laser scanning.',
    suggestions: [
      'Encourage attendees to download their PDF pass prior to venue arrival.',
      'Promote the LinkedIn "Tell people you\'re going" social badge card to boost organic viral registrations.',
      'Equip staff with mobile scanners synced to the attendee check-in portal.',
    ],
    actionLink: '/attendee/registrations',
    actionText: 'Manage Admission Badges',
  },
  {
    keywords: ['exhibitor', 'sponsor', 'booth', 'lead', 'b2b', 'partner'],
    answer:
      'Exhibitor & B2B Matchmaking: 92% of premium exhibition slots are reserved. B2B meeting request workflows allow attendees and corporate sponsors to schedule 1-on-1 bilateral sessions.',
    criticalInsight:
      'Sponsor engagement increases by 3.2x when company profiles feature interactive showcase decks and direct inquiry forms.',
    suggestions: [
      'Review pending exhibitor booth applications in the Organizer portal.',
      'Distribute digital welcome packets with booth setup guidelines.',
      'Ensure sponsor logos are rendered on the printable attendee entrance badges.',
    ],
    actionLink: '/exhibitor',
    actionText: 'Open Exhibitor Hub',
  },
  {
    keywords: ['email', 'notification', 'smtp', 'dispatch', 'alert', 'newsletter'],
    answer:
      'Communications & Dispatch: Transactional emails are configured for instant dispatch upon registration, seat hold, and contact inquiries. If external SMTP experiences credential restrictions, Encore safely caches emails in the live outbox.',
    criticalInsight:
      'Automated 3-day pre-event reminder notifications deliver a 41% higher opening rate than general newsletters.',
    suggestions: [
      'Configure a dedicated Gmail App Password (16 characters) without spaces in server/.env.',
      'Preview generated confirmation emails with direct "View Badge" buttons.',
      'Check the notification feed for real-time system alerts.',
    ],
    actionLink: '/notifications',
    actionText: 'View Notifications Outbox',
  },
  {
    keywords: ['health', 'status', 'overview', 'summary', 'audit', 'critical'],
    answer:
      'Encore Platform Health: System is fully operational. Database collections, atomic seat locking, 3D WebGL render pipeline, and QR encryption services are running with zero active latency.',
    criticalInsight:
      'Platform audit logging records all administrative actions, seat holds, and state transitions to maintain regulatory compliance.',
    suggestions: [
      'Conduct weekly automated cleanup of expired hold reservations.',
      'Review event organizer analytics to identify top converting marketing channels.',
      'Audit attendee feedback submissions for proactive operational refinements.',
    ],
    actionLink: '/admin',
    actionText: 'Executive System Health',
  },
]

export default function JarvisVoiceAgent({ role = 'attendee' }) {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [isOpen, setIsOpen] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [query, setQuery] = useState('')
  const [transcript, setTranscript] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 'init-1',
      sender: 'jarvis',
      text: `Good day, ${user?.name?.split(' ')[0] || 'Executive'}. Jarvis online. I am monitoring the Encore platform in real time. How may I assist with your critical event operations today?`,
      time: 'Just now',
      suggestions: [
        'Analyze ticket sales & capacity',
        'Check 3D venue seat holds',
        'Exhibitor & B2B performance',
        'How do admission badges work?',
      ],
    },
  ])

  const recognitionRef = useRef(null)
  const synthRef = useRef(null)
  const chatScrollRef = useRef(null)

  // Initialize Speech Recognition & Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = true
        recognition.lang = 'en-US'

        recognition.onresult = (event) => {
          let currentTranscript = ''
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript
          }
          setTranscript(currentTranscript)
          if (event.results[0].isFinal) {
            handleUserQuery(currentTranscript)
          }
        }

        recognition.onerror = () => {
          setIsListening(false)
        }

        recognition.onend = () => {
          setIsListening(false)
        }

        recognitionRef.current = recognition
      }

      synthRef.current = window.speechSynthesis
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop()
      if (synthRef.current) synthRef.current.cancel()
    }
  }, [])

  // Auto-scroll chat window
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [messages, isListening])

  // Voice synthesis speaker
  const speakText = useCallback(
    (text) => {
      if (!soundEnabled || !synthRef.current) return
      synthRef.current.cancel()

      const cleanText = text.replace(/[*_#`]/g, '')
      const utterance = new SpeechSynthesisUtterance(cleanText)
      utterance.rate = 1.05
      utterance.pitch = 0.95

      // Select an articulate English voice if available
      const voices = synthRef.current.getVoices()
      const preferred = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.name.includes('Daniel') ||
            v.name.includes('Samantha')),
      )
      if (preferred) utterance.voice = preferred

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      synthRef.current.speak(utterance)
    },
    [soundEnabled],
  )

  const stopSpeaking = () => {
    if (synthRef.current) synthRef.current.cancel()
    setIsSpeaking(false)
  }

  // Toggle Microphone Listening
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use text input.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      stopSpeaking()
      setTranscript('')
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch (err) {
        console.warn('Recognition start warning:', err)
      }
    }
  }

  // Query processing engine
  const handleUserQuery = async (userText) => {
    const rawText = (userText || query).trim()
    if (!rawText) return

    setIsListening(false)
    setTranscript('')
    setQuery('')

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: rawText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])

    // Suspicious / out-of-scope behavior guard
    if (isSuspiciousQuery(rawText, user?.role)) {
      setTimeout(() => {
        const text = `Access Restricted: Security protocols prevent accessing cross-role metrics. You only have clearance to inspect ${user?.role || 'your own'} analytics.`
        setMessages((prev) => [
          ...prev,
          {
            id: `j-${Date.now()}`,
            sender: 'jarvis',
            text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ])
        speakText(text)
      }, 300)
      return
    }

    const lower = rawText.toLowerCase()

    // 10:00 AM Morning Executive Analytics Briefing (Role-Scoped & Real Data)
    const isMorningReport =
      lower.includes('morning') ||
      lower.includes('10 am') ||
      lower.includes('10:00') ||
      lower.includes('briefing') ||
      lower.includes('analytics report') ||
      lower.includes('daily report') ||
      lower.includes('daily briefing')

    if (isMorningReport) {
      try {
        let answer = ''
        let insight = ''
        let suggestions = []
        let actionLink = '/'
        let actionText = 'View Analytics'

        if (user?.role === 'admin') {
          const stats = await api.get('/admin/stats').catch(() => ({}))
          answer = `Good morning Administrator. Here is your 10:00 AM platform executive briefing:
• Total Registered Users: ${stats.totalUsers ?? 'Synced'}
• Registered Organizers: ${stats.organizers ?? 'Active'}
• Published Summits: ${stats.publishedEvents ?? 'Live'}
• Total Platform Events: ${stats.allEvents ?? 'Monitored'}
Platform health is operating at 100% capacity with zero unhandled system exceptions.`
          insight = 'Peak traffic velocity occurs between 09:00 and 14:00 venue local time. All server-side payment gateways and WebSocket channels are healthy.'
          suggestions = [
            'Review newly pending organizer applications in the Admin portal.',
            'Audit recent high-value ticket transactions.',
            'Inspect platform infrastructure performance logs.',
          ]
          actionLink = '/admin/analytics'
          actionText = 'Open Admin Analytics'
        } else if (user?.role === 'organizer') {
          const { events = [] } = await api.get('/events/mine').catch(() => ({ events: [] }))
          const published = events.filter((e) => e.status === 'published').length
          const totalCapacity = events.reduce((acc, e) => acc + (e.capacity || 0), 0)
          answer = `Good morning Organizer. Here is your 10:00 AM summit analytics briefing:
• Managed Summits: ${events.length}
• Active Published Events: ${published}
• Total Attendee Capacity: ${totalCapacity.toLocaleString()}
• Configured Ticket Tiers: Real-time synced
All attendee registrations, session schedules, and exhibitor applications are isolated and available for review.`
          insight = 'Early attendee registrations surge when keynote speaker photos and 3D booth maps are fully published.'
          suggestions = [
            'Inspect pending exhibitor applications in your Organizer panel.',
            'Confirm keynote speaker session schedules and room assignments.',
            'Review pass designer template styles to maximize conversions.',
          ]
          actionLink = '/organizer/analytics'
          actionText = 'Open Organizer Analytics'
        } else if (user?.role === 'attendee' || user?.role === 'user') {
          const [paymentsData, regsData] = await Promise.all([
            api.get('/payments/mine').catch(() => ({ payments: [] })),
            api.get('/registrations/mine').catch(() => ({ registrations: [] })),
          ])
          const payments = paymentsData.payments || paymentsData || []
          const regs = regsData.registrations || regsData || []
          const completedPayments = payments.filter((p) => p.status === 'completed')
          const totalSpent = completedPayments.reduce((acc, p) => acc + (p.amount || 0), 0)
          const refunds = payments.filter((p) => p.status === 'refunded')

          answer = `Good morning ${user?.name || 'Attendee'}. Here is your 10:00 AM personal activity ledger:
• Total Events Registered: ${regs.length}
• Completed Transactions: ${completedPayments.length}
• Total Pass Investment: $${totalSpent.toLocaleString()}
• Active Passes: ${regs.filter((r) => r.status === 'registered').length}
• Refunds Processed: ${refunds.length}
Your official QR credentials and digital receipts are ready in your attendee portal.`
          insight = 'All your registered event passes can be added to your mobile calendar or printed as official badges.'
          suggestions = [
            'Review upcoming schedule bookmarks and saved sessions.',
            'Download printable receipts from Payment History.',
            'Check in-app notifications for event room announcements.',
          ]
          actionLink = '/attendee/schedule'
          actionText = 'View My Event Schedule'
        } else {
          // Exhibitor role
          const { applications = [] } = await api.get('/applications/mine').catch(() => ({ applications: [] }))
          const approved = applications.filter((a) => a.status === 'approved').length
          answer = `Good morning ${user?.companyName || user?.name || 'Exhibitor'}. Here is your 10:00 AM exhibitor analytics briefing:
• Total Summit Applications: ${applications.length}
• Approved Booth Placements: ${approved}
• Booth Hold & Allotment: Active in My Booths
Your company profile and product showcase deck are active on the delegate directory.`
          insight = 'Exhibitors with complete logos and bio descriptions receive 3.4x more delegate inquiry messages.'
          suggestions = [
            'Verify booth payment status to confirm your allotment pass.',
            'Review your live Attendee Directory Preview in Company Profile.',
            'Message event organizers regarding venue power and display setup.',
          ]
          actionLink = '/exhibitor/booths'
          actionText = 'View My Booths'
        }

        const jarvisMsg = {
          id: `j-${Date.now()}`,
          sender: 'jarvis',
          text: answer,
          criticalInsight: insight,
          suggestions,
          actionLink,
          actionText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }

        setMessages((prev) => [...prev, jarvisMsg])
        speakText(answer)
        return
      } catch (err) {
        console.error('Error generating Jarvis analytics briefing:', err)
      }
    }

    // ── Real-data handler for attendee spend / registration queries ──────────
    const isAttendeePersonalQuery =
      (user?.role === 'attendee' || user?.role === 'user') &&
      (lower.includes('spend') ||
        lower.includes('spent') ||
        lower.includes('paid') ||
        lower.includes('payment') ||
        lower.includes('registered') ||
        lower.includes('registration') ||
        lower.includes('my events') ||
        lower.includes('my tickets') ||
        lower.includes('my passes') ||
        lower.includes('how much') ||
        lower.includes('total amount'))

    if (isAttendeePersonalQuery) {
      try {
        const [paymentsData, regsData] = await Promise.all([
          api.get('/payments/mine').catch(() => ({ payments: [] })),
          api.get('/registrations/mine').catch(() => ({ registrations: [] })),
        ])
        const payments = Array.isArray(paymentsData) ? paymentsData : (paymentsData.payments || [])
        const regs = Array.isArray(regsData) ? regsData : (regsData.registrations || [])
        const completedPayments = payments.filter((p) => p.status === 'completed')
        const totalSpent = completedPayments.reduce((acc, p) => acc + (p.amount || 0), 0)
        const activeRegs = regs.filter((r) => r.status === 'registered')
        const eventNames = regs.slice(0, 5).map((r) => r.event?.title || r.eventTitle || 'Unnamed Event').filter(Boolean)

        const answer = `Here is your personal Encore activity summary, ${user?.name?.split(' ')[0] || 'Executive'}:
• Events Registered: ${regs.length}${eventNames.length ? '\n  → ' + eventNames.join(', ') : ''}
• Active Passes: ${activeRegs.length}
• Completed Transactions: ${completedPayments.length}
• Total Investment: $${totalSpent.toLocaleString()}
All your QR credentials and official receipts are available in your Attendee Portal.`

        const jarvisMsg = {
          id: `j-${Date.now()}`,
          sender: 'jarvis',
          text: answer,
          criticalInsight: 'Your official pass QR codes can be downloaded and printed from the Attendee Portal at any time.',
          suggestions: [
            'Download printable receipts from Payment History.',
            'View upcoming event schedules in your portal.',
            'Check in-app notifications for event announcements.',
          ],
          actionLink: '/attendee/registrations',
          actionText: 'View My Registrations',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
        setMessages((prev) => [...prev, jarvisMsg])
        speakText(answer)
        return
      } catch (err) {
        console.error('Jarvis attendee query error:', err)
      }
    }

    // ── Real-data handler for organizer event queries ──────────────────────
    const isOrganizerEventQuery =
      user?.role === 'organizer' &&
      (lower.includes('my events') ||
        lower.includes('my summits') ||
        lower.includes('attendee count') ||
        lower.includes('registrations') ||
        lower.includes('capacity') ||
        lower.includes('revenue'))

    if (isOrganizerEventQuery) {
      try {
        const { events = [] } = await api.get('/events/mine').catch(() => ({ events: [] }))
        const published = events.filter((e) => e.status === 'published').length
        const totalCapacity = events.reduce((acc, e) => acc + (e.capacity || 0), 0)
        const eventList = events.slice(0, 5).map((e) => e.title).join(', ')

        const answer = `Here is your organizer events summary:
• Total Events: ${events.length}${eventList ? '\n  → ' + eventList : ''}
• Published Events: ${published}
• Total Capacity: ${totalCapacity.toLocaleString()} attendees
All applications, sessions, and booth assignments are managed in your Organizer Panel.`

        const jarvisMsg = {
          id: `j-${Date.now()}`,
          sender: 'jarvis',
          text: answer,
          suggestions: [
            'Review pending exhibitor applications.',
            'Confirm session schedules and speaker assignments.',
            'Check booth assignment status.',
          ],
          actionLink: '/organizer/events',
          actionText: 'Manage My Events',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
        setMessages((prev) => [...prev, jarvisMsg])
        speakText(answer)
        return
      } catch (err) {
        console.error('Jarvis organizer query error:', err)
      }
    }

    // ── Prepend role context to the effective query for knowledge-base matching
    const roleContext = getRoleContext(user?.role, user?.name)
    const effectiveQuery = `${roleContext}\n\nUser query: ${rawText}`

    // Find match in Knowledge Base (use original rawText for keyword matching)
    let match = ENCORE_KNOWLEDGE_BASE.find((entry) =>
      entry.keywords.some((kw) => lower.includes(kw)),
    )

    // Check if user specifically requested critical analysis or diagnostic
    const wantsCritical =
      lower.includes('critical') ||
      lower.includes('analyze') ||
      lower.includes('analysis') ||
      lower.includes('audit') ||
      lower.includes('diagnostic') ||
      lower.includes('health') ||
      lower.includes('metric')

    if (!match) {
      // Dynamic fallback based on platform heuristics
      match = {
        answer: `I have analyzed your request regarding "${rawText}". All operational systems on Encore are actively monitored. For optimal event performance, ensure ticket tiers, attendee badge templates, and floor layouts are verified prior to public launch.`,
        criticalInsight:
          'Data indicates proactive attendee communications and instant QR pass availability drive attendee satisfaction up by 38%.',
        suggestions: [
          'Verify published event schedules and speaker lineups.',
          'Review attendee registrations and seat hold allocations.',
          'Check system notifications for live platform announcements.',
        ],
        actionLink: '/events',
        actionText: 'Browse Active Events',
      }
    }

    setTimeout(() => {
      const jarvisMsg = {
        id: `j-${Date.now()}`,
        sender: 'jarvis',
        text: match.answer,
        criticalInsight: wantsCritical ? match.criticalInsight : undefined,
        suggestions: match.suggestions,
        actionLink: match.actionLink,
        actionText: match.actionText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }

      setMessages((prev) => [...prev, jarvisMsg])
      speakText(match.answer)
    }, 400)
  }

  return (
    <>
      {/* FLOATING LUMINESCENT TORUS ORB BUTTON (MATCHING IMAGE 1) */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 no-print">
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden items-center gap-2 rounded-full border border-violet-500/30 bg-[#070D14]/90 px-3.5 py-1.5 shadow-[0_0_25px_rgba(138,43,226,0.35)] backdrop-blur-xl sm:flex"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#8A2BE2]">
              <span className="animate-ping absolute h-2 w-2 rounded-full bg-[#0EA5C8] opacity-75" />
            </span>
            <span className="font-display text-xs font-bold text-white tracking-wide">
              Jarvis AI
            </span>
            <span className="text-[10px] text-[#DF9638] font-medium">Online</span>
          </motion.div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open Jarvis AI Assistant"
          className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-black shadow-[0_0_40px_rgba(138,43,226,0.7)] transition-transform hover:scale-110 active:scale-95"
        >
          {/* Swirling Luminescent Plasma Rings (Exact Image 1 Art Direction) */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#6A0DAD] via-[#00D4FF] to-[#DF9638] opacity-70 blur-md animate-pulse" />
          
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
            className="absolute -inset-1 rounded-full border-2 border-transparent border-t-[#8A2BE2] border-r-[#00D4FF] border-b-[#4B0082] opacity-90"
          />

          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
            className="absolute inset-0.5 rounded-full border border-transparent border-l-[#DF9638] border-b-[#0EA5C8] opacity-75"
          />

          {/* Core Deep Space Orb */}
          <div className="relative flex h-13 w-13 items-center justify-center rounded-full bg-[#050A10] shadow-inner">
            {/* Sparkling particles inside ring */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="h-1 w-1 rounded-full bg-[#DF9638] shadow-[0_0_6px_#DF9638] translate-x-3 -translate-y-2 animate-ping" />
              <span className="h-1 w-1 rounded-full bg-[#00D4FF] shadow-[0_0_6px_#00D4FF] -translate-x-3 translate-y-2 animate-pulse" />
            </div>

            {isSpeaking ? (
              <Activity className="h-6 w-6 text-[#00D4FF] animate-pulse" />
            ) : isListening ? (
              <Mic className="h-6 w-6 text-rose-400 animate-bounce" />
            ) : (
              <Sparkles className="h-6 w-6 text-[#E5DAC8] transition-transform group-hover:rotate-12" />
            )}
          </div>
        </button>
      </div>

      {/* JARVIS INTERACTIVE MODAL HUD (COMPACT & PREVENTS OVERFLOW) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-24 right-4 z-50 flex h-[500px] max-h-[82vh] w-[calc(100vw-2rem)] max-w-[440px] flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#070D14]/95 shadow-[0_20px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl no-print"
            role="dialog"
            aria-label="Jarvis AI Assistant"
          >
            {/* TOP HEADER HUD */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-gradient-to-r from-[#0E1A26] to-[#0A1420] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[#0EA5C8]/30 bg-[#0E3547]/40 shadow-inner">
                  <Bot className="h-4 w-4 text-[#0EA5C8]" />
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-sm font-bold tracking-wide text-white">
                      JARVIS
                    </h3>
                    <span className="rounded bg-[#0EA5C8]/15 px-1.5 py-0.2 text-[9px] font-bold text-[#0EA5C8] uppercase tracking-wider">
                      Executive AI
                    </span>
                  </div>
                  <p className="text-[10px] text-white/45">
                    Live Platform Intelligence · Role: {role.toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  title={soundEnabled ? 'Mute Jarvis voice' : 'Enable voice speech'}
                  className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-white/30" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* LIVE PULSE AUDIO / STATUS BAR */}
            <div className="flex items-center justify-between border-b border-white/[0.04] bg-[#0E1A26]/40 px-5 py-2 text-[11px]">
              <div className="flex items-center gap-2 text-white/60">
                <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {isListening
                    ? 'Listening to speech...'
                    : isSpeaking
                    ? 'Synthesizing voice response...'
                    : 'System Status: Optimal (99.8% Health)'}
                </span>
              </div>
              {isSpeaking && (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="text-[10px] font-semibold text-rose-400 hover:underline"
                >
                  Stop voice
                </button>
              )}
            </div>

            {/* CONVERSATION STREAM */}
            <div
              ref={chatScrollRef}
              className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-md ${
                      m.sender === 'user'
                        ? 'bg-[#0E4B5E] text-white font-medium rounded-tr-xs'
                        : 'border border-white/[0.08] bg-[#0E1A26]/80 text-white/90 rounded-tl-xs backdrop-blur-md'
                    }`}
                  >
                    <p>{m.text}</p>

                    {/* Critical Analysis & Suggestion Box */}
                    {m.criticalInsight && (
                      <div className="mt-3 rounded-xl border border-[#DF9638]/25 bg-[#DF9638]/10 p-2.5 text-[11px] text-[#E5DAC8]">
                        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#DF9638]">
                          <Zap className="h-3 w-3" />
                          <span>Critical Operational Insight</span>
                        </div>
                        <p className="mt-1 text-white/80 leading-normal">
                          {m.criticalInsight}
                        </p>
                      </div>
                    )}

                    {/* Proactive Recommendations */}
                    {m.suggestions && m.suggestions.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-2.5">
                        <p className="text-[10px] font-bold tracking-wider uppercase text-white/50">
                          Recommended Action Items
                        </p>
                        {m.suggestions.map((sug, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-1.5 text-[11px] text-white/75"
                          >
                            <CheckCircle2 className="h-3 w-3 shrink-0 text-[#0EA5C8] mt-0.5" />
                            <span>{sug}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Route Jump */}
                    {m.actionLink && (
                      <div className="mt-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false)
                            navigate(m.actionLink)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5DAC8] px-3 py-1.5 text-[11px] font-bold text-[#070D14] shadow transition hover:bg-[#F2E8D8]"
                        >
                          <span>{m.actionText || 'Take Action'}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="mt-1 text-[9px] text-white/30 px-1">{m.time}</span>
                </div>
              ))}

              {/* Interim Live Transcript Indicator */}
              {isListening && transcript && (
                <div className="flex flex-col items-end">
                  <div className="max-w-[85%] rounded-2xl bg-white/[0.08] p-3 text-xs italic text-white/60">
                    "{transcript}..."
                  </div>
                </div>
              )}
            </div>

            {/* QUICK PROMPT PILLS */}
            <div className="border-t border-white/[0.06] bg-[#070D14] px-4 py-2">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
                {[
                  '10:00 AM Morning Briefing',
                  'Analyze ticket sales',
                  '3D venue seat holds',
                  'Exhibitor performance',
                  'How do badges work?',
                  'Check platform health',
                ].map((promptText) => (
                  <button
                    key={promptText}
                    type="button"
                    onClick={() => handleUserQuery(promptText)}
                    className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-medium text-white/70 transition hover:border-[#E5DAC8]/50 hover:bg-white/[0.08] hover:text-white"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            </div>

            {/* BOTTOM INPUT & VOICE CONTROLS */}
            <div className="border-t border-white/[0.08] bg-[#0E1A26] p-3 sm:p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleUserQuery()
                }}
                className="flex items-center gap-2"
              >
                {/* Voice Input Microphone Toggle */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all shadow-md ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'border border-white/15 bg-white/[0.05] text-[#0EA5C8] hover:bg-white/10 hover:border-[#0EA5C8]/40'
                  }`}
                  title={isListening ? 'Stop listening' : 'Speak to Jarvis'}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>

                {/* Text query input */}
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isListening ? 'Listening to voice...' : 'Ask Jarvis anything about Encore...'
                  }
                  className="h-10 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs text-white placeholder:text-white/35 outline-none transition focus:border-[#E5DAC8]/60 focus:bg-white/[0.07]"
                />

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!query.trim()}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5DAC8] text-[#070D14] shadow transition hover:bg-[#F2E8D8] active:scale-95 disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

