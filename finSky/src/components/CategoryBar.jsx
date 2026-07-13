import { formatCurrency } from '@/lib/utils'

export default function CategoryBar({ categories, maxAmount }) {
  const max = maxAmount || Math.max(...categories.map(c => c.amount))

  return (
    <div className="space-y-1">
      {categories.map((cat) => (
        <div key={cat.name} className="flex items-center gap-3 py-2">
          <span className="text-sm text-[#6b7280] w-24 text-right shrink-0">
            {cat.name}
          </span>
          <div className="flex-1 h-8 bg-[#f3f4f6] rounded-lg overflow-hidden">
            <div
              className="h-full rounded-lg transition-all duration-500"
              style={{
                width: `${(cat.amount / max) * 100}%`,
                backgroundColor: cat.color || '#0a8c60',
              }}
            />
          </div>
          <span className="text-sm font-medium text-[#0f1117] w-20 text-right shrink-0">
            {formatCurrency(cat.amount)}
          </span>
        </div>
      ))}
    </div>
  )
}
