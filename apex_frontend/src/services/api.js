// REST API Client for Apex Financial Wealth Python Backend

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.warn(`API request to ${endpoint} failed:`, error);
    return { success: false, error: 'Network error or backend is starting up' };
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

  // VIP Packages
  getVips: () => request('/vips'),

  // Deposits
  submitDeposit: (payload) => request('/deposits', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  getDeposits: (userId) => request(userId ? `/deposits?user_id=${userId}` : '/deposits'),
  approveDeposit: (id, adminId) => request(`/deposits/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify({ admin_id: adminId })
  }),
  rejectDeposit: (id, reason, adminId) => request(`/deposits/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason, admin_id: adminId })
  }),

  // Withdrawals
  submitWithdrawal: (payload) => request('/withdrawals', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  getWithdrawals: (userId) => request(userId ? `/withdrawals?user_id=${userId}` : '/withdrawals'),
  approveWithdrawal: (id, adminId) => request(`/withdrawals/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify({ admin_id: adminId })
  }),
  rejectWithdrawal: (id, reason, adminId) => request(`/withdrawals/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason, admin_id: adminId })
  }),

  // Rewards & Check-in
  claimCheckIn: (userId) => request('/rewards/checkin', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId })
  }),

  // Referrals
  getReferrals: (userId) => request(`/referrals?user_id=${userId}`),

  // Transactions Statement
  getTransactions: (userId) => request(userId ? `/transactions?user_id=${userId}` : '/transactions'),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (settings, adminId) => request('/settings', {
    method: 'POST',
    body: JSON.stringify({ settings, admin_id: adminId })
  }),

  // Admin Management
  getAdminStats: () => request('/admin/stats'),
  getAdminAuditLogs: () => request('/admin/audit-logs'),
  getAdminUsers: () => request('/admin/users'),
  adjustUserBalance: (userId, amount, reason, adminId) => request('/admin/users/adjust-balance', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, amount, reason, admin_id: adminId })
  }),

  // Direct Upload with Cloudinary Key
  uploadAsset: (imageData) => request('/upload', {
    method: 'POST',
    body: JSON.stringify({ image_data: imageData })
  })
};
