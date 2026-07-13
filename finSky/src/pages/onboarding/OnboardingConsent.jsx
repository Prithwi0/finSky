import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ShieldCheck, CheckCircle2, XCircle } from 'lucide-react'
import { api } from '@/lib/api'

export default function OnboardingConsent() {
  const navigate = useNavigate()
  const location = useLocation()
  const bankName = location.state?.bank || 'HDFC Bank'
  const linkRequestId = location.state?.linkRequestId
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e5e7eb] shadow-sm">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-12 h-12 bg-[#f3f4f6] rounded-xl flex items-center justify-center mb-4">
          <ShieldCheck className="text-[#0f1117]" size={24} />
        </div>
        <h2 className="text-xl font-bold text-[#0f1117] mb-2">Review data access</h2>
        <div className="bg-[#e1f5ee] text-[#0a8c60] px-3 py-1.5 rounded-md text-sm font-medium mb-3">
          {bankName} is asking for your permission
        </div>
        <p className="text-sm text-[#6b7280]">
          FinSight is requesting access to the following information from your <span className="font-semibold text-[#0f1117]">{bankName}</span> account.
        </p>
      </div>

      <div className="border border-[#e5e7eb] rounded-xl overflow-hidden mb-8">
        <div className="p-4 bg-[#f9fafb] border-b border-[#e5e7eb]">
          <p className="text-sm font-semibold text-[#0f1117]">What we'll access</p>
        </div>
        <ul className="p-4 space-y-3">
          {['Account balance', 'Transaction history (last 12 months)', 'Account holder name'].map(item => (
            <li key={item} className="flex items-center gap-3 text-sm text-[#374151]">
              <CheckCircle2 size={16} className="text-[#0a8c60]" />
              {item}
            </li>
          ))}
        </ul>

        <div className="p-4 bg-[#f9fafb] border-y border-[#e5e7eb]">
          <p className="text-sm font-semibold text-[#0f1117]">What we will NOT access</p>
        </div>
        <ul className="p-4 space-y-3">
          {['Your banking password or PIN', 'Ability to move or transfer money', 'Any other accounts you haven\'t selected'].map(item => (
            <li key={item} className="flex items-start gap-3 text-sm text-[#6b7280]">
              <XCircle size={16} className="text-[#ef4444] shrink-0 mt-0.5" />
              {item}
            </li>
          ))}
        </ul>

        <div className="p-4 bg-[#f9fafb] border-t border-[#e5e7eb]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280] mb-1">Access duration</p>
          <p className="text-sm text-[#0f1117]">One time fetch · You can revoke access anytime</p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 text-center">
          {errorMsg}
        </div>
      )}

      <div className="space-y-3">
        <button 
          disabled={loading}
          onClick={async () => {
            setLoading(true)
            setErrorMsg('')
            try {
              await api.giveConsent({
                linkRequestId: linkRequestId,
                consentGiven: true
              })
              localStorage.setItem('fs_onboarding', 'true')
              navigate('/onboarding/step-4', { state: { bank: bankName } })
            } catch (error) {
              setErrorMsg(error.message || 'Failed to process consent. Please try again.')
            } finally {
              setLoading(false)
            }
          }}
          className="w-full py-3.5 bg-[#0a8c60] text-white font-semibold rounded-xl hover:bg-[#08734f] disabled:opacity-50 transition-colors"
        >
          {loading ? 'Connecting...' : 'I consent, connect my bank'}
        </button>
        <button 
          onClick={() => navigate('/onboarding/step-2')}
          className="w-full py-3.5 bg-transparent text-[#ef4444] font-medium rounded-xl hover:bg-[#fee2e2] transition-colors"
        >
          Deny access
        </button>
      </div>
    </div>
  )
}
