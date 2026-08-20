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
  getAdminAuditLogs: (entityType, search) => {
    const params = new URLSearchParams();
    if (entityType && entityType !== 'all') params.append('entity_type', entityType);
    if (search) params.append('search', search);
    const qs = params.toString();
    return request(qs ? `/admin/audit-logs?${qs}` : '/admin/audit-logs');
  },
  getAdminUsers: (search, status, vipLevel) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status && status !== 'all') params.append('status', status);
    if (vipLevel && vipLevel !== 'all') params.append('vip_level', vipLevel);
    const qs = params.toString();
    return request(qs ? `/admin/users?${qs}` : '/admin/users');
  },
  getAdminUserDetails: (userId) => request(`/admin/users/${userId}/details`),
  updateAdminUserStatus: (userId, status, reason, adminId) => request(`/admin/users/${userId}/status`, {
    method: 'POST',
    body: JSON.stringify({ status, reason, admin_id: adminId })
  }),
  addAdminUserNote: (userId, note, adminId) => request(`/admin/users/${userId}/notes`, {
    method: 'POST',
    body: JSON.stringify({ note, admin_id: adminId })
  }),
  adjustUserBalance: (userId, amount, reason, adminId) => request('/admin/users/adjust-balance', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, amount, reason, admin_id: adminId })
  }),

  // Admin VIP Management
  getAdminVips: () => request('/admin/vips'),
  createVipPackage: (payload) => request('/admin/vips', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateVipPackage: (vipId, payload) => request(`/admin/vips/${vipId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),
  toggleVipStatus: (vipId, adminId) => request(`/admin/vips/${vipId}/toggle-status`, {
    method: 'POST',
    body: JSON.stringify({ admin_id: adminId })
  }),

  // Admin Vehicles Management
  getAdminVehicles: () => request('/admin/vehicles'),
  createVehicle: (payload) => request('/admin/vehicles', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateVehicle: (vehId, payload) => request(`/admin/vehicles/${vehId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),
  deleteVehicle: (vehId, adminId) => request(`/admin/vehicles/${vehId}?admin_id=${adminId || 'adm_admin'}`, {
    method: 'DELETE'
  }),

  // Admin Daily Earnings Engine
  getAdminEarnings: () => request('/admin/earnings'),
  processDailyEarnings: (adminId) => request('/admin/earnings/process-daily', {
    method: 'POST',
    body: JSON.stringify({ admin_id: adminId })
  }),

  // Admin Referrals & Bonuses
  getAdminAllReferrals: () => request('/admin/referrals'),
  getAdminBonuses: () => request('/admin/bonuses'),
  adjustReferral: (refId, payload) => request(`/admin/referrals/${refId}/adjust`, {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateVipReferralBonus: (level, payload) => request(`/admin/vip-packages/${level}/referral-bonus`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),

  // Admin Transactions Ledger
  getAdminTransactions: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.type && filters.type !== 'all') params.append('type', filters.type);
    if (filters.direction && filters.direction !== 'all') params.append('direction', filters.direction);
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    const qs = params.toString();
    return request(qs ? `/admin/transactions?${qs}` : '/admin/transactions');
  },

  // Admin Reports
  getAdminReports: () => request('/admin/reports'),

  // Admin Notifications
  getAdminNotifications: () => request('/admin/notifications'),
  broadcastNotification: (payload) => request('/admin/notifications', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  getUserNotifications: () => request('/notifications'),

  // Admin Administrator Management
  getAdministrators: () => request('/admin/administrators'),
  createAdministrator: (payload) => request('/admin/administrators', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateAdministrator: (adminId, payload) => request(`/admin/administrators/${adminId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),

  // Upload
  uploadAsset: (imageData) => request('/upload', {
    method: 'POST',
    body: JSON.stringify({ image_data: imageData })
  })
};
