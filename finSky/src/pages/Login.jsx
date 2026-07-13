import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BarChart3, Eye, EyeOff } from 'lucide-react'
import { api } from '@/lib/api'

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [credentials, setCredentials] = useState({ email: '', password: '' })

  const [errorMsg, setErrorMsg] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      // The backend expects { email, password }
      const response = await api.login(credentials)
      
      localStorage.setItem('fs_token', response.token)
      localStorage.setItem('fs_onboarding', response.onboardingComplete)
      localStorage.setItem('fs_name', response.fullName)
      
      if (response.onboardingComplete) {
        navigate('/dashboard')
      } else {
        navigate('/onboarding/step-1')
      }
    } catch (error) {
      setErrorMsg(error.message || 'Invalid credentials or server error')
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-row-reverse">
      {/* Right side branding (hidden on mobile) */}
      <div className="hidden lg:flex flex-col justify-between w-1/3 bg-[#06301e] p-12 text-white">
        <div className="flex justify-end items-center gap-3">
          <span className="text-xl font-bold">FinSight</span>
          <div className="w-10 h-10 bg-[#0a8c60] rounded-[10px] flex items-center justify-center">
            <BarChart3 className="text-white" size={22} />
          </div>
        </div>
        
        <div className="text-right">
          <h2 className="text-4xl font-bold mb-6">Welcome back.</h2>
          <p className="text-lg text-[#8da89c]">Log in to view your latest financial insights and track your spending goals.</p>
        </div>
        
        <p className="text-[#5a7a6a] text-sm text-right">© 2026 FinSight Inc.</p>
      </div>

      {/* Left side form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-[#e5e7eb] shadow-xl shadow-[rgba(0,0,0,0.02)]">
          
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-8 h-8 bg-[#0a8c60] rounded-lg flex items-center justify-center">
              <BarChart3 className="text-white" size={18} />
            </div>
            <span className="text-lg font-bold text-[#06301e]">Fin<span className="text-[#0a8c60]">Sight</span></span>
          </div>

          <h2 className="text-2xl font-bold text-[#0f1117] mb-2 text-center lg:text-left">Log in to your account</h2>
          <p className="text-[#6b7280] mb-8 text-center lg:text-left">Welcome back! Please enter your details.</p>

          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1.5">Email address</label>
              <input required type="text" value={credentials.email} onChange={e => setCredentials({...credentials, email: e.target.value})}
                className="w-full px-4 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" placeholder="name@example.com" />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-[#374151]">Password</label>
                <a href="#" className="text-sm font-medium text-[#0a8c60] hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <input required type={showPassword ? "text" : "password"} value={credentials.password} onChange={e => setCredentials({...credentials, password: e.target.value})}
                  className="w-full pl-4 pr-10 py-2.5 border border-[#e5e7eb] rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="w-full py-3 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] transition-colors mt-4">
              Login
            </button>
          </form>

          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-[#e5e7eb]"></div>
            <span className="px-4 text-sm text-[#6b7280]">or</span>
            <div className="flex-1 border-t border-[#e5e7eb]"></div>
          </div>

          <button className="w-full py-3 bg-white border border-[#e5e7eb] text-[#374151] font-semibold rounded-lg hover:bg-[#f9fafb] transition-colors flex items-center justify-center gap-3">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-[#6b7280] mt-8">
            Don't have an account? <Link to="/register" className="text-[#0a8c60] font-medium hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
