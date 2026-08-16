// REST API Client for Apex Financial Wealth — FastAPI + MongoDB Atlas Backend

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    // FastAPI raises HTTP exceptions with { detail: "..." }
    if (!response.ok) {
      return {
        success: false,
        error: data.detail || data.error || `Server error (${response.status})`
      };
    }
    return data;
  } catch (error) {
    console.warn(`API request to ${endpoint} failed:`, error);
    return { success: false, error: 'Network error — backend may be offline' };
  }
}

export const api = {
  // Health
  checkHealth: () => request('/health'),

  // Auth
  register: (payload) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  login: (payload) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  // Single user (refresh balance/vip state)
  getUser: (userId) => request(`/users/${userId}`),

  // VIP Packages
  getVips: () => request('/vips'),

  // Deposits
  getDeposits: (userId) => request(userId ? `/deposits?user_id=${userId}` : '/deposits'),
  submitDeposit: (payload) => request('/deposits', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  approveDeposit: (id, adminId) => request(`/deposits/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify({ admin_id: adminId })
  }),
  rejectDeposit: (id, reason, adminId) => request(`/deposits/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason, admin_id: adminId })
  }),

  // Withdrawals
  getWithdrawals: (userId) => request(userId ? `/withdrawals?user_id=${userId}` : '/withdrawals'),
  submitWithdrawal: (payload) => request('/withdrawals', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  approveWithdrawal: (id, adminId) => request(`/withdrawals/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify({ admin_id: adminId })
  }),
  rejectWithdrawal: (id, reason, adminId) => request(`/withdrawals/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason, admin_id: adminId })
  }),

  // Transactions
  getTransactions: (userId) => request(userId ? `/transactions?user_id=${userId}` : '/transactions'),

  // Referrals
  getReferrals: (userId) => request(`/referrals?user_id=${userId}`),

  // Daily Check-in
  claimCheckIn: (userId) => request('/rewards/checkin', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId })
  }),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (settings, adminId) => request('/settings', {
    method: 'POST',
    body: JSON.stringify({ settings, admin_id: adminId })
  }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminAuditLogs: () => request('/admin/audit-logs'),
  getAdminUsers: () => request('/admin/users'),
  adjustUserBalance: (userId, amount, reason, adminId) => request('/admin/users/adjust-balance', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, amount, reason, admin_id: adminId })
  }),

  // Upload
  uploadAsset: (imageData) => request('/upload', {
    method: 'POST',
    body: JSON.stringify({ image_data: imageData })
  })
};
