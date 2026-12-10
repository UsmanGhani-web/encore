import { Suspense, useState, lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { buildRoleRoutes } from '@/router/buildRoleRoutes'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/common/Toaster'
import { toast } from 'react-hot-toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import DashboardLayout from '@/layouts/DashboardLayout'
import AppShell from '@/layouts/AppShell'
import RouteError from '@/pages/public/RouteError'
import Home from '@/pages/public/Home'
import CartPage from '@/pages/public/CartPage'
import BadgePage from '@/pages/shared/BadgePage'
import { CartProvider } from '@/context/CartContext'
import PremiumPreloader from '@/components/PremiumPreloader'

// Lazy-loaded shared pages
const NotificationsPage = lazy(() => import('@/pages/shared/NotificationsPage'))
const FeedbackPage = lazy(() => import('@/pages/shared/FeedbackPage'))
const AccountSettings = lazy(() => import('@/pages/shared/AccountSettings'))
const PaymentMerchant = lazy(() => import('@/pages/shared/PaymentMerchant'))

// Lazy-loaded admin pages
const Users = lazy(() => import('@/pages/admin/Users'))
const Organizers = lazy(() => import('@/pages/admin/Organizers'))
const EventsOversight = lazy(() => import('@/pages/admin/EventsOversight'))
const Categories = lazy(() => import('@/pages/admin/Categories'))
const ExhibitorDirectory = lazy(() => import('@/pages/admin/ExhibitorDirectory'))
const ApplicationOversight = lazy(() => import('@/pages/admin/ApplicationOversight'))
const BoothOversight = lazy(() => import('@/pages/admin/BoothOversight'))
const ScheduleOversight = lazy(() => import('@/pages/admin/ScheduleOversight'))
const Analytics = lazy(() => import('@/pages/admin/Analytics'))
const AuditLogs = lazy(() => import('@/pages/admin/AuditLogs'))
const AdminDebug = lazy(() => import('@/pages/admin/Debug'))
const FeedbackAdmin = lazy(() => import('@/pages/admin/FeedbackAdmin'))
const PlatformSettings = lazy(() => import('@/pages/admin/PlatformSettings'))

// Lazy-loaded organizer pages
const MyEvents = lazy(() => import('@/pages/organizer/MyEvents'))
const CreateEvent = lazy(() => import('@/pages/organizer/CreateEvent'))
const PassDesign = lazy(() => import('@/pages/organizer/PassDesign'))
const ExhibitorApplications = lazy(() => import('@/pages/organizer/ExhibitorApplications'))
const ExhibitorManagement = lazy(() => import('@/pages/organizer/ExhibitorManagement'))
const BoothManagement = lazy(() => import('@/pages/organizer/BoothManagement'))
const ScheduleManagement = lazy(() => import('@/pages/organizer/ScheduleManagement'))
const SessionsSpeakers = lazy(() => import('@/pages/organizer/SessionsSpeakers'))
const AttendeeRegistrations = lazy(() => import('@/pages/organizer/AttendeeRegistrations'))
const Announcements = lazy(() => import('@/pages/organizer/Announcements'))
const Communication = lazy(() => import('@/pages/organizer/Communication'))
const OrganizerAnalytics = lazy(() => import('@/pages/organizer/Analytics'))

// Lazy-loaded exhibitor pages
const CompanyProfile = lazy(() => import('@/pages/exhibitor/CompanyProfile'))
const DiscoverEvents = lazy(() => import('@/pages/exhibitor/DiscoverEvents'))
const AttendeeDiscoverEvents = lazy(() => import('@/pages/attendee/DiscoverEvents'))
const MyApplications = lazy(() => import('@/pages/exhibitor/MyApplications'))
const BoothSelection = lazy(() => import('@/pages/exhibitor/BoothSelection'))
const MyBooths = lazy(() => import('@/pages/exhibitor/MyBooths'))
const Documents = lazy(() => import('@/pages/exhibitor/Documents'))
const OrganizerMessages = lazy(() => import('@/pages/exhibitor/OrganizerMessages'))
const ExhibitorPaymentHistory = lazy(() => import('@/pages/exhibitor/PaymentHistory'))

// Lazy-loaded attendee pages
const MyRegistrations = lazy(() => import('@/pages/attendee/MyRegistrations'))
const MySchedule = lazy(() => import('@/pages/attendee/MySchedule'))
const SavedSessions = lazy(() => import('@/pages/attendee/SavedSessions'))
const BrowseSchedule = lazy(() => import('@/pages/attendee/BrowseSchedule'))
const ExploreExhibitors = lazy(() => import('@/pages/attendee/ExploreExhibitors'))
const VenueFloorPlan = lazy(() => import('@/pages/attendee/VenueFloorPlan'))
const AttendeePaymentHistory = lazy(() => import('@/pages/attendee/PaymentHistory'))

// Lazy-loaded overview pages
const AdminOverview = lazy(() => import('@/pages/admin/Overview'))
const OrganizerOverview = lazy(() => import('@/pages/organizer/Overview'))
const ExhibitorOverview = lazy(() => import('@/pages/exhibitor/Overview'))
const AttendeeOverview = lazy(() => import('@/pages/attendee/Overview'))

// Lazy-loaded public / auth pages
const Login = lazy(() => import('@/pages/auth/Login'))
const Register = lazy(() => import('@/pages/auth/Register'))
const GoogleCallback = lazy(() => import('@/pages/auth/GoogleCallback'))
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'))
const AccountAppeal = lazy(() => import('@/pages/public/AccountAppeal'))
const EventsPublic = lazy(() => import('@/pages/public/EventsPublic'))
const EventDetailPublic = lazy(() => import('@/pages/public/EventDetailPublic'))
const ExhibitorsPublic = lazy(() => import('@/pages/public/ExhibitorsPublic'))
const Venue = lazy(() => import('@/pages/public/Venue'))
const About = lazy(() => import('@/pages/public/About'))
const Help = lazy(() => import('@/pages/public/Help'))
const Contact = lazy(() => import('@/pages/public/Contact'))
const Privacy = lazy(() => import('@/pages/public/Privacy'))
const TermsLazy = lazy(() => import('@/pages/public/Terms'))
const NotFound = lazy(() => import('@/pages/public/NotFound'))
const SearchResults = lazy(() => import('@/pages/public/SearchResults'))
const BoothPayment = lazy(() => import('@/pages/public/BoothPayment'))
const BoothPassPage = lazy(() => import('@/pages/public/BoothPass'))
const WishlistPage = lazy(() => import('@/pages/public/WishlistPage'))
const SitemapPage = lazy(() => import('@/pages/public/SitemapPage'))

// Toast provider component
const ToastProvider = ({ children }) => {
  return children
}

// Skeleton components with shimmer animations (Facebook-style loading)
const SkeletonCard = () => {
  return (
    <div className="skeleton-card">
      <div className="skeleton-header" />
      <div className="skeleton-body" />
      <div className="skeleton-footer" />
    </div>
  )
}

const SkeletonGrid = ({ columns = 3 }) => {
  const items = Array.from({ length: columns })
  return (
    <div className="skeleton-grid">
      {items.map((_, i) => <div key={i} className="skeleton-item" />)}
    </div>
  )
}

// Admin pages overrides
const adminOverrides = {
  '/admin/users': <Suspense fallback={<div className="p-8 text-white/50">Loading users...</div>}><Users /></Suspense>,
  '/admin/organizers': <Suspense fallback={<div className="p-8 text-white/50">Loading organizers...</div>}><Organizers /></Suspense>,
  '/admin/events': <Suspense fallback={<div className="p-8 text-white/50">Loading events...</div>}><EventsOversight /></Suspense>,
  '/admin/categories': <Suspense fallback={<div className="p-8 text-white/50">Loading categories...</div>}><Categories /></Suspense>,
  '/admin/exhibitors': <Suspense fallback={<div className="p-8 text-white/50">Loading exhibitors...</div>}><ExhibitorDirectory /></Suspense>,
  '/admin/exhibitor-directory': <Suspense fallback={<div className="p-8 text-white/50">Loading exhibitors...</div>}><ExhibitorDirectory /></Suspense>,
  '/admin/applications': <Suspense fallback={<div className="p-8 text-white/50">Loading applications...</div>}><ApplicationOversight /></Suspense>,
  '/admin/application-oversight': <Suspense fallback={<div className="p-8 text-white/50">Loading applications...</div>}><ApplicationOversight /></Suspense>,
  '/admin/booths': <Suspense fallback={<div className="p-8 text-white/50">Loading booths...</div>}><BoothOversight /></Suspense>,
  '/admin/booth-oversight': <Suspense fallback={<div className="p-8 text-white/50">Loading booths...</div>}><BoothOversight /></Suspense>,
  '/admin/schedule': <Suspense fallback={<div className="p-8 text-white/50">Loading schedule...</div>}><ScheduleOversight /></Suspense>,
  '/admin/schedule-oversight': <Suspense fallback={<div className="p-8 text-white/50">Loading schedule...</div>}><ScheduleOversight /></Suspense>,
  '/admin/analytics': <Suspense fallback={<div className="p-8 text-white/50">Loading analytics...</div>}><Analytics /></Suspense>,
  '/admin/audit-logs': <Suspense fallback={<div className="p-8 text-white/50">Loading logs...</div>}><AuditLogs /></Suspense>,
  '/admin/debug': <Suspense fallback={<div className="p-8 text-white/50">Loading debug console...</div>}><AdminDebug /></Suspense>,
  '/admin/feedback': <Suspense fallback={<div className="p-8 text-white/50">Loading feedback...</div>}><FeedbackAdmin /></Suspense>,
  '/admin/settings': <Suspense fallback={<div className="p-8 text-white/50">Loading settings...</div>}><PlatformSettings /></Suspense>,
  '/admin/platform-settings': <Suspense fallback={<div className="p-8 text-white/50">Loading settings...</div>}><PlatformSettings /></Suspense>,
  '/admin/account': <Suspense fallback={<div className="p-8 text-white/50">Loading account...</div>}><AccountSettings /></Suspense>,
  '/admin/payments': <Suspense fallback={<div className="p-8 text-white/50">Loading payments...</div>}><PaymentMerchant /></Suspense>,
  '/admin/notifications': <Suspense fallback={<div className="p-8 text-white/50">Loading notifications...</div>}><NotificationsPage /></Suspense>,
}
  
const organizerOverrides = {
  '/organizer/events': <Suspense fallback={<div className="p-8 text-white/50">Loading events...</div>}><MyEvents /></Suspense>,
  '/organizer/my-events': <Suspense fallback={<div className="p-8 text-white/50">Loading events...</div>}><MyEvents /></Suspense>,
  '/organizer/events/new': <Suspense fallback={<div className="p-8 text-white/50">Loading event creator...</div>}><CreateEvent /></Suspense>,
  '/organizer/create-event': <Suspense fallback={<div className="p-8 text-white/50">Loading event creator...</div>}><CreateEvent /></Suspense>,
  '/organizer/passes': <Suspense fallback={<div className="p-8 text-white/50">Loading pass designer...</div>}><PassDesign /></Suspense>,
  '/organizer/pass-designer': <Suspense fallback={<div className="p-8 text-white/50">Loading pass designer...</div>}><PassDesign /></Suspense>,
  '/organizer/applications': <Suspense fallback={<div className="p-8 text-white/50">Loading applications...</div>}><ExhibitorApplications /></Suspense>,
  '/organizer/exhibitors': <Suspense fallback={<div className="p-8 text-white/50">Loading exhibitors...</div>}><ExhibitorManagement /></Suspense>,
  '/organizer/exhibitor-management': <Suspense fallback={<div className="p-8 text-white/50">Loading exhibitors...</div>}><ExhibitorManagement /></Suspense>,
  '/organizer/booths': <Suspense fallback={<div className="p-8 text-white/50">Loading booths...</div>}><BoothManagement /></Suspense>,
  '/organizer/schedule': <Suspense fallback={<div className="p-8 text-white/50">Loading schedule...</div>}><ScheduleManagement /></Suspense>,
  '/organizer/sessions': <Suspense fallback={<div className="p-8 text-white/50">Loading sessions...</div>}><SessionsSpeakers /></Suspense>,
  '/organizer/sessions-speakers': <Suspense fallback={<div className="p-8 text-white/50">Loading sessions...</div>}><SessionsSpeakers /></Suspense>,
  '/organizer/registrations': <Suspense fallback={<div className="p-8 text-white/50">Loading attendees...</div>}><AttendeeRegistrations /></Suspense>,
  '/organizer/attendee-registrations': <Suspense fallback={<div className="p-8 text-white/50">Loading attendees...</div>}><AttendeeRegistrations /></Suspense>,
  '/organizer/announcements': <Suspense fallback={<div className="p-8 text-white/50">Loading announcements...</div>}><Announcements /></Suspense>,
  '/organizer/messages': <Suspense fallback={<div className="p-8 text-white/50">Loading messages...</div>}><Communication /></Suspense>,
  '/organizer/communication': <Suspense fallback={<div className="p-8 text-white/50">Loading messages...</div>}><Communication /></Suspense>,
  '/organizer/analytics': <Suspense fallback={<div className="p-8 text-white/50">Loading analytics...</div>}><OrganizerAnalytics /></Suspense>,
  '/organizer/notifications': <Suspense fallback={<div className="p-8 text-white/50">Loading notifications...</div>}><NotificationsPage /></Suspense>,
  '/organizer/feedback': <Suspense fallback={<div className="p-8 text-white/50">Loading feedback...</div>}><FeedbackPage /></Suspense>,
  '/organizer/settings': <Suspense fallback={<div className="p-8 text-white/50">Loading settings...</div>}><AccountSettings /></Suspense>,
}

const exhibitorOverrides = {
  '/exhibitor/profile': <Suspense fallback={<div className="p-8 text-white/50">Loading profile...</div>}><CompanyProfile /></Suspense>,
  '/exhibitor/discover': <Suspense fallback={<div className="p-8 text-white/50">Loading events...</div>}><DiscoverEvents /></Suspense>,
  '/exhibitor/applications': <Suspense fallback={<div className="p-8 text-white/50">Loading applications...</div>}><MyApplications /></Suspense>,
  '/exhibitor/applications-mine': <Suspense fallback={<div className="p-8 text-white/50">Loading applications...</div>}><MyApplications /></Suspense>,
  '/exhibitor/booth-selection': <Suspense fallback={<div className="p-8 text-white/50">Loading booth map...</div>}><BoothSelection /></Suspense>,
  '/exhibitor/booths': <Suspense fallback={<div className="p-8 text-white/50">Loading booths...</div>}><MyBooths /></Suspense>,
  '/exhibitor/payments': <Suspense fallback={<div className="p-8 text-white/50">Loading payments...</div>}><ExhibitorPaymentHistory /></Suspense>,
  '/exhibitor/documents': <Suspense fallback={<div className="p-8 text-white/50">Loading documents...</div>}><Documents /></Suspense>,
  '/exhibitor/messages': <Suspense fallback={<div className="p-8 text-white/50">Loading messages...</div>}><OrganizerMessages /></Suspense>,
  '/exhibitor/organizer-messages': <Suspense fallback={<div className="p-8 text-white/50">Loading messages...</div>}><OrganizerMessages /></Suspense>,
  '/exhibitor/notifications': <Suspense fallback={<div className="p-8 text-white/50">Loading notifications...</div>}><NotificationsPage /></Suspense>,
  '/exhibitor/support': <Suspense fallback={<div className="p-8 text-white/50">Loading support...</div>}><FeedbackPage /></Suspense>,
  '/exhibitor/settings': <Suspense fallback={<div className="p-8 text-white/50">Loading settings...</div>}><AccountSettings /></Suspense>,
}

const attendeeOverrides = {
  '/attendee/discover': <Suspense fallback={<div className="p-8 text-white/50">Loading events...</div>}><AttendeeDiscoverEvents /></Suspense>,
  '/attendee/registrations': <Suspense fallback={<div className="p-8 text-white/50">Loading registrations...</div>}><MyRegistrations /></Suspense>,
  '/attendee/payments': <Suspense fallback={<div className="p-8 text-white/50">Loading payments...</div>}><AttendeePaymentHistory /></Suspense>,
  '/attendee/schedule': <Suspense fallback={<div className="p-8 text-white/50">Loading schedule...</div>}><MySchedule /></Suspense>,
  '/attendee/saved': <Suspense fallback={<div className="p-8 text-white/50">Loading saved items...</div>}><SavedSessions /></Suspense>,
  '/attendee/browse-schedule': <Suspense fallback={<div className="p-8 text-white/50">Loading schedule...</div>}><BrowseSchedule /></Suspense>,
  '/attendee/exhibitors': <Suspense fallback={<div className="p-8 text-white/50">Loading exhibitors...</div>}><ExploreExhibitors /></Suspense>,
  '/attendee/venue': <Suspense fallback={<div className="p-8 text-white/50">Loading venue...</div>}><VenueFloorPlan /></Suspense>,
  '/attendee/notifications': <Suspense fallback={<div className="p-8 text-white/50">Loading notifications...</div>}><NotificationsPage /></Suspense>,
  '/attendee/support': <Suspense fallback={<div className="p-8 text-white/50">Loading support...</div>}><FeedbackPage /></Suspense>,
  '/attendee/settings': <Suspense fallback={<div className="p-8 text-white/50">Loading settings...</div>}><AccountSettings /></Suspense>,
}

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      {
        path: '/login',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><Login /></Suspense>,
      },
      {
        path: '/register',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><Register /></Suspense>,
      },
      {
        path: '/auth/google/callback',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><GoogleCallback /></Suspense>,
      },
      {
        path: '/forgot-password',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><ForgotPassword /></Suspense>,
      },
      {
        path: '/reset-password',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><ResetPassword /></Suspense>,
      },
      {
        path: '/appeal',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><AccountAppeal /></Suspense>,
      },
      {
        path: '/inquiry',
        element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><AccountAppeal /></Suspense>,
      },
      { path: '/events', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading events...</div>}><EventsPublic /></Suspense> },
      { path: '/search', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><SearchResults /></Suspense> },
      { path: '/events/:id', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading event...</div>}><EventDetailPublic /></Suspense> },
      { path: '/booth-payment/:eventId', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading payment...</div>}><BoothPayment /></Suspense> },
      { path: '/cart', element: <CartPage /> },
      { path: '/wishlist', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading wishlist...</div>}><WishlistPage /></Suspense> },
      { path: '/badge/:id', element: <BadgePage /> },
      { path: '/booth-pass/:eventId/:boothId', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading pass...</div>}><BoothPassPage /></Suspense> },
      { path: '/attendee/badge/:id', element: <BadgePage /> },
      { path: '/exhibitors', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading exhibitors...</div>}><ExhibitorsPublic /></Suspense> },
      { path: '/venue', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading venue...</div>}><Venue /></Suspense> },
      { path: '/about', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><About /></Suspense> },
      { path: '/help', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><Help /></Suspense> },
      { path: '/contact', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><Contact /></Suspense> },
      { path: '/privacy', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><Privacy /></Suspense> },
      { path: '/terms', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><TermsLazy /></Suspense> },
      { path: '/sitemap', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><SitemapPage /></Suspense> },
      { path: '/404', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><NotFound /></Suspense> },

      {
        path: '/admin',
        element: (
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}>
            <ProtectedRoute role="admin">
              <DashboardLayout role="admin" />
            </ProtectedRoute>
          </Suspense>
        ),
        errorElement: <RouteError />,
        children: buildRoleRoutes('admin', AdminOverview, adminOverrides),
      },
      {
        path: '/organizer',
        element: (
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}>
            <ProtectedRoute role="organizer">
              <DashboardLayout role="organizer" />
            </ProtectedRoute>
          </Suspense>
        ),
        errorElement: <RouteError />,
        children: buildRoleRoutes('organizer', OrganizerOverview, organizerOverrides),
      },
      {
        path: '/exhibitor',
        element: (
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}>
            <ProtectedRoute role="exhibitor">
              <DashboardLayout role="exhibitor" />
            </ProtectedRoute>
          </Suspense>
        ),
        errorElement: <RouteError />,
        children: buildRoleRoutes('exhibitor', ExhibitorOverview, exhibitorOverrides),
      },
      {
        path: '/attendee',
        element: (
          <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}>
            <ProtectedRoute role="attendee">
              <DashboardLayout role="attendee" />
            </ProtectedRoute>
          </Suspense>
        ),
        errorElement: <RouteError />,
        children: buildRoleRoutes('attendee', AttendeeOverview, attendeeOverrides),
      },

      { path: '*', element: <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070D14] text-white/60">Loading...</div>}><NotFound /></Suspense> },
    ],
  },
])


export default function App() {
  const [preloaded, setPreloaded] = useState(false)
  const { user, loading } = useAuth()

  // Show premium preloader on initial load, while auth is loading,
  // and after auth transitions until preloader completes.
  if (loading || !preloaded) {
    return (
      <PremiumPreloader
        onComplete={() => {
          setPreloaded(true)
        }}
      />
    )
  }

  // If the user is already authenticated and loaded, show the app directly.
  if (user) {
    return (
      <ErrorBoundary>
        <CartProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </CartProvider>
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      <CartProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </CartProvider>
    </ErrorBoundary>
  )
}
