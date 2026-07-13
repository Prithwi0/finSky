import { getCategoryByName } from '@/data/mockData'
import { formatCurrency } from '@/lib/utils'
import { Edit2, Trash2 } from 'lucide-react'

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const cat = getCategoryByName(budget.category)
  const CatIcon = cat?.icon
  
  // Use monthlyLimit from API instead of mock allocated
  const limit = budget.monthlyLimit || 0
  const spent = budget.spent || 0
  const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0
  
  const barWidth = Math.min(percent, 100)
  const overspent = spent > limit

  let barColor = overspent ? '#ef4444' : '#0a8c60'

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl p-5 relative group">
      {/* Actions */}
      <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(budget)} className="p-1.5 text-[#6b7280] hover:text-[#0a8c60] hover:bg-[#e1f5ee] rounded-md transition-colors">
          <Edit2 size={16} />
        </button>
        <button onClick={() => onDelete(budget)} className="p-1.5 text-[#6b7280] hover:text-[#ef4444] hover:bg-[#fee2e2] rounded-md transition-colors">
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#f3f4f6]">
            {CatIcon && <CatIcon size={18} style={{ color: cat.color }} />}
          </div>
          <span className="text-sm font-semibold text-[#0f1117]">{budget.category}</span>
        </div>
        {overspent && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#fee2e2] text-[#ef4444]">
            Overspent
          </span>
        )}
      </div>

      <p className="mt-4 text-sm text-[#0f1117] font-medium">
        {formatCurrency(spent)} <span className="text-[#6b7280] font-normal">/ {formatCurrency(limit)} ({percent}%)</span>
      </p>

      <div className="mt-3 h-2 rounded-full bg-[#f3f4f6] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${barWidth}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  )
}
