import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

export default function AIInsightBanner() {
  return (
    <div className="bg-[#e1f5ee] border border-[#a7f3d0] rounded-xl p-5 flex items-start gap-4">
      <div className="mt-0.5">
        <Sparkles size={20} className="text-[#0a8c60]" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-[#0f1117] mb-1">AI Insight</p>
        <p className="text-sm text-[#374151]">
          FinSight AI is currently analyzing your spending patterns. As you make more transactions, personalized insights will appear here.
        </p>
      </div>
      <div className="flex gap-2 shrink-0">
        <Link
          to="/ask"
          className="bg-[#0a8c60] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-[#08734f] transition-colors"
        >
          Ask FinSight
        </Link>
        <Link
          to="/budgets"
          className="bg-white text-[#374151] text-sm font-medium px-4 py-2 rounded-lg border border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors"
        >
          Review budgets
        </Link>
      </div>
    </div>
  )
}
