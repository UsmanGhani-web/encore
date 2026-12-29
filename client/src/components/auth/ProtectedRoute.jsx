import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { roleMeta } from '@/config/navigation'

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070D14]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E5DAC8] border-t-transparent" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  const hasRoleAccess = user.role === role || (role === 'attendee' && user.role === 'user')
  if (!hasRoleAccess) {
    return <Navigate to={roleMeta[user.role]?.base ?? '/'} replace />
  }

  return children
}
