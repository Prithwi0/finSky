import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'

export default function StatCard({ label, value, delta, deltaType = 'positive', icon: Icon, iconBg }) {
  const deltaConfig = {
    positive: { color: 'text-[#0a8c60]', DeltaIcon: TrendingUp },
    negative: { color: 'text-[#ef4444]', DeltaIcon: TrendingDown },
    warning: { color: 'text-[#f59e0b]', DeltaIcon: AlertTriangle },
  }

  const { color: deltaColor, DeltaIcon } = deltaConfig[deltaType] || deltaConfig.positive

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-[#6b7280]">{label}</p>
        {Icon && (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: iconBg || '#e1f5ee' }}
          >
            <Icon size={20} className="text-[#0a8c60]" />
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-[#0f1117] mt-2">{value}</p>
      {delta && (
        <div className={`flex items-center gap-1 mt-2 text-sm ${deltaColor}`}>
          <DeltaIcon size={14} />
          <span>{delta}</span>
        </div>
      )}
    </div>
  )
}
