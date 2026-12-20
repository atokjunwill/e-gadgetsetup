import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute() {
  const { user, authLoading, isAdmin, adminLoading } = useAuth()

  if (authLoading || adminLoading) {
    return <p className="text-muted">Checking access...</p>
  }
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />

  return <Outlet />
}