import { Outlet, useLocation, Navigate } from 'react-router-dom'

export default function OnboardingLayout() {
  const token = localStorage.getItem('fs_token')
  const onboardingComplete = localStorage.getItem('fs_onboarding')
  const location = useLocation()

  // If no token, user shouldn't be here
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // If onboarding is already complete, redirect to dashboard
  if (onboardingComplete === 'true') {
    return <Navigate to="/dashboard" replace />
  }

  // Extract step number from path (e.g., /onboarding/step-2 -> 2)
  const stepMatch = location.pathname.match(/step-(\d)/)
  const currentStep = stepMatch ? parseInt(stepMatch[1], 10) : 1
  const progressPercent = (currentStep / 4) * 100

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col">
      {/* Progress Bar Header */}
      <header className="bg-white border-b border-[#e5e7eb] px-8 py-4 flex flex-col items-center justify-center shrink-0">
        <p className="text-sm font-semibold text-[#0f1117] mb-2">Step {currentStep} of 4</p>
        <div className="w-full max-w-md h-2 bg-[#f3f4f6] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#0a8c60] rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
