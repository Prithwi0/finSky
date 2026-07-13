import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Building2, Check, Lock } from 'lucide-react'
import { api } from '@/lib/api'

export default function OnboardingSelectBank() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [banks, setBanks] = useState([])
  const [selectedBank, setSelectedBank] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const response = await api.getBanks()
        setBanks(response)
      } catch (err) {
        setErrorMsg('Failed to load banks')
      }
    }
    fetchBanks()
  }, [])

  const filteredBanks = banks.filter(b => b.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e5e7eb] shadow-sm w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-[#0f1117] mb-6 text-center">Select your bank</h2>
      
      {errorMsg && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 text-center">
          {errorMsg}
        </div>
      )}

      <div className="relative mb-6">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
        <input 
          type="text" 
          placeholder="Search your bank..." 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-[#e5e7eb] bg-[#f9fafb] rounded-xl focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60] transition-shadow"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {filteredBanks.map(bank => (
          <button
            key={bank.code || bank.name}
            onClick={() => setSelectedBank(bank.name)}
            className={`flex flex-col items-center justify-center p-4 border rounded-xl transition-all relative ${
              selectedBank === bank.name 
                ? 'border-[#0a8c60] bg-[#e1f5ee] shadow-sm' 
                : 'border-[#e5e7eb] bg-white hover:border-[#9ca3af]'
            }`}
          >
            {selectedBank === bank.name && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-[#0a8c60] rounded-full flex items-center justify-center">
                <Check size={12} className="text-white" />
              </div>
            )}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${selectedBank === bank.name ? 'bg-white' : 'bg-[#f3f4f6]'}`}>
              <Building2 size={20} className={selectedBank === bank.name ? 'text-[#0a8c60]' : 'text-[#6b7280]'} />
            </div>
            <span className="text-xs font-medium text-center text-[#374151] leading-tight">{bank.name}</span>
          </button>
        ))}
      </div>

      <button 
        disabled={!selectedBank}
        onClick={() => setIsModalOpen(true)}
        className="w-full py-3.5 bg-[#0a8c60] text-white font-semibold rounded-xl hover:bg-[#08734f] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Continue
      </button>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-[#f9fafb] p-6 border-b border-[#e5e7eb] text-center">
              <div className="w-12 h-12 bg-white border border-[#e5e7eb] rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
                <Building2 size={24} className="text-[#0a8c60]" />
              </div>
              <h3 className="text-xl font-bold text-[#0f1117]">{selectedBank} — Secure Login</h3>
            </div>
            
            {/* Modal Body */}
            <div className="p-6">
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-[#374151] mb-1.5">Customer ID</label>
                  <input type="text" className="w-full px-4 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" placeholder="Enter ID" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#374151] mb-1.5">IPIN / Net Banking Password</label>
                  <input type="password" className="w-full px-4 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" placeholder="Enter Password" />
                </div>
              </div>
              
              <div className="flex items-start gap-2 mb-6 text-sm text-[#6b7280]">
                <Lock size={16} className="shrink-0 mt-0.5 text-[#0a8c60]" />
                <p>
                  You are logging in directly on {selectedBank}'s secure page. FinSight cannot see these credentials.<br/>
                  <span className="text-xs text-[#0a8c60] font-medium block mt-1">256-bit encrypted connection</span>
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={async () => {
                    try {
                      const response = await api.linkBank({ bankName: selectedBank })
                      const linkRequestId = response.linkRequestId
                      navigate('/onboarding/step-3', { state: { bank: selectedBank, linkRequestId } })
                    } catch (error) {
                      setErrorMsg(error.message || 'Failed to link bank. Please try again.')
                      setIsModalOpen(false)
                    }
                  }}
                  className="w-full py-3 bg-[#0a8c60] text-white font-semibold rounded-xl hover:bg-[#08734f] transition-colors"
                >
                  Login to {selectedBank}
                </button>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-3 bg-white text-[#374151] font-medium border border-[#e5e7eb] rounded-xl hover:bg-[#f9fafb] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
