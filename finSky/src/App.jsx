import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import OnboardingLayout from '@/components/OnboardingLayout'

// Existing pages
import Dashboard from '@/pages/Dashboard'
import Transactions from '@/pages/Transactions'
import Budgets from '@/pages/Budgets'
import Analytics from '@/pages/Analytics'
import AskFinSight from '@/pages/AskFinSight'

// New public auth pages
import LandingPage from '@/pages/LandingPage'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import OTPVerification from '@/pages/OTPVerification'

// New onboarding pages
import OnboardingWelcome from '@/pages/onboarding/OnboardingWelcome'
import OnboardingSelectBank from '@/pages/onboarding/OnboardingSelectBank'
import OnboardingConsent from '@/pages/onboarding/OnboardingConsent'
import OnboardingSuccess from '@/pages/onboarding/OnboardingSuccess'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<OTPVerification />} />

      {/* Onboarding Routes (Protected, but before onboarding is complete) */}
      <Route path="/onboarding" element={<OnboardingLayout />}>
        <Route index element={<Navigate to="step-1" replace />} />
        <Route path="step-1" element={<OnboardingWelcome />} />
        <Route path="step-2" element={<OnboardingSelectBank />} />
        <Route path="step-3" element={<OnboardingConsent />} />
        <Route path="step-4" element={<OnboardingSuccess />} />
      </Route>

      {/* Main App Routes (Protected + Onboarding Complete) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/ask" element={<AskFinSight />} />
        </Route>
      </Route>

      {/* Catch-all redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
