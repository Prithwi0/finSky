import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, PieChart, TrendingUp, Sparkles,
  Building2, CreditCard, Plus, BarChart3, LogOut, UserCircle
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: PieChart },
  { to: '/analytics', label: 'Analytics', icon: TrendingUp },
  { to: '/ask', label: 'Ask FinSight', icon: Sparkles },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const userName = localStorage.getItem('fs_name') || 'User'

  const accounts = [
    { id: 1, name: 'HDFC Bank', last4: '8401', type: 'bank' }
  ]

  const handleLogout = () => {
    localStorage.removeItem('fs_token')
    localStorage.removeItem('fs_onboarding')
    navigate('/login')
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[220px] min-w-[220px] bg-[#06301e] h-screen sticky top-0">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 pt-6 pb-2">
          <div className="w-10 h-10 bg-[#0a8c60] rounded-[10px] flex items-center justify-center">
            <BarChart3 className="text-white" size={22} />
          </div>
          <span className="text-xl font-bold">
            <span className="text-white">Fin</span>
            <span className="text-[#0a8c60]">Sight</span>
          </span>
        </div>

        {/* Nav Links */}
        <nav className="mt-8 px-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[rgba(10,140,96,0.15)] text-white'
                    : 'text-[#8da89c] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Accounts */}
        <div className="mt-8 px-3">
          <p className="text-xs tracking-wider text-[#5a7a6a] uppercase px-4 mb-2">
            Accounts
          </p>
          {accounts.map((acc) => {
            const Icon = acc.type === 'bank' ? Building2 : CreditCard
            return (
              <div key={acc.id} className="flex items-center gap-3 px-4 py-2 text-sm text-[#8da89c]">
                <span className="w-2 h-2 rounded-full bg-[#0a8c60]" />
                <Icon size={16} />
                <span>{acc.name} •• {acc.last4}</span>
              </div>
            )
          })}
          <button className="flex items-center gap-2 px-4 py-2 text-sm text-[#0a8c60] hover:text-white transition-colors">
            <Plus size={14} />
            Add account
          </button>
        </div>

        {/* User */}
        <div className="mt-auto border-t border-[rgba(255,255,255,0.1)] p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserCircle size={32} className="text-[#5a7a6a]" />
            <div>
              <p className="text-sm text-white font-medium">{userName}</p>
              <p className="text-xs text-[#5a7a6a]">FinSight User</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-[#8da89c] hover:text-white hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#06301e] flex items-center justify-around z-50 border-t border-[rgba(255,255,255,0.1)]">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 text-xs ${
                isActive ? 'text-[#0a8c60]' : 'text-[#8da89c]'
              }`
            }
          >
            <item.icon size={20} />
            <span className="text-[10px]">{item.label.split(' ')[0]}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}
