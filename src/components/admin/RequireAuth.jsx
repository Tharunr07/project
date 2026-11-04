import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingState } from '../ui/States'
import { useAdminAuth } from '../../context/AdminAuthContext'

/**
 * Gate for /admin/* — PHASE 2C + role-based access control.
 *
 * Waits for Firebase to restore the session (authReady) BEFORE deciding, so
 * refreshing a signed-in admin page never flickers over to /admin/login.
 * Once ready, unauthenticated visitors are redirected to /admin/login.
 *
 * When `adminOnly` is set, staff accounts are denied (an explicit access-
 * denied screen is rendered) instead of being allowed through.
 */
export default function RequireAuth({ children, adminOnly = false }) {
  const { isAuthenticated, authReady, isAdmin } = useAdminAuth()
  const location = useLocation()

  if (!authReady) {
    return (
      <div className="grid min-h-screen place-content-center bg-sand-100">
        <LoadingState label="Checking your session…" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="grid min-h-screen place-content-center bg-sand-100 px-6">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-lift">
          <h1 className="font-display text-2xl font-extrabold text-navy-900">
            Access denied
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-navy-500">
            This section is restricted to administrators. Your account does not
            have permission to view or manage it.
          </p>
          <Link
            to="/admin/dashboard"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-800"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  return children ?? <Outlet />
}
