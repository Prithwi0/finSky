import { useState, useEffect } from 'react'
import TopBar from '@/components/layout/TopBar'
import TransactionRow from '@/components/TransactionRow'
import { api } from '@/lib/api'
import { Search, Download, Filter, Loader2, RefreshCw } from 'lucide-react'
import SkeletonCard from '@/components/SkeletonCard'

const filters = ['All', 'UPI', 'NEFT', 'ATM', 'Card', 'Auto-debit']

export default function Transactions() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const currentMonth = '2026-06' // Hardcoded for demo purposes

  const handleExport = async () => {
    setExporting(true)
    try {
      await api.exportReport(currentMonth)
    } catch (err) {
      setErrorMsg('Failed to export PDF')
    } finally {
      setExporting(false)
    }
  }

  const fetchTransactions = async () => {
    setLoading(true)
    setError(false)
    try {
      const res = await api.getTransactions({ page: 0, size: 50 })
      const mapped = (res.content || res).map(t => ({
        id: t.id,
        date: t.date,
        merchant: t.merchantName,
        category: t.category,
        mode: t.paymentMode,
        amount: t.type === 'DEBIT' ? -t.amount : t.amount,
        account: 'Bank Account',
        description: t.merchantName
      }))
      setTransactions(mapped)
    } catch (err) {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const filteredTransactions = transactions.filter(txn => {
    const matchesFilter = activeFilter === 'All' || txn.mode === activeFilter
    const matchesSearch = txn.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          txn.category.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <div className="min-h-full">
      <TopBar title="Transactions" subtitle={`${transactions.length} transactions this month`} />
      
      <div className="px-8 pb-8">
        <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden flex flex-col h-[calc(100vh-140px)]">
          {/* Controls */}
          <div className="p-4 border-b border-[#e5e7eb] flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
              {filters.map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                    activeFilter === filter
                      ? 'bg-[#06301e] text-white'
                      : 'bg-[#f3f4f6] text-[#6b7280] hover:bg-[#e5e7eb]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-[#e5e7eb] rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]"
                />
              </div>
              <button className="flex items-center justify-center p-2 border border-[#e5e7eb] rounded-lg text-[#6b7280] hover:bg-[#f9fafb]">
                <Filter size={16} />
              </button>
              <button 
                onClick={handleExport}
                disabled={exporting}
                className="hidden sm:flex items-center gap-2 px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-[#0a8c60] hover:bg-[#08734f] disabled:opacity-50 transition-colors"
              >
                {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                Export PDF Report
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 m-4 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {errorMsg}
            </div>
          )}

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(5)].map((_, i) => <SkeletonCard key={i} height="h-12" />)}
              </div>
            ) : error ? (
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <p className="text-[#6b7280] text-center">Unable to load dashboard data. Please check your connection.</p>
                <button onClick={fetchTransactions} className="flex items-center gap-2 px-5 py-2.5 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] transition-colors">
                  <RefreshCw size={16} /> Retry
                </button>
              </div>
            ) : filteredTransactions.length > 0 ? (
              <div className="divide-y divide-[#e5e7eb]">
                {filteredTransactions.map(txn => (
                  <TransactionRow key={txn.id} transaction={txn} />
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-[#6b7280]">
                <p>No transactions found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
