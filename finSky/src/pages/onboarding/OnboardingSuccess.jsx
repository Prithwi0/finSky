import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Check, Loader2 } from 'lucide-react'

export default function OnboardingSuccess() {
  const navigate = useNavigate()
  const location = useLocation()
  const bankName = location.state?.bank || 'HDFC Bank'
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API fetch delay
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  const handleFinish = () => {
    localStorage.setItem('fs_onboarding', 'true')
    navigate('/dashboard')
  }

  if (isLoading) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-[#e5e7eb] shadow-sm flex flex-col items-center text-center">
        <Loader2 size={48} className="text-[#0a8c60] animate-spin mb-6" />
        <h2 className="text-xl font-semibold text-[#0f1117] mb-2">Connecting to {bankName}...</h2>
        <p className="text-[#6b7280]">Fetching data securely via Account Aggregator.</p>
      </div>
    )
  }

  return (
    <div className="bg-white p-8 rounded-2xl border border-[#e5e7eb] shadow-sm flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
      <div className="w-20 h-20 bg-[#0a8c60] rounded-full flex items-center justify-center mb-6 shadow-lg shadow-[rgba(10,140,96,0.3)]">
        <Check size={40} className="text-white" />
      </div>
      
      <h2 className="text-2xl font-bold text-[#0f1117] mb-3">You're all set!</h2>
      <p className="text-[#6b7280] mb-8 leading-relaxed max-w-sm">
        Your <span className="font-semibold text-[#0f1117]">{bankName}</span> account is connected. We've fetched your recent transactions successfully.
      </p>

      <div className="w-full bg-[#f9fafb] rounded-xl p-4 border border-[#e5e7eb] mb-8">
        <p className="text-sm font-medium text-[#0f1117] mb-2">Data successfully synced:</p>
        <div className="flex justify-between items-center text-sm text-[#6b7280]">
          <span>47 transactions</span>
          <span className="w-1 h-1 bg-[#d1d5db] rounded-full"></span>
          <span>6 months of data</span>
          <span className="w-1 h-1 bg-[#d1d5db] rounded-full"></span>
          <span>3 categories</span>
        </div>
      </div>

      <button 
        onClick={handleFinish}
        className="w-full py-3.5 bg-[#0a8c60] text-white font-semibold rounded-xl hover:bg-[#08734f] transition-colors"
      >
        Go to my dashboard
      </button>
    </div>
  )
}
