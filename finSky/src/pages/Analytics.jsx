import { useState, useEffect } from 'react'
import TopBar from '@/components/layout/TopBar'
import { categories } from '@/data/mockData'
import { formatCurrency } from '@/lib/utils'
import { api } from '@/lib/api'
import SkeletonCard from '@/components/SkeletonCard'
import { RefreshCw } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts'

// Default to current calendar month
function currentMonthYear() {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export default function Analytics() {
  const [selectedMonth, setSelectedMonth] = useState(currentMonthYear)
  const [data, setData] = useState({
    summary: null,
    monthlyTrend: [],
    spendingByCategory: [],
    paymentModeSplit: [],
    topMerchants: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const fetchData = async ({ month, year }) => {
    setLoading(true)
    setError(false)
    try {
      const [summary, trend, catBreakdown, paymentSplit, merchants] = await Promise.all([
        api.getAnalyticsSummary({ month, year }),
        api.getMonthlyTrend({ year }),
        api.getCategoryBreakdown({ month, year }),
        api.getPaymentModeSplit({ month, year }),
        api.getTopMerchants({ month, year })
      ])
      setData({
        summary,
        monthlyTrend: trend.map(t => ({ month: t.month, spent: t.amount || t.totalSpent })),
        spendingByCategory: catBreakdown.map(c => ({ name: c.category, amount: c.amount })),
        paymentModeSplit: paymentSplit.map(p => ({ 
          mode: p.mode || p.paymentMode, 
          amount: p.amount,
          color: '#0a8c60'
        })),
        topMerchants: merchants.map(m => ({
          name: m.merchantName,
          total: m.totalSpent,
          avg: m.averageAmount
        }))
      })
    } catch (err) {
      setData({
        summary: null,
        monthlyTrend: [],
        spendingByCategory: [],
        paymentModeSplit: [],
        topMerchants: []
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData(selectedMonth)
  }, [selectedMonth])

  const topBarProps = {
    title: "Analytics",
    subtitle: "Deep dive into your spending habits",
    selectedMonth,
    onMonthChange: setSelectedMonth,
  }

  const pieData = data.spendingByCategory.map(item => {
    const cat = categories.find(c => c.name === item.name)
    return { ...item, color: cat?.color || '#0a8c60' }
  })

  if (loading) {
    return (
      <div className="min-h-full">
        <TopBar {...topBarProps} />
        <div className="px-8 pb-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SkeletonCard height="h-80" className="lg:col-span-2" />
            <SkeletonCard height="h-80" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonCard height="h-72" />
            <SkeletonCard height="h-72" />
          </div>
        </div>
      </div>
    )
  }



  return (
    <div className="min-h-full">
      <TopBar {...topBarProps} />
      
      <div className="px-8 pb-8 space-y-6">
        {/* Summary Row */}
        {data.summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
              <p className="text-sm font-medium text-[#6b7280]">Total Spent</p>
              <p className="text-2xl font-bold text-[#ef4444] mt-1">{formatCurrency(data.summary.totalSpent || 0)}</p>
            </div>
            <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
              <p className="text-sm font-medium text-[#6b7280]">Total Income</p>
              <p className="text-2xl font-bold text-[#0a8c60] mt-1">{formatCurrency(data.summary.totalIncome || 0)}</p>
            </div>
            <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
              <p className="text-sm font-medium text-[#6b7280]">Net Savings</p>
              <p className="text-2xl font-bold text-[#0f1117] mt-1">{formatCurrency(data.summary.netSavings || 0)}</p>
            </div>
            <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
              <p className="text-sm font-medium text-[#6b7280]">Transactions</p>
              <p className="text-2xl font-bold text-[#0f1117] mt-1">{data.summary.transactionCount || 0}</p>
            </div>
          </div>
        )}

        {/* Row 1: Trend & Donut */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5 lg:col-span-2">
            <h2 className="text-lg font-semibold text-[#0f1117] mb-6">6-Month Trend</h2>
            <div className="h-[300px] flex items-center justify-center">
              {data.monthlyTrend && data.monthlyTrend.some(t => t.spent > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#6b7280', fontSize: 12 }} 
                      dy={10} 
                      tickFormatter={(value) => {
                        const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                        return typeof value === 'number' ? m[value - 1] : value
                      }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      tickFormatter={(value) => `₹${value/1000}k`}
                      dx={-10}
                    />
                    <RechartsTooltip 
                      formatter={(value) => [formatCurrency(value), 'Spent']}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="spent" stroke="#0a8c60" strokeWidth={3} dot={{ r: 4, fill: '#0a8c60', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-[#6b7280]">No data for this year</p>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
            <h2 className="text-lg font-semibold text-[#0f1117] mb-6">Spending by Category</h2>
            <div className="h-[250px] relative flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="amount"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-[#6b7280]">No data for this month</p>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Payment Modes & Merchants */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
            <h2 className="text-lg font-semibold text-[#0f1117] mb-6">Payment Modes</h2>
            <div className="h-[250px] flex items-center justify-center">
              {data.paymentModeSplit.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.paymentModeSplit} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="mode" type="category" axisLine={false} tickLine={false} tick={{ fill: '#0f1117', fontSize: 14, fontWeight: 500 }} width={80} />
                    <RechartsTooltip 
                      cursor={{ fill: 'transparent' }}
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                    />
                    <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={24}>
                      {data.paymentModeSplit.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-[#6b7280]">No data for this month</p>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#e5e7eb] rounded-xl p-5">
            <h2 className="text-lg font-semibold text-[#0f1117] mb-6">Top Merchants</h2>
            <div className="overflow-x-auto">
              {data.topMerchants.length > 0 ? (
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#6b7280] uppercase bg-[#f9fafb] border-y border-[#e5e7eb]">
                    <tr>
                      <th className="px-4 py-3 font-medium rounded-tl-lg">Merchant</th>
                      <th className="px-4 py-3 font-medium">Total Spent</th>
                      <th className="px-4 py-3 font-medium rounded-tr-lg text-right">Avg / Visit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e7eb]">
                    {data.topMerchants.map((merchant, i) => (
                      <tr key={i} className="hover:bg-[#f9fafb]">
                        <td className="px-4 py-3 font-medium text-[#0f1117]">{merchant.name}</td>
                        <td className="px-4 py-3 text-[#0a8c60] font-semibold">{formatCurrency(merchant.total)}</td>
                        <td className="px-4 py-3 text-right text-[#6b7280]">{formatCurrency(merchant.avg)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="h-[200px] flex items-center justify-center">
                  <p className="text-[#6b7280]">No data for this month</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
