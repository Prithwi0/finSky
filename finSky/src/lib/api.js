const BASE_URL = "http://localhost:8080/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("fs_token");
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem("fs_token");
      localStorage.removeItem("fs_onboarding");
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  register: (data) => request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  verifyOtp: (data) => request("/auth/verify-otp", { method: "POST", body: JSON.stringify(data) }),
  login: (data) => request("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  resendOtp: (data) => request("/auth/resend-otp", { method: "POST", body: JSON.stringify(data) }),
  getBanks: () => request("/onboarding/banks"),
  linkBank: (data) => request("/onboarding/link-bank", { method: "POST", body: JSON.stringify(data) }),
  giveConsent: (data) => request("/onboarding/consent", { method: "POST", body: JSON.stringify(data) }),
  getDashboardSummary: ({ month, year }) => request(`/dashboard/summary?month=${month}&year=${year}`),
  getTransactions: (params) => request(`/transactions?${new URLSearchParams(params)}`),
  getBudgets: ({ month, year }) => request(`/budgets?month=${month}&year=${year}`),
  getBudgetSummary: ({ month, year }) => request(`/budgets/summary?month=${month}&year=${year}`),
  createBudget: (data) => request("/budgets", { method: "POST", body: JSON.stringify(data) }),
  updateBudget: (id, data) => request(`/budgets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: "DELETE" }),
  getAnalyticsSummary: ({ month, year }) => request(`/analytics/summary?month=${month}&year=${year}`),
  getMonthlyTrend: ({ year }) => request(`/analytics/monthly-trend?year=${year}`),
  getCategoryBreakdown: ({ month, year }) => request(`/analytics/category-breakdown?month=${month}&year=${year}`),
  getPaymentModeSplit: ({ month, year }) => request(`/analytics/payment-mode-breakdown?month=${month}&year=${year}`),
  getTopMerchants: ({ month, year }) => request(`/analytics/top-merchants?month=${month}&year=${year}`),
  getAlerts: () => request("/alerts"),
  exportReport: async (month) => {
    const token = localStorage.getItem("fs_token");
    const res = await fetch(
      `http://localhost:8080/api/export/report?month=${month}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FinSight-Report-${month}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
  sendChatMessage: (data) => request("/chat", { method: "POST", body: JSON.stringify(data) }),
};
