import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BarChart3, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { api } from '@/lib/api'

export default function Register() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', confirm: '', agree: false
  })
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    if (formData.password !== formData.confirm) {
      setErrorMsg('Passwords do not match')
      return
    }
    
    try {
      await api.register({
        fullName: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password
      })
      // Store phone for the OTP page
      sessionStorage.setItem('fs_register_phone', formData.phone)
      navigate('/verify-otp')
    } catch (error) {
      setErrorMsg(error.message || 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex">
      {/* Left side branding (hidden on mobile) */}
      <div className="hidden lg:flex flex-col justify-between w-1/3 bg-[#06301e] p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0a8c60] rounded-[10px] flex items-center justify-center">
            <BarChart3 className="text-white" size={22} />
          </div>
          <span className="text-xl font-bold">FinSight</span>
        </div>
        
        <div>
          <h2 className="text-4xl font-bold mb-8">Take control of your wealth.</h2>
          <ul className="space-y-6">
            {['Link all your bank accounts securely', 'Get AI-driven spending insights', 'Track budgets automatically'].map((text, i) => (
              <li key={i} className="flex items-center gap-4 text-[#8da89c]">
                <CheckCircle2 className="text-[#0a8c60]" size={24} />
                <span className="text-lg">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <p className="text-[#5a7a6a] text-sm">© 2026 FinSight Inc.</p>
      </div>

      {/* Right side form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#e5e7eb] shadow-xl shadow-[rgba(0,0,0,0.02)]">
          
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-8 h-8 bg-[#0a8c60] rounded-lg flex items-center justify-center">
              <BarChart3 className="text-white" size={18} />
            </div>
            <span className="text-lg font-bold text-[#06301e]">Fin<span className="text-[#0a8c60]">Sight</span></span>
          </div>

          <h2 className="text-2xl font-bold text-[#0f1117] mb-2 text-center lg:text-left">Create your account</h2>
          <p className="text-[#6b7280] mb-8 text-center lg:text-left">Enter your details to get started.</p>

          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1.5">Full name</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60] transition-shadow" placeholder="Full Name" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1.5">Email address</label>
              <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" placeholder="name@example.com" />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1.5">Phone number</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-[#e5e7eb] bg-[#f9fafb] text-[#6b7280] text-sm">+91</span>
                <input required type="tel" pattern="[0-9]{10}" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="flex-1 px-4 py-2.5 border border-[#e5e7eb] rounded-r-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" placeholder="9876543210" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Password</label>
                <div className="relative">
                  <input required type={showPassword ? "text" : "password"} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                    className="w-full pl-4 pr-10 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280]">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input required type={showConfirm ? "text" : "password"} value={formData.confirm} onChange={e => setFormData({...formData, confirm: e.target.value})}
                    className="w-full pl-4 pr-10 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280]">
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2">
              <input required type="checkbox" id="terms" checked={formData.agree} onChange={e => setFormData({...formData, agree: e.target.checked})}
                className="mt-1 w-4 h-4 text-[#0a8c60] border-[#e5e7eb] rounded focus:ring-[#0a8c60]" />
              <label htmlFor="terms" className="text-sm text-[#6b7280]">
                I agree to the <a href="#" className="text-[#0a8c60] hover:underline">Terms of Service</a> and <a href="#" className="text-[#0a8c60] hover:underline">Privacy Policy</a>
              </label>
            </div>

            <button type="submit" className="w-full py-3 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] transition-colors mt-2">
              Create account
            </button>
          </form>

          <p className="text-center text-sm text-[#6b7280] mt-8">
            Already have an account? <Link to="/login" className="text-[#0a8c60] font-medium hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
