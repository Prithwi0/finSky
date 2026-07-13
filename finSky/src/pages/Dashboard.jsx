import { useState, useEffect, useCallback } from 'react'
import TopBar from '@/components/layout/TopBar'
import StatCard from '@/components/StatCard'
import AIInsightBanner from '@/components/AIInsightBanner'
import TransactionRow from '@/components/TransactionRow'
import CategoryBar from '@/components/CategoryBar'
import SkeletonCard from '@/components/SkeletonCard'
import { Link } from 'react-router-dom'
import { formatCurrency } from '@/lib/utils'
import { Wallet, PieChart, ShoppingBag, Banknote, RefreshCw } from 'lucide-react'
import { api } from '@/lib/api'
import { categories } from '@/data/mockData'

// Default to current calendar month
function currentMonthYear() {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export default function Dashboard() {
  // BUG 1 FIX: lift month state into Dashboard so it can drive useEffect
  const [selectedMonth, setSelectedMonth] = useState(currentMonthYear)

  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([]
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // BUG 1 + BUG 2 FIX: fetchData receives month/year explicitly so it is
  // always in sync with whatever triggered the re-fetch (state update or retry).
  const fetchData = useCallback(async ({ month, year }) => {
    setLoading(true)
    setError(false)
    try {
      const [summaryRes, txnRes] = await Promise.all([
        // BUG 2 FIX: pass month + year as separate integer query params
        api.getDashboardSummary({ month, year }),
        // Also scope recent transactions to the selected month/year
        api.getTransactions({ page: 0, size: 5, month, year }),
      ])

      setSummary(summaryRes)

      const mapped = (txnRes.content || txnRes).map(t => ({
        id: t.id,
        date: t.date,
        merchant: t.merchantName,
        category: t.category,
        mode: t.paymentMode,
        amount: t.type === 'DEBIT' ? -t.amount : t.amount,
        account: 'Bank Account',
        description: t.merchantName,
      }))
      setTransactions(mapped)
    } catch (err) {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  // BUG 1 FIX: selectedMonth in the dependency array — re-fires on every change
  useEffect(() => {
    fetchData(selectedMonth)
  }, [selectedMonth, fetchData])

  // BUG 3 FIX: Map categoryBreakdown correctly.
  // Backend returns [{ category: "Food", amount: 3400 }, ...]
  // Enrich each entry with its brand color from the local categories list.
  const spendingByCategory = (summary?.categoryBreakdown || []).map(cb => {
    const cat = categories.find(c => c.name === cb.category)
    return {
      name: cb.category,
      amount: cb.amount,
      color: cat?.color || '#0a8c60',
    }
  })

  const recentTransactions = transactions.slice(0, 5)

  // ── Shared TopBar props ────────────────────────────────────────────────────
  const topBarProps = {
    title: 'Dashboard',
    subtitle: 'Overview of your finances this month',
    selectedMonth,
    onMonthChange: setSelectedMonth,
  }

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-full">
        <TopBar {...topBarProps} />
        <div className="px-8 pb-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} height="h-28" />)}
          </div>
          <SkeletonCard height="h-20" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonCard height="h-64" />
            <SkeletonCard height="h-64" />
          </div>
        </div>
      </div>
    )
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-full">
        <TopBar {...topBarProps} />
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <p className="text-[#6b7280] text-center">
            Unable to load dashboard data. Please check your connection.
          </p>
          <button
            onClick={() => fetchData(selectedMonth)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] transition-colors"
          >
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    )
  }

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-full">
      <TopBar {...topBarProps} />

      <div className="px-8 pb-8 space-y-6">
        {/* Row 1: Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Spent"
            value={formatCurrency(summary?.totalSpent || 0)}
            delta="This month"
            deltaType="positive"
            icon={Wallet}
          />
          <StatCard
            label="Budget Remaining"
            value={formatCurrency(summary?.budgetRemaining || 0)}
            delta={summary?.budgetRemaining < 5000 ? 'Running low' : 'On track'}
            deltaType={summary?.budgetRemaining < 5000 ? 'warning' : 'positive'}
            icon={PieChart}
            iconBg="#fef3c7"
          />
          <StatCard
            label="Largest Expense"
            value={formatCurrency(summary?.largestExpense || 0)}
            delta="Single transaction"
            deltaType="negative"
            icon={ShoppingBag}
            iconBg="#fee2e2"
          />
          <StatCard
            label="ATM Cash"
            value={formatCurrency(summary?.atmWithdrawn || 0)}
            delta="Cash withdrawals"
            deltaType="negative"
            icon={Banknote}
            iconBg="#f3f4f6"
          />
        </div>

        {/* Row 2: AI Insight */}
        <AIInsightBanner />

        {/* Row 3: Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Recent Transactions */}
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0f1117]">Recent Transactions</h2>
              <Link to="/transactions" className="text-sm font-medium text-[#0a8c60] hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-[#e5e7eb] -mx-4">
              {recentTransactions.length > 0 ? (
                recentTransactions.map(txn => (
                  <TransactionRow key={txn.id} transaction={txn} />
                ))
              ) : (
                <p className="px-4 py-6 text-sm text-[#6b7280] text-center">
                  No transactions for this month.
                </p>
              )}
            </div>
          </div>

          {/* Right: Spending by Category */}
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0f1117]">Spending by Category</h2>
              <Link to="/analytics" className="text-sm font-medium text-[#0a8c60] hover:underline">
                Details
              </Link>
            </div>
            {/* BUG 3 FIX: spendingByCategory is derived from summary.categoryBreakdown above */}
            {spendingByCategory.length > 0 ? (
              <CategoryBar categories={spendingByCategory} />
            ) : (
              <p className="py-6 text-sm text-[#6b7280] text-center">
                No category data for this month.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
