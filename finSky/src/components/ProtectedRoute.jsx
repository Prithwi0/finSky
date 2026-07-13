import { Navigate, Outlet, useLocation } from 'react-router-dom'

export default function ProtectedRoute() {
  const token = localStorage.getItem('fs_token')
  const onboardingComplete = localStorage.getItem('fs_onboarding')
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // If token exists but onboarding is not complete, redirect to onboarding 
  // (unless already on an onboarding route, which shouldn't happen here since they are separate, but just to be safe)
  if (onboardingComplete === 'false' && !location.pathname.startsWith('/onboarding')) {
    return <Navigate to="/onboarding/step-1" replace />
  }

  return <Outlet />
}
