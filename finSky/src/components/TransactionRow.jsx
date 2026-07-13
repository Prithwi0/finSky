import { getCategoryByName } from '@/data/mockData'
import { formatCurrency, formatDate } from '@/lib/utils'

const modeBadgeStyles = {
  UPI: 'bg-[#dcfce7] text-[#166534]',
  NEFT: 'bg-[#dbeafe] text-[#1e40af]',
  ATM: 'bg-[#fef9c3] text-[#854d0e]',
  Card: 'bg-[#f3e8ff] text-[#6b21a8]',
  'Auto-debit': 'bg-[#fee2e2] text-[#991b1b]',
}

export default function TransactionRow({ transaction, onClick }) {
  const cat = getCategoryByName(transaction.category)
  const CatIcon = cat?.icon
  const isExpense = transaction.amount < 0

  return (
    <div
      className="flex items-center justify-between py-3 px-4 hover:bg-[#f9fafb] rounded-lg transition-colors cursor-pointer"
      onClick={() => onClick?.(transaction)}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#f3f4f6]">
          {CatIcon && <CatIcon size={18} style={{ color: cat.color }} />}
        </div>
        <div>
          <p className="text-sm font-medium text-[#0f1117]">{transaction.merchant}</p>
          <p className="text-xs text-[#6b7280]">
            {formatDate(transaction.date)} · {transaction.account}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-md ${modeBadgeStyles[transaction.mode] || 'bg-[#f3f4f6] text-[#6b7280]'}`}>
          {transaction.mode}
        </span>
        <span className={`text-sm font-semibold min-w-[80px] text-right ${isExpense ? 'text-[#ef4444]' : 'text-[#0a8c60]'}`}>
          {isExpense ? '−' : '+'} {formatCurrency(transaction.amount)}
        </span>
      </div>
    </div>
  )
}
