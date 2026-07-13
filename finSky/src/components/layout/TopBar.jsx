import { Bell, ChevronDown, Calendar } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { api } from '@/lib/api'

// Generates the last N months as { label, value } pairs, newest first
function buildMonthOptions(count = 12) {
  const options = []
  const now = new Date()
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = d.getFullYear()
    const month = d.getMonth() + 1 // 1-indexed
    const label = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    options.push({ label, month, year })
  }
  return options
}

const MONTH_OPTIONS = buildMonthOptions(12)

export default function TopBar({ title, subtitle, selectedMonth, onMonthChange }) {
  const [alerts, setAlerts] = useState([])
  const [showAlerts, setShowAlerts] = useState(false)
  const [showMonthPicker, setShowMonthPicker] = useState(false)
  const alertRef = useRef(null)
  const monthRef = useRef(null)

  useEffect(() => {
    api.getAlerts()
       .then(data => setAlerts(data || []))
       .catch(err => console.error(err))
  }, [])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (alertRef.current && !alertRef.current.contains(e.target)) setShowAlerts(false)
      if (monthRef.current && !monthRef.current.contains(e.target)) setShowMonthPicker(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const badgeCount = alerts.filter(a => a.type === 'WARNING' || a.type === 'DANGER').length

  const getAlertStyles = (type) => {
    switch (type) {
      case 'DANGER':  return 'bg-red-50 border-red-200 text-red-800'
      case 'WARNING': return 'bg-amber-50 border-amber-200 text-amber-800'
      case 'INFO':    return 'bg-[#e1f5ee] border-[#a7f3d0] text-[#0a8c60]'
      default:        return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getProgressColor = (type) => {
    switch (type) {
      case 'DANGER':  return 'bg-red-500'
      case 'WARNING': return 'bg-amber-500'
      case 'INFO':    return 'bg-[#0a8c60]'
      default:        return 'bg-gray-500'
    }
  }

  // Derive the label to show on the button from the selectedMonth prop
  const activeOption = selectedMonth
    ? MONTH_OPTIONS.find(o => o.month === selectedMonth.month && o.year === selectedMonth.year)
    : MONTH_OPTIONS[0]

  const handleMonthSelect = (option) => {
    onMonthChange?.({ month: option.month, year: option.year })
    setShowMonthPicker(false)
  }

  return (
    <header className="flex items-center justify-between px-8 py-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0f1117]">{title}</h1>
        {subtitle && (
          <p className="text-sm text-[#6b7280] mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* ── Month picker ── */}
        {onMonthChange && (
          <div className="relative" ref={monthRef}>
            <button
              onClick={() => setShowMonthPicker(v => !v)}
              className="flex items-center gap-2 bg-white border border-[#e5e7eb] rounded-lg px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors"
            >
              <Calendar size={15} className="text-[#6b7280]" />
              {activeOption?.label ?? 'Select month'}
              <ChevronDown
                size={15}
                className={`text-[#6b7280] transition-transform ${showMonthPicker ? 'rotate-180' : ''}`}
              />
            </button>

            {showMonthPicker && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-[#e5e7eb] z-50 overflow-hidden py-1">
                {MONTH_OPTIONS.map((opt) => {
                  const isActive = activeOption?.month === opt.month && activeOption?.year === opt.year
                  return (
                    <button
                      key={`${opt.year}-${opt.month}`}
                      onClick={() => handleMonthSelect(opt)}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                        isActive
                          ? 'bg-[#e1f5ee] text-[#0a8c60] font-semibold'
                          : 'text-[#374151] hover:bg-[#f9fafb]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ── When no onMonthChange prop (e.g. non-dashboard pages), show static label ── */}
        {!onMonthChange && (
          <button className="flex items-center gap-2 bg-white border border-[#e5e7eb] rounded-lg px-4 py-2 text-sm font-medium text-[#374151] cursor-default">
            <Calendar size={15} className="text-[#6b7280]" />
            {activeOption?.label ?? 'June 2026'}
          </button>
        )}

        {/* ── Notification bell ── */}
        <div className="relative" ref={alertRef}>
          <button
            onClick={() => setShowAlerts(v => !v)}
            className="relative p-2 rounded-lg hover:bg-white transition-colors"
          >
            <Bell size={20} className="text-[#6b7280]" />
            {badgeCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#ef4444] rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                {badgeCount}
              </span>
            )}
          </button>

          {showAlerts && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-[#e5e7eb] z-50 overflow-hidden">
              <div className="p-4 border-b border-[#e5e7eb] bg-[#f9fafb]">
                <h3 className="font-semibold text-[#0f1117]">Notifications</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-sm text-[#6b7280]">No new alerts</div>
                ) : (
                  alerts.map((alert, idx) => {
                    const percent = Math.min(100, alert.percentage || 0)
                    return (
                      <div key={idx} className={`p-4 border-b border-[#e5e7eb] last:border-0 ${getAlertStyles(alert.type)}`}>
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-semibold text-sm">{alert.category}</span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/50 tracking-wide">
                            {alert.type}
                          </span>
                        </div>
                        <p className="text-sm mb-3 opacity-90">{alert.message}</p>
                        <div className="w-full bg-black/10 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full ${getProgressColor(alert.type)}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="text-xs mt-1.5 text-right opacity-80 font-medium tracking-tight">
                          {percent}% spent
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
