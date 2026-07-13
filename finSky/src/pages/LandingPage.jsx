import { Link } from 'react-router-dom'
import { BarChart3, Building2, Sparkles, ShieldCheck } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col font-sans">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 bg-white border-b border-[#e5e7eb]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0a8c60] rounded-[10px] flex items-center justify-center">
            <BarChart3 className="text-white" size={22} />
          </div>
          <span className="text-xl font-bold">
            <span className="text-[#06301e]">Fin</span>
            <span className="text-[#0a8c60]">Sight</span>
          </span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-5 py-2.5 text-sm font-medium text-[#0f1117] hover:bg-[#f3f4f6] rounded-lg transition-colors">
            Login
          </Link>
          <Link to="/register" className="px-5 py-2.5 text-sm font-medium text-white bg-[#0a8c60] hover:bg-[#08734f] rounded-lg transition-colors">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <span className="px-4 py-1.5 bg-[#e1f5ee] text-[#0a8c60] text-xs font-semibold uppercase tracking-wider rounded-full mb-6">
          Powered by Account Aggregator
        </span>
        <h1 className="text-5xl md:text-6xl font-bold text-[#0f1117] tracking-tight mb-6 max-w-3xl">
          See every rupee.<br />Clearly.
        </h1>
        <p className="text-lg text-[#6b7280] mb-10 max-w-2xl">
          FinSight connects all your bank accounts and shows exactly where your money goes — automatically.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Link to="/register" className="px-8 py-4 text-base font-semibold text-white bg-[#0a8c60] hover:bg-[#08734f] rounded-xl transition-colors shadow-lg shadow-[rgba(10,140,96,0.2)]">
            Get Started Free
          </Link>
          <button 
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-8 py-4 text-base font-semibold text-[#0f1117] bg-white border border-[#e5e7eb] hover:bg-[#f9fafb] rounded-xl transition-colors"
          >
            See how it works
          </button>
        </div>
        <p className="text-sm text-[#6b7280]">
          No credit card needed · Works with 50+ Indian banks
        </p>
      </main>

      {/* Features */}
      <section className="bg-white py-20 px-8 border-t border-[#e5e7eb]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-[#f4f6f8] border border-[#e5e7eb]">
            <div className="w-12 h-12 bg-[#e1f5ee] rounded-xl flex items-center justify-center mb-4">
              <Building2 className="text-[#0a8c60]" size={24} />
            </div>
            <h3 className="text-xl font-bold text-[#0f1117] mb-2">Auto-sync transactions</h3>
            <p className="text-[#6b7280] leading-relaxed">
              UPI, NEFT, ATM, auto-debits — all in one place. No manual entry ever again.
            </p>
          </div>
          
          <div className="p-6 rounded-2xl bg-[#f4f6f8] border border-[#e5e7eb]">
            <div className="w-12 h-12 bg-white border border-[#e5e7eb] rounded-xl flex items-center justify-center mb-4">
              <Sparkles className="text-[#0a8c60]" size={24} />
            </div>
            <h3 className="text-xl font-bold text-[#0f1117] mb-2">AI-powered insights</h3>
            <p className="text-[#6b7280] leading-relaxed">
              Plain English answers to your money questions. "How much did I spend on food?"
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#f4f6f8] border border-[#e5e7eb]">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 border border-[#e5e7eb]">
              <ShieldCheck className="text-[#0f1117]" size={24} />
            </div>
            <h3 className="text-xl font-bold text-[#0f1117] mb-2">RBI regulated</h3>
            <p className="text-[#6b7280] leading-relaxed">
              Built on the Account Aggregator framework — your data, your consent. Bank-grade security.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-[#f4f6f8] py-20 px-8 border-t border-[#e5e7eb]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-[#0f1117] text-center mb-16">How FinSight Works</h2>
          <div className="flex flex-col md:flex-row justify-between relative">
            {/* Connecting Line (desktop only) */}
            <div className="hidden md:block absolute top-8 left-12 right-12 h-[2px] bg-transparent border-t-2 border-dashed border-[#d1d5db] -z-0"></div>
            
            {[
              { title: "Create your account", sub: "Sign up with phone + OTP" },
              { title: "Connect your bank", sub: "AA consent, no password needed" },
              { title: "See your money", sub: "All transactions in one place" },
              { title: "Ask AI", sub: "Plain English money insights" }
            ].map((step, idx) => (
              <div key={idx} className="flex flex-col items-center text-center relative z-10 flex-1 px-4 mb-10 md:mb-0">
                {/* Connecting Line (mobile only) */}
                {idx !== 3 && <div className="md:hidden absolute top-16 bottom-[-40px] left-1/2 w-[2px] bg-transparent border-l-2 border-dashed border-[#d1d5db] -z-0"></div>}
                
                <div className="w-16 h-16 bg-white border-4 border-[#0a8c60] rounded-full flex items-center justify-center text-2xl font-bold text-[#0a8c60] mb-6 shadow-sm">
                  {idx + 1}
                </div>
                <h3 className="text-lg font-bold text-[#0f1117] mb-2">{step.title}</h3>
                <p className="text-sm text-[#6b7280]">{step.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#06301e] py-8 text-center border-t border-[rgba(255,255,255,0.1)]">
        <p className="text-[#8da89c] text-sm">
          © 2026 FinSight · Built on Setu AA Framework
        </p>
      </footer>
    </div>
  )
}
