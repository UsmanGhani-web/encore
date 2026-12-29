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
import { PageSkeleton, DashboardSkeleton, VenueViewerSkeleton } from '@/components/common/ContentSkeleton'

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
  '/admin/users': <Suspense fallback={<DashboardSkeleton />}><Users /></Suspense>,
  '/admin/organizers': <Suspense fallback={<DashboardSkeleton />}><Organizers /></Suspense>,
  '/admin/events': <Suspense fallback={<DashboardSkeleton />}><EventsOversight /></Suspense>,
  '/admin/categories': <Suspense fallback={<DashboardSkeleton />}><Categories /></Suspense>,
  '/admin/exhibitors': <Suspense fallback={<DashboardSkeleton />}><ExhibitorDirectory /></Suspense>,
  '/admin/exhibitor-directory': <Suspense fallback={<DashboardSkeleton />}><ExhibitorDirectory /></Suspense>,
  '/admin/applications': <Suspense fallback={<DashboardSkeleton />}><ApplicationOversight /></Suspense>,
  '/admin/application-oversight': <Suspense fallback={<DashboardSkeleton />}><ApplicationOversight /></Suspense>,
  '/admin/booths': <Suspense fallback={<DashboardSkeleton />}><BoothOversight /></Suspense>,
  '/admin/booth-oversight': <Suspense fallback={<DashboardSkeleton />}><BoothOversight /></Suspense>,
  '/admin/schedule': <Suspense fallback={<DashboardSkeleton />}><ScheduleOversight /></Suspense>,
  '/admin/schedule-oversight': <Suspense fallback={<DashboardSkeleton />}><ScheduleOversight /></Suspense>,
  '/admin/analytics': <Suspense fallback={<DashboardSkeleton />}><Analytics /></Suspense>,
  '/admin/audit-logs': <Suspense fallback={<DashboardSkeleton />}><AuditLogs /></Suspense>,
  '/admin/debug': <Suspense fallback={<DashboardSkeleton />}><AdminDebug /></Suspense>,
  '/admin/feedback': <Suspense fallback={<DashboardSkeleton />}><FeedbackAdmin /></Suspense>,
  '/admin/settings': <Suspense fallback={<DashboardSkeleton />}><PlatformSettings /></Suspense>,
  '/admin/platform-settings': <Suspense fallback={<DashboardSkeleton />}><PlatformSettings /></Suspense>,
  '/admin/account': <Suspense fallback={<DashboardSkeleton />}><AccountSettings /></Suspense>,
  '/admin/payments': <Suspense fallback={<DashboardSkeleton />}><PaymentMerchant /></Suspense>,
  '/admin/notifications': <Suspense fallback={<DashboardSkeleton />}><NotificationsPage /></Suspense>,
}
  
const organizerOverrides = {
  '/organizer/events': <Suspense fallback={<DashboardSkeleton />}><MyEvents /></Suspense>,
  '/organizer/my-events': <Suspense fallback={<DashboardSkeleton />}><MyEvents /></Suspense>,
  '/organizer/events/new': <Suspense fallback={<DashboardSkeleton />}><CreateEvent /></Suspense>,
  '/organizer/create-event': <Suspense fallback={<DashboardSkeleton />}><CreateEvent /></Suspense>,
  '/organizer/passes': <Suspense fallback={<DashboardSkeleton />}><PassDesign /></Suspense>,
  '/organizer/pass-designer': <Suspense fallback={<DashboardSkeleton />}><PassDesign /></Suspense>,
  '/organizer/applications': <Suspense fallback={<DashboardSkeleton />}><ExhibitorApplications /></Suspense>,
  '/organizer/exhibitors': <Suspense fallback={<DashboardSkeleton />}><ExhibitorManagement /></Suspense>,
  '/organizer/exhibitor-management': <Suspense fallback={<DashboardSkeleton />}><ExhibitorManagement /></Suspense>,
  '/organizer/booths': <Suspense fallback={<DashboardSkeleton />}><BoothManagement /></Suspense>,
  '/organizer/schedule': <Suspense fallback={<DashboardSkeleton />}><ScheduleManagement /></Suspense>,
  '/organizer/sessions': <Suspense fallback={<DashboardSkeleton />}><SessionsSpeakers /></Suspense>,
  '/organizer/sessions-speakers': <Suspense fallback={<DashboardSkeleton />}><SessionsSpeakers /></Suspense>,
  '/organizer/registrations': <Suspense fallback={<DashboardSkeleton />}><AttendeeRegistrations /></Suspense>,
  '/organizer/attendee-registrations': <Suspense fallback={<DashboardSkeleton />}><AttendeeRegistrations /></Suspense>,
  '/organizer/announcements': <Suspense fallback={<DashboardSkeleton />}><Announcements /></Suspense>,
  '/organizer/messages': <Suspense fallback={<DashboardSkeleton />}><Communication /></Suspense>,
  '/organizer/communication': <Suspense fallback={<DashboardSkeleton />}><Communication /></Suspense>,
  '/organizer/analytics': <Suspense fallback={<DashboardSkeleton />}><OrganizerAnalytics /></Suspense>,
  '/organizer/notifications': <Suspense fallback={<DashboardSkeleton />}><NotificationsPage /></Suspense>,
  '/organizer/feedback': <Suspense fallback={<DashboardSkeleton />}><FeedbackPage /></Suspense>,
  '/organizer/settings': <Suspense fallback={<DashboardSkeleton />}><AccountSettings /></Suspense>,
}

const exhibitorOverrides = {
  '/exhibitor/profile': <Suspense fallback={<DashboardSkeleton />}><CompanyProfile /></Suspense>,
  '/exhibitor/discover': <Suspense fallback={<DashboardSkeleton />}><DiscoverEvents /></Suspense>,
  '/exhibitor/applications': <Suspense fallback={<DashboardSkeleton />}><MyApplications /></Suspense>,
  '/exhibitor/applications-mine': <Suspense fallback={<DashboardSkeleton />}><MyApplications /></Suspense>,
  '/exhibitor/booth-selection': <Suspense fallback={<DashboardSkeleton />}><BoothSelection /></Suspense>,
  '/exhibitor/booths': <Suspense fallback={<DashboardSkeleton />}><MyBooths /></Suspense>,
  '/exhibitor/payments': <Suspense fallback={<DashboardSkeleton />}><ExhibitorPaymentHistory /></Suspense>,
  '/exhibitor/documents': <Suspense fallback={<DashboardSkeleton />}><Documents /></Suspense>,
  '/exhibitor/messages': <Suspense fallback={<DashboardSkeleton />}><OrganizerMessages /></Suspense>,
  '/exhibitor/organizer-messages': <Suspense fallback={<DashboardSkeleton />}><OrganizerMessages /></Suspense>,
  '/exhibitor/notifications': <Suspense fallback={<DashboardSkeleton />}><NotificationsPage /></Suspense>,
  '/exhibitor/support': <Suspense fallback={<DashboardSkeleton />}><FeedbackPage /></Suspense>,
  '/exhibitor/settings': <Suspense fallback={<DashboardSkeleton />}><AccountSettings /></Suspense>,
}

const attendeeOverrides = {
  '/attendee/discover': <Suspense fallback={<DashboardSkeleton />}><AttendeeDiscoverEvents /></Suspense>,
  '/attendee/registrations': <Suspense fallback={<DashboardSkeleton />}><MyRegistrations /></Suspense>,
  '/attendee/payments': <Suspense fallback={<DashboardSkeleton />}><AttendeePaymentHistory /></Suspense>,
  '/attendee/schedule': <Suspense fallback={<DashboardSkeleton />}><MySchedule /></Suspense>,
  '/attendee/saved': <Suspense fallback={<DashboardSkeleton />}><SavedSessions /></Suspense>,
  '/attendee/browse-schedule': <Suspense fallback={<DashboardSkeleton />}><BrowseSchedule /></Suspense>,
  '/attendee/exhibitors': <Suspense fallback={<DashboardSkeleton />}><ExploreExhibitors /></Suspense>,
  '/attendee/venue': <Suspense fallback={<DashboardSkeleton />}><VenueFloorPlan /></Suspense>,
  '/attendee/notifications': <Suspense fallback={<DashboardSkeleton />}><NotificationsPage /></Suspense>,
  '/attendee/support': <Suspense fallback={<DashboardSkeleton />}><FeedbackPage /></Suspense>,
  '/attendee/settings': <Suspense fallback={<DashboardSkeleton />}><AccountSettings /></Suspense>,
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
        element: <Suspense fallback={<PageSkeleton />}><GoogleCallback /></Suspense>,
      },
      {
        path: '/forgot-password',
        element: <Suspense fallback={<PageSkeleton />}><ForgotPassword /></Suspense>,
      },
      {
        path: '/reset-password',
        element: <Suspense fallback={<PageSkeleton />}><ResetPassword /></Suspense>,
      },
      {
        path: '/appeal',
        element: <Suspense fallback={<PageSkeleton />}><AccountAppeal /></Suspense>,
      },
      {
        path: '/inquiry',
        element: <Suspense fallback={<PageSkeleton />}><AccountAppeal /></Suspense>,
      },
      { path: '/events', element: <Suspense fallback={<PageSkeleton />}><EventsPublic /></Suspense> },
      { path: '/search', element: <Suspense fallback={<PageSkeleton />}><SearchResults /></Suspense> },
      { path: '/events/:id', element: <Suspense fallback={<PageSkeleton />}><EventDetailPublic /></Suspense> },
      { path: '/booth-payment/:eventId', element: <Suspense fallback={<PageSkeleton />}><BoothPayment /></Suspense> },
      { path: '/cart', element: <CartPage /> },
      { path: '/wishlist', element: <Suspense fallback={<PageSkeleton />}><WishlistPage /></Suspense> },
      { path: '/badge/:id', element: <BadgePage /> },
      { path: '/booth-pass/:eventId/:boothId', element: <Suspense fallback={<PageSkeleton />}><BoothPassPage /></Suspense> },
      { path: '/attendee/badge/:id', element: <BadgePage /> },
      { path: '/exhibitors', element: <Suspense fallback={<PageSkeleton />}><ExhibitorsPublic /></Suspense> },
      {
        path: '/venue',
        element: (
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#070D14] px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">
                  <VenueViewerSkeleton />
                </div>
              </div>
            }
          >
            <Venue />
          </Suspense>
        ),
      },
      { path: '/about', element: <Suspense fallback={<PageSkeleton />}><About /></Suspense> },
      { path: '/help', element: <Suspense fallback={<PageSkeleton />}><Help /></Suspense> },
      { path: '/contact', element: <Suspense fallback={<PageSkeleton />}><Contact /></Suspense> },
      { path: '/privacy', element: <Suspense fallback={<PageSkeleton />}><Privacy /></Suspense> },
      { path: '/terms', element: <Suspense fallback={<PageSkeleton />}><TermsLazy /></Suspense> },
      { path: '/sitemap', element: <Suspense fallback={<PageSkeleton />}><SitemapPage /></Suspense> },
      { path: '/404', element: <Suspense fallback={<PageSkeleton />}><NotFound /></Suspense> },

      {
        path: '/admin',
        element: (
          <Suspense fallback={<div className="min-h-screen bg-[#070D14]"><DashboardSkeleton /></div>}>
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
          <Suspense fallback={<div className="min-h-screen bg-[#070D14]"><DashboardSkeleton /></div>}>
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
          <Suspense fallback={<div className="min-h-screen bg-[#070D14]"><DashboardSkeleton /></div>}>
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
          <Suspense fallback={<div className="min-h-screen bg-[#070D14]"><DashboardSkeleton /></div>}>
            <ProtectedRoute role="attendee">
              <DashboardLayout role="attendee" />
            </ProtectedRoute>
          </Suspense>
        ),
        errorElement: <RouteError />,
        children: buildRoleRoutes('attendee', AttendeeOverview, attendeeOverrides),
      },

      { path: '*', element: <Suspense fallback={<PageSkeleton />}><NotFound /></Suspense> },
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
