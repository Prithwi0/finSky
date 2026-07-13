import { useState, useEffect } from 'react'
import TopBar from '@/components/layout/TopBar'
import BudgetCard from '@/components/BudgetCard'
import { formatCurrency } from '@/lib/utils'
import { Plus, X, RefreshCw, AlertTriangle } from 'lucide-react'
import { api } from '@/lib/api'
import SkeletonCard from '@/components/SkeletonCard'

// Default to current calendar month
function currentMonthYear() {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export default function Budgets() {
  const [selectedMonth, setSelectedMonth] = useState(currentMonthYear)
  const [budgets, setBudgets] = useState([])
  const [summary, setSummary] = useState({ totalBudget: 0, totalSpent: 0, totalRemaining: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [activeBudget, setActiveBudget] = useState(null)
  
  const [deleteConfirm, setDeleteConfirm] = useState(null) // holds budget to delete
  
  const [newBudget, setNewBudget] = useState({ category: '', monthlyLimit: '' })
  const [errorMsg, setErrorMsg] = useState('')

  const fetchBudgets = async (monthYear) => {
    setLoading(true)
    setError(false)
    try {
      const [summaryData, budgetsData] = await Promise.all([
        api.getBudgetSummary(monthYear),
        api.getBudgets(monthYear)
      ])
      setSummary(summaryData)
      setBudgets(budgetsData)
    } catch (err) {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBudgets(selectedMonth)
  }, [selectedMonth])

  const handleOpenCreate = () => {
    setIsEditMode(false)
    setActiveBudget(null)
    setNewBudget({ category: '', monthlyLimit: '' })
    setErrorMsg('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (budget) => {
    setIsEditMode(true)
    setActiveBudget(budget)
    setNewBudget({ category: budget.category, monthlyLimit: budget.monthlyLimit })
    setErrorMsg('')
    setIsModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      if (isEditMode) {
        await api.updateBudget(activeBudget.id, {
          category: newBudget.category,
          monthlyLimit: parseFloat(newBudget.monthlyLimit),
          month: selectedMonth.month,
          year: selectedMonth.year
        })
      } else {
        await api.createBudget({
          category: newBudget.category,
          monthlyLimit: parseFloat(newBudget.monthlyLimit),
          month: selectedMonth.month,
          year: selectedMonth.year
        })
      }
      setIsModalOpen(false)
      fetchBudgets(selectedMonth)
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save budget')
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    try {
      await api.deleteBudget(deleteConfirm.id)
      setDeleteConfirm(null)
      fetchBudgets(selectedMonth)
    } catch (err) {
      // Just log or show error
      console.error("Failed to delete budget", err)
    }
  }

  return (
    <div className="min-h-full">
      <TopBar 
        title="Budgets" 
        subtitle="Manage your spending limits" 
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
      />
      
      <div className="px-8 pb-8 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5 text-center">
            <p className="text-sm font-medium text-[#6b7280]">Total Budget</p>
            <p className="text-2xl font-bold text-[#0f1117] mt-1">{formatCurrency(summary.totalBudget || 0)}</p>
          </div>
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5 text-center">
            <p className="text-sm font-medium text-[#6b7280]">Total Spent</p>
            <p className="text-2xl font-bold text-[#ef4444] mt-1">{formatCurrency(summary.totalSpent || 0)}</p>
          </div>
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5 text-center">
            <p className="text-sm font-medium text-[#6b7280]">Total Remaining</p>
            <p className="text-2xl font-bold text-[#0a8c60] mt-1">{formatCurrency(summary.totalRemaining || 0)}</p>
          </div>
        </div>

        {/* Budget Cards */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} height="h-40" />)}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-48 gap-4">
            <p className="text-[#6b7280] text-center">Unable to load dashboard data. Please check your connection.</p>
            <button onClick={() => fetchBudgets(selectedMonth)} className="flex items-center gap-2 px-5 py-2.5 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] transition-colors">
              <RefreshCw size={16} /> Retry
            </button>
          </div>
        ) : budgets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-[#e5e7eb] border-dashed rounded-xl">
            <div className="w-16 h-16 rounded-full bg-[#e1f5ee] flex items-center justify-center mb-4 text-[#0a8c60]">
              <Plus size={32} />
            </div>
            <h3 className="text-xl font-bold text-[#0f1117] mb-2">No budgets set</h3>
            <p className="text-[#6b7280] mb-6 max-w-sm text-center">Set up budgets to track your spending and make sure you don't overspend this month.</p>
            <button 
              onClick={handleOpenCreate}
              className="px-6 py-2.5 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f] transition-colors"
            >
              + Add New Budget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {budgets.map(budget => (
              <BudgetCard 
                key={budget.category} 
                budget={budget} 
                onEdit={handleOpenEdit}
                onDelete={setDeleteConfirm}
              />
            ))}
            
            <button 
              onClick={handleOpenCreate}
              className="bg-transparent border-2 border-dashed border-[#d1d5db] rounded-xl p-5 flex flex-col items-center justify-center text-[#6b7280] hover:bg-white hover:border-[#0a8c60] hover:text-[#0a8c60] transition-colors min-h-[160px]"
            >
              <Plus size={24} className="mb-2" />
              <span className="font-medium">Add New Budget</span>
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{isEditMode ? 'Edit Budget' : 'Add Budget'}</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={20} className="text-[#6b7280]" /></button>
            </div>
            {errorMsg && <div className="mb-4 text-red-600 text-sm">{errorMsg}</div>}
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Category</label>
                <input required type="text" value={newBudget.category} onChange={e => setNewBudget({...newBudget, category: e.target.value})}
                  disabled={isEditMode}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60] ${isEditMode ? 'bg-gray-100' : ''}`} placeholder="e.g. Shopping" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] mb-1.5">Monthly Limit</label>
                <input required type="number" step="0.01" value={newBudget.monthlyLimit} onChange={e => setNewBudget({...newBudget, monthlyLimit: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-[#0a8c60] focus:ring-1 focus:ring-[#0a8c60]" placeholder="0.00" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#0a8c60] text-white font-semibold rounded-lg hover:bg-[#08734f]">
                {isEditMode ? 'Save Changes' : 'Create Budget'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-[#fee2e2] flex items-center justify-center mx-auto mb-4 text-[#ef4444]">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-xl font-bold text-[#0f1117] mb-2">Delete Budget</h3>
            <p className="text-[#6b7280] mb-6">
              Are you sure you want to delete the budget for <span className="font-semibold text-[#0f1117]">{deleteConfirm.category}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 border border-[#e5e7eb] font-semibold rounded-lg hover:bg-gray-50 text-[#374151]"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-[#ef4444] text-white font-semibold rounded-lg hover:bg-[#dc2626]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
