import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

export default function OTPVerification() {
  const navigate = useNavigate()
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef([])
  const phone = sessionStorage.getItem('fs_register_phone') || '98XXXXXX10'

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  const handleChange = (index, value) => {
    if (isNaN(value)) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleVerify = () => {
    localStorage.setItem('fs_token', 'mock-jwt-token')
    localStorage.setItem('fs_onboarding', 'false')
    navigate('/onboarding/step-1')
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-[#e5e7eb] shadow-sm relative">

        <button onClick={() => navigate('/register')} className="absolute top-8 left-8 text-[#6b7280] hover:text-[#0f1117] transition-colors">
          <ArrowLeft size={20} />
        </button>

        <div className="flex flex-col items-center text-center mt-6">
          <div className="w-14 h-14 bg-[#e1f5ee] rounded-2xl flex items-center justify-center mb-6">
            <ShieldCheck className="text-[#0a8c60]" size={26} />
          </div>

          <h2 className="text-2xl font-bold text-[#0f1117] mb-2">Verify your number</h2>
          <p className="text-[#6b7280] mb-8 text-sm max-w-[280px]">
            We sent a 6-digit verification code to <span className="font-medium text-[#0f1117]">+91 {phone.replace(/.(?=.{4})/g, 'x')}</span>
          </p>

          <div className="flex gap-3 mb-8 w-full justify-center">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={el => inputRefs.current[idx] = el}
                type="text"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(idx, e.target.value)}
                onKeyDown={e => handleKeyDown(idx, e)}
                className="w-12 h-14 text-center text-2xl font-bold border border-[#d1d5db] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60] bg-[#f9fafb] focus:bg-white transition-colors"
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            disabled={otp.join('').length !== 6}
            className="w-full py-3 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] disabled:opacity-50 disabled:cursor-not-allowed transition-colors mb-6"
          >
            Verify Code
          </button>

          <p className="text-sm text-[#6b7280]">
            Didn't receive code? <button className="text-[#0a8c60] font-medium hover:underline ml-1">Resend in 30s</button>
          </p>
        </div>
      </div>
    </div>
  )
}
