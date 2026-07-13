import { useNavigate } from 'react-router-dom'
import { BarChart3, ShieldCheck } from 'lucide-react'

export default function OnboardingWelcome() {
  const navigate = useNavigate()
  const userName = localStorage.getItem('fs_name') || ''
  const firstName = userName ? userName.split(' ')[0] : ''

  return (
    <div className="bg-white p-8 rounded-2xl border border-[#e5e7eb] shadow-sm flex flex-col items-center text-center">
      <div className="w-16 h-16 bg-[#e1f5ee] rounded-2xl flex items-center justify-center mb-6">
        <BarChart3 size={30} className="text-[#0a8c60]" />
      </div>

      <h2 className="text-2xl font-bold text-[#0f1117] mb-3">
        Welcome to FinSight{firstName ? `, ${firstName}` : ''}!
      </h2>
      <p className="text-[#6b7280] mb-8 leading-relaxed">
        Let's connect your bank account so we can start tracking your money automatically. No manual entries required.
      </p>

      <div className="bg-[#e1f5ee] rounded-xl p-4 flex items-start gap-3 w-full text-left mb-8 border border-[#a7f3d0]">
        <ShieldCheck className="text-[#0a8c60] shrink-0 mt-0.5" size={18} />
        <p className="text-sm text-[#374151]">
          FinSight uses the RBI-regulated Account Aggregator framework. We never store your banking credentials and cannot move your money.
        </p>
      </div>

      <button
        onClick={() => navigate('/onboarding/step-2')}
        className="w-full py-3.5 bg-[#0a8c60] text-white font-semibold rounded-xl hover:bg-[#08734f] transition-colors mb-4"
      >
        Connect my bank
      </button>

      <button
        onClick={() => {
          localStorage.setItem('fs_onboarding', 'true')
          navigate('/dashboard')
        }}
        className="text-[#6b7280] text-sm font-medium hover:text-[#0f1117] transition-colors"
      >
        I'll do this later
      </button>
    </div>
  )
}
