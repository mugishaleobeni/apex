import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { INITIAL_VIP_PACKAGES } from '../data/initialData';

const AppContext = createContext();

// ─── Local-storage helpers ────────────────────────────────────────────────────
const getStored = (key, fallback = null) => {
  try {
    const item = localStorage.getItem(`apex_${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};
const setStored = (key, value) => {
  try {
    localStorage.setItem(`apex_${key}`, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage save error:', e);
  }
};

// ─── Field normalizer ─────────────────────────────────────────────────────────
// MongoDB returns snake_case; normalise to the camelCase the UI expects.
function normalizeUser(u) {
  if (!u) return null;
  return {
    id:                      u.id,
    fullName:                u.full_name       ?? u.fullName ?? 'Apex Investor',
    phone:                   u.phone,
    role:                    u.role            ?? 'user',
    referralCode:            u.referral_code   ?? u.referralCode ?? '',
    referredBy:              u.referred_by     ?? u.referredBy   ?? null,
    walletBalance:           u.wallet_balance  ?? u.walletBalance ?? 0,
    totalEarned:             u.total_earned    ?? u.totalEarned   ?? 0,
    totalWithdrawn:          u.total_withdrawn ?? u.totalWithdrawn ?? 0,
    activeVipId:             u.active_vip_id   ?? u.activeVipId   ?? null,
    activeVipLevel:          u.active_vip_level ?? u.activeVipLevel ?? null,
    vipActivatedAt:          u.vip_activated_at ?? u.vipActivatedAt ?? null,
    checkInStreak:           u.check_in_streak  ?? u.checkInStreak  ?? 0,
    lastCheckInDate:         u.last_check_in_date ?? u.lastCheckInDate ?? null,
    hasCheckedInToday:       u.last_check_in_date === new Date().toISOString().split('T')[0],
    status:                  u.status          ?? 'active',
    createdAt:               u.created_at      ?? u.createdAt ?? null,
  };
}

function normalizeVip(v) {
  if (!v) return null;
  return {
    id:              v.id,
    level:           v.level,
    name:            v.name,
    tier:            v.tier,
    purpose:         v.purpose,
    investment:      v.investment,
    dailyEarning:    v.daily_earning    ?? v.dailyEarning ?? 0,
    dailyFee:        v.daily_fee        ?? v.dailyFee ?? 0,
    netDailyIncome:  v.net_daily_income ?? v.netDailyIncome ?? 0,
    referralBonus:   v.referral_bonus   ?? v.referralBonus ?? 0,
    durationDays:    v.duration_days    ?? v.durationDays ?? 365,
    totalReturn:     v.total_return     ?? v.totalReturn ?? 0,
    vehicleName:     v.vehicle_name     ?? v.vehicleName ?? '',
    vehicleCategory: v.vehicle_category ?? v.vehicleCategory ?? '',
    image:           v.image ?? '',
    badge:           v.badge ?? '',
    badgeType:       v.badge_type       ?? v.badgeType ?? '',
    activeCount:     v.active_count     ?? v.activeCount ?? 0,
    isActive:        v.is_active        ?? v.isActive ?? true,
  };
}

function normalizeSettings(raw) {
  return {
    minimumWithdrawal:    Number(raw.minimumWithdrawal    ?? raw.minimum_withdrawal    ?? 2000),
    withdrawalFeePercent: Number(raw.withdrawalFeePercent ?? raw.withdrawal_fee_percent ?? 20),
    welcomeBonus:         Number(raw.welcomeBonus         ?? raw.welcome_bonus          ?? 500),
    dailyCheckInBonus:    Number(raw.dailyCheckInBonus    ?? raw.daily_check_in_bonus   ?? 100),
    paymentNumber:        raw.paymentNumber  ?? raw.payment_number  ?? '0788459900',
    paymentAccountName:   raw.paymentAccountName ?? raw.payment_account_name ?? 'APEX WEALTH ASSETS LTD',
    paymentProvider:      raw.paymentProvider   ?? raw.payment_provider   ?? 'MTN Mobile Money / Airtel Money',
    paymentInstructions:  raw.paymentInstructions ?? raw.payment_instructions ?? '',
    referralRewardEnabled: (raw.referralRewardEnabled ?? raw.referral_reward_enabled ?? 'true') === 'true',
  };
}

// ── Default fallbacks (shown while API loads) ─────────────────────────────────
const DEFAULT_SETTINGS = {
  minimumWithdrawal: 2000,
  withdrawalFeePercent: 20,
  welcomeBonus: 500,
  dailyCheckInBonus: 100,
  paymentNumber: '0788459900',
  paymentAccountName: 'APEX WEALTH ASSETS LTD',
  paymentProvider: 'MTN Mobile Money / Airtel Money',
  paymentInstructions: 'Send {amount} RWF to MTN MoMo 0788459900',
  referralRewardEnabled: true,
};

// ═════════════════════════════════════════════════════════════════════════════
export const AppProvider = ({ children }) => {
  // ── Core state ─────────────────────────────────────────────────────────────
  const [currentUser,   setCurrentUser]   = useState(() => {
    const stored = getStored('user');
    return stored ? normalizeUser(stored) : null;
  });
  const [vipPackages,   setVipPackages]   = useState(() => {
    const stored = getStored('vips');
    return (stored && stored.length > 0) ? stored.map(normalizeVip) : INITIAL_VIP_PACKAGES;
  });
  const [settings,      setSettings]      = useState(() => getStored('settings', DEFAULT_SETTINGS));
  const [deposits,      setDeposits]      = useState([]);
  const [withdrawals,   setWithdrawals]   = useState([]);
  const [transactions,  setTransactions]  = useState([]);
  const [referrals,     setReferrals]     = useState(null);
  const [auditLogs,     setAuditLogs]     = useState([]);
  const [platformStats, setPlatformStats] = useState(null);
  const [adminUsers,    setAdminUsers]    = useState([]);
  const [backendOnline, setBackendOnline] = useState(null); // null = unknown

  // ── Ephemeral UI ───────────────────────────────────────────────────────────
  const [toasts,                setToasts]                = useState([]);
  const [confettiActive,        setConfettiActive]        = useState(false);
  const [activeModal,           setActiveModal]           = useState(null);
  const [selectedVipForDeposit, setSelectedVipForDeposit] = useState(null);

  // ── Persist user to localStorage ──────────────────────────────────────────
  useEffect(() => { setStored('user', currentUser); }, [currentUser]);
  useEffect(() => { setStored('vips', vipPackages);  }, [vipPackages]);
  useEffect(() => { setStored('settings', settings); }, [settings]);

  // ── Toast helper ──────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  }, []);

  const triggerConfetti = useCallback(() => {
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 3000);
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // Bootstrap: load VIPs + settings from API on mount
  // ═══════════════════════════════════════════════════════════════════════════
  useEffect(() => {
    const bootstrap = async () => {
      // Health check
      const health = await api.checkHealth();
      setBackendOnline(health.status === 'online');

      // VIP packages
      const vipRes = await api.getVips();
      if (vipRes.success && vipRes.vips?.length) {
        setVipPackages(vipRes.vips.map(normalizeVip));
      }

      // Settings
      const settingsRes = await api.getSettings();
      if (settingsRes.success && settingsRes.settings) {
        setSettings(normalizeSettings(settingsRes.settings));
      }
    };
    bootstrap();
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // Refresh user data from DB (call after any action that changes balance/vip)
  // ═══════════════════════════════════════════════════════════════════════════
  const refreshUser = useCallback(async (userId) => {
    const id = userId || currentUser?.id;
    if (!id) return;
    const res = await api.getUser(id);
    if (res.success && res.user) {
      setCurrentUser(normalizeUser(res.user));
    }
  }, [currentUser?.id]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Load user-specific data after login
  // ═══════════════════════════════════════════════════════════════════════════
  const loadUserData = useCallback(async (userId) => {
    const [depRes, wthRes, txRes, refRes] = await Promise.all([
      api.getDeposits(userId),
      api.getWithdrawals(userId),
      api.getTransactions(userId),
      api.getReferrals(userId),
    ]);
    if (depRes.success)  setDeposits(depRes.deposits || []);
    if (wthRes.success)  setWithdrawals(wthRes.withdrawals || []);
    if (txRes.success)   setTransactions(txRes.transactions || []);
    if (refRes.success)  setReferrals(refRes);
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // Auth
  // ═══════════════════════════════════════════════════════════════════════════
  const login = async (phone, password) => {
    if (!phone || !password) {
      showToast('Please enter both phone number and password', 'error');
      return { success: false, error: 'Phone and password are required.' };
    }

    const res = await api.login({ phone, password });
    if (!res.success) {
      showToast(res.error || 'Login failed', 'error');
      return { success: false, error: res.error };
    }

    const user = normalizeUser(res.user);
    setCurrentUser(user);
    await loadUserData(user.id);

    showToast(`Welcome back, ${user.fullName}! 👋`, 'success');
    return { success: true, user };
  };

  const register = async ({ fullName, phone, password, confirmPassword, referralCode }) => {
    if (!phone || !password) {
      return { success: false, error: 'Phone number and password are required.' };
    }
    if (password !== confirmPassword) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const res = await api.register({
      full_name: fullName || 'Apex Investor',
      phone,
      password,
      confirm_password: confirmPassword,
      referral_code: referralCode || null,
    });

    if (!res.success) {
      showToast(res.error || 'Registration failed', 'error');
      return { success: false, error: res.error };
    }

    const user = normalizeUser(res.user);
    setCurrentUser(user);
    await loadUserData(user.id);

    showToast(`Account created! Welcome bonus of ${settings.welcomeBonus?.toLocaleString()} RWF credited 🎉`, 'success');
    triggerConfetti();
    return { success: true, user };
  };

  const logout = () => {
    setCurrentUser(null);
    setDeposits([]);
    setWithdrawals([]);
    setTransactions([]);
    setReferrals(null);
    setAuditLogs([]);
    setPlatformStats(null);
    setAdminUsers([]);
    showToast('Logged out safely', 'info');
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Deposits
  // ═══════════════════════════════════════════════════════════════════════════
  const submitDeposit = async ({ vipId, paymentMessage, screenshotUrl }) => {
    if (!currentUser) {
      showToast('Please login to activate a VIP package', 'error');
      return { success: false, error: 'Authentication required' };
    }
    if (!paymentMessage || paymentMessage.trim().length < 15) {
      showToast('Please paste the complete SMS payment confirmation', 'error');
      return { success: false, error: 'Full payment message is required' };
    }

    const res = await api.submitDeposit({
      user_id: currentUser.id,
      vip_id: vipId,
      payment_message: paymentMessage,
      screenshot_url: screenshotUrl || null,
    });

    if (!res.success) {
      showToast(res.error || 'Deposit submission failed', 'error');
      return { success: false, error: res.error };
    }

    // Refresh deposits list
    const depRes = await api.getDeposits(currentUser.id);
    if (depRes.success) setDeposits(depRes.deposits || []);

    showToast('Deposit submitted! VIP earnings begin after Admin approval.', 'success');
    return { success: true, depositId: res.deposit_id };
  };

  const approveDeposit = async (depositId) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.approveDeposit(depositId, adminId);
    if (!res.success) {
      showToast(res.error || 'Approval failed', 'error');
      return { success: false };
    }

    // Refresh all deposits + admin stats
    const [depRes, statsRes] = await Promise.all([
      api.getDeposits(),
      api.getAdminStats(),
    ]);
    if (depRes.success)   setDeposits(depRes.deposits || []);
    if (statsRes.success) setPlatformStats(statsRes.stats);

    showToast(`Deposit ${depositId} approved! VIP is now ACTIVE.`, 'success');
    triggerConfetti();
    return { success: true };
  };

  const rejectDeposit = async (depositId, reason) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.rejectDeposit(depositId, reason, adminId);
    if (!res.success) {
      showToast(res.error || 'Rejection failed', 'error');
      return { success: false };
    }

    const depRes = await api.getDeposits();
    if (depRes.success) setDeposits(depRes.deposits || []);

    showToast(`Deposit ${depositId} rejected.`, 'info');
    return { success: true };
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Withdrawals
  // ═══════════════════════════════════════════════════════════════════════════
  const submitWithdrawal = async ({ amount, payoutPhone }) => {
    if (!currentUser) {
      showToast('Please login to request a withdrawal', 'error');
      return { success: false, error: 'Authentication required' };
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount < settings.minimumWithdrawal) {
      showToast(`Minimum withdrawal is ${settings.minimumWithdrawal?.toLocaleString()} RWF`, 'error');
      return { success: false, error: `Minimum withdrawal is ${settings.minimumWithdrawal?.toLocaleString()} RWF` };
    }

    const res = await api.submitWithdrawal({
      user_id: currentUser.id,
      amount: numAmount,
      payout_phone: payoutPhone || null,
    });

    if (!res.success) {
      showToast(res.error || 'Withdrawal request failed', 'error');
      return { success: false, error: res.error };
    }

    // Refresh user balance + withdrawals + transactions
    await Promise.all([
      refreshUser(currentUser.id),
      api.getWithdrawals(currentUser.id).then(r => { if (r.success) setWithdrawals(r.withdrawals || []); }),
      api.getTransactions(currentUser.id).then(r => { if (r.success) setTransactions(r.transactions || []); }),
    ]);

    const fee = Math.round(numAmount * ((settings.withdrawalFeePercent || 20) / 100));
    const net = numAmount - fee;
    showToast(`Withdrawal of ${numAmount.toLocaleString()} RWF requested! Net: ${net.toLocaleString()} RWF`, 'success');
    return { success: true };
  };

  const approveWithdrawal = async (withdrawalId) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.approveWithdrawal(withdrawalId, adminId);
    if (!res.success) {
      showToast(res.error || 'Approval failed', 'error');
      return { success: false };
    }

    const [wthRes, statsRes] = await Promise.all([
      api.getWithdrawals(),
      api.getAdminStats(),
    ]);
    if (wthRes.success)   setWithdrawals(wthRes.withdrawals || []);
    if (statsRes.success) setPlatformStats(statsRes.stats);

    showToast(`Withdrawal ${withdrawalId} approved and disbursed!`, 'success');
    return { success: true };
  };

  const rejectWithdrawal = async (withdrawalId, reason) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.rejectWithdrawal(withdrawalId, reason, adminId);
    if (!res.success) {
      showToast(res.error || 'Rejection failed', 'error');
      return { success: false };
    }

    // Refresh withdrawals + refunded balance
    await Promise.all([
      api.getWithdrawals().then(r => { if (r.success) setWithdrawals(r.withdrawals || []); }),
      api.getTransactions(currentUser?.id).then(r => { if (r.success) setTransactions(r.transactions || []); }),
    ]);

    showToast(`Withdrawal ${withdrawalId} rejected and amount refunded.`, 'info');
    return { success: true };
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Daily Check-in
  // ═══════════════════════════════════════════════════════════════════════════
  const claimDailyCheckIn = async () => {
    if (!currentUser) return;

    const res = await api.claimCheckIn(currentUser.id);
    if (!res.success) {
      showToast(res.error || 'Check-in failed', 'error');
      return;
    }

    // Update user from response (has new balance + streak)
    if (res.user) setCurrentUser(normalizeUser(res.user));

    // Refresh transactions
    const txRes = await api.getTransactions(currentUser.id);
    if (txRes.success) setTransactions(txRes.transactions || []);

    showToast(`🎉 Daily Check-in! +${settings.dailyCheckInBonus?.toLocaleString()} RWF added to wallet.`, 'success');
    triggerConfetti();
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // Simulated daily earning (admin can trigger manually for demo)
  // ═══════════════════════════════════════════════════════════════════════════
  const triggerSimulatedDailyPayout = () => {
    if (!currentUser?.activeVipId) {
      showToast('No active VIP tier to generate daily returns', 'info');
      return;
    }
    const vip = vipPackages.find(v => v.id === currentUser.activeVipId);
    if (!vip) return;

    // Optimistic local update (for demo purposes only)
    setCurrentUser(prev => ({
      ...prev,
      walletBalance: (prev.walletBalance || 0) + vip.dailyEarning,
      totalEarned:   (prev.totalEarned   || 0) + vip.dailyEarning,
    }));
    showToast(`✨ +${vip.dailyEarning.toLocaleString()} RWF Daily Earning from ${vip.name}!`, 'success');
    triggerConfetti();
  };

  const [vehicles,          setVehicles]          = useState([]);
  const [adminTransactions, setAdminTransactions] = useState([]);
  const [adminReferrals,    setAdminReferrals]    = useState([]);
  const [adminBonuses,      setAdminBonuses]      = useState(null);
  const [adminReports,      setAdminReports]      = useState(null);
  const [notifications,     setNotifications]     = useState([]);
  const [administrators,    setAdministrators]    = useState([]);

  // ═══════════════════════════════════════════════════════════════════════════
  // Admin: Extended CRUD & Operations
  // ═══════════════════════════════════════════════════════════════════════════
  const updateSettings = async (newSettings) => {
    const adminId = currentUser?.id || 'adm_admin';
    const payload = {
      platformName:         String(newSettings.platformName || 'Apex Financial Wealth'),
      minimumWithdrawal:    String(newSettings.minimumWithdrawal),
      withdrawalFeePercent: String(newSettings.withdrawalFeePercent),
      welcomeBonus:         String(newSettings.welcomeBonus),
      dailyCheckInBonus:    String(newSettings.dailyCheckInBonus),
      currency:             String(newSettings.currency || 'RWF'),
      timezone:             String(newSettings.timezone || 'Africa/Kigali'),
      paymentNumber:        String(newSettings.paymentNumber || '0792946680'),
      paymentAccountName:   String(newSettings.paymentAccountName || 'APEX WEALTH ASSETS LTD'),
      paymentProvider:      String(newSettings.paymentProvider || 'MTN Mobile Money / Airtel Money'),
      paymentInstructions:  String(newSettings.paymentInstructions || ''),
      referralRewardEnabled: String(newSettings.referralRewardEnabled ?? true),
    };

    const res = await api.updateSettings(payload, adminId);
    if (!res.success) {
      showToast(res.error || 'Settings update failed', 'error');
      return { success: false, error: res.error };
    }
    setSettings(normalizeSettings(newSettings));
    showToast('Platform settings updated successfully', 'success');
    return { success: true };
  };

  const createVipPackage = async (payload) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.createVipPackage({ ...payload, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'VIP creation failed', 'error');
      return { success: false, error: res.error };
    }
    const vipRes = await api.getVips();
    if (vipRes.success && vipRes.vips) {
      setVipPackages(vipRes.vips.map(normalizeVip));
    }
    showToast(`VIP Plan ${payload.name} created successfully!`, 'success');
    return { success: true };
  };

  const updateVipPackage = async (vipId, updatedFields) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.updateVipPackage(vipId, { ...updatedFields, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'VIP update failed', 'error');
      return { success: false, error: res.error };
    }
    const vipRes = await api.getVips();
    if (vipRes.success && vipRes.vips) {
      setVipPackages(vipRes.vips.map(normalizeVip));
    }
    showToast(`VIP plan ${vipId} updated successfully`, 'success');
    return { success: true };
  };

  const toggleVipStatus = async (vipId) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.toggleVipStatus(vipId, adminId);
    if (!res.success) {
      showToast(res.error || 'VIP toggle failed', 'error');
      return { success: false };
    }
    const vipRes = await api.getVips();
    if (vipRes.success && vipRes.vips) {
      setVipPackages(vipRes.vips.map(normalizeVip));
    }
    showToast('VIP plan status toggled', 'info');
    return { success: true };
  };

  const createVehicle = async (payload) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.createVehicle({ ...payload, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'Failed to add vehicle', 'error');
      return { success: false, error: res.error };
    }
    const vehRes = await api.getAdminVehicles();
    if (vehRes.success) setVehicles(vehRes.vehicles || []);
    showToast(`Vehicle ${payload.name} added to catalog`, 'success');
    return { success: true };
  };

  const updateVehicle = async (vehId, payload) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.updateVehicle(vehId, { ...payload, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'Failed to update vehicle', 'error');
      return { success: false, error: res.error };
    }
    const vehRes = await api.getAdminVehicles();
    if (vehRes.success) setVehicles(vehRes.vehicles || []);
    showToast('Vehicle updated successfully', 'success');
    return { success: true };
  };

  const deleteVehicle = async (vehId) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.deleteVehicle(vehId, adminId);
    if (!res.success) {
      showToast(res.error || 'Failed to delete vehicle', 'error');
      return { success: false, error: res.error };
    }
    const vehRes = await api.getAdminVehicles();
    if (vehRes.success) setVehicles(vehRes.vehicles || []);
    showToast('Vehicle deleted successfully', 'info');
    return { success: true };
  };

  const processDailyEarnings = async () => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.processDailyEarnings(adminId);
    if (!res.success) {
      showToast(res.error || 'Daily earning process failed', 'error');
      return { success: false, error: res.error };
    }
    showToast(res.message || 'Daily earnings distributed!', 'success');
    triggerConfetti();
    await loadAdminData();
    return { success: true, ...res };
  };

  const broadcastNotification = async (payload) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.broadcastNotification({ ...payload, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'Broadcast failed', 'error');
      return { success: false, error: res.error };
    }
    const notifRes = await api.getAdminNotifications();
    if (notifRes.success) setNotifications(notifRes.notifications || []);
    showToast('Notification broadcasted to audience', 'success');
    return { success: true };
  };

  const createAdministrator = async (payload) => {
    const adminId = currentUser?.id || 'adm_super';
    const res = await api.createAdministrator({ ...payload, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'Admin creation failed', 'error');
      return { success: false, error: res.error };
    }
    const admRes = await api.getAdministrators();
    if (admRes.success) setAdministrators(admRes.administrators || []);
    showToast(`Administrator ${payload.full_name} created`, 'success');
    return { success: true };
  };

  const updateAdministrator = async (adminIdToUpdate, payload) => {
    const adminId = currentUser?.id || 'adm_super';
    const res = await api.updateAdministrator(adminIdToUpdate, { ...payload, admin_id: adminId });
    if (!res.success) {
      showToast(res.error || 'Admin update failed', 'error');
      return { success: false, error: res.error };
    }
    const admRes = await api.getAdministrators();
    if (admRes.success) setAdministrators(admRes.administrators || []);
    showToast('Administrator updated successfully', 'success');
    return { success: true };
  };

  const updateUserStatus = async (userId, status, reason) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.updateAdminUserStatus(userId, status, reason, adminId);
    if (!res.success) {
      showToast(res.error || 'Failed to update user status', 'error');
      return { success: false, error: res.error };
    }
    showToast(`User status updated to ${status}`, 'success');
    const usersRes = await api.getAdminUsers();
    if (usersRes.success) setAdminUsers(usersRes.users.map(normalizeUser));
    return { success: true };
  };

  const addUserNote = async (userId, note) => {
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.addAdminUserNote(userId, note, adminId);
    if (!res.success) {
      showToast(res.error || 'Failed to add note', 'error');
      return { success: false, error: res.error };
    }
    showToast('Administrative note saved', 'success');
    return { success: true, note: res.note };
  };

  const adjustUserBalance = async (userId, adjustmentAmount, reason) => {
    if (!reason) {
      showToast('Adjustment reason is mandatory for audit logging', 'error');
      return { success: false, error: 'Reason required' };
    }
    const adminId = currentUser?.id || 'adm_admin';
    const res = await api.adjustUserBalance(userId, Number(adjustmentAmount), reason, adminId);
    if (!res.success) {
      showToast(res.error || 'Balance adjustment failed', 'error');
      return { success: false };
    }
    showToast(`User balance adjusted by ${Number(adjustmentAmount).toLocaleString()} RWF`, 'success');
    await loadAdminData();
    return { success: true };
  };

  // ── Load admin data ────────────────────────────────────────────────────────
  const loadAdminData = useCallback(async () => {
    const [statsRes, usersRes, logsRes, depRes, wthRes, vehRes, txRes, notifRes, admRes, repRes, bonRes, refRes] = await Promise.all([
      api.getAdminStats(),
      api.getAdminUsers(),
      api.getAdminAuditLogs(),
      api.getDeposits(),
      api.getWithdrawals(),
      api.getAdminVehicles(),
      api.getAdminTransactions(),
      api.getAdminNotifications(),
      api.getAdministrators(),
      api.getAdminReports(),
      api.getAdminBonuses(),
      api.getAdminAllReferrals()
    ]);
    if (statsRes.success) setPlatformStats(statsRes.stats);
    if (usersRes.success) setAdminUsers(usersRes.users.map(normalizeUser));
    if (logsRes.success)  setAuditLogs(logsRes.audit_logs || []);
    if (depRes.success)   setDeposits(depRes.deposits || []);
    if (wthRes.success)   setWithdrawals(wthRes.withdrawals || []);
    if (vehRes.success)   setVehicles(vehRes.vehicles || []);
    if (txRes.success)    setAdminTransactions(txRes.transactions || []);
    if (notifRes.success) setNotifications(notifRes.notifications || []);
    if (admRes.success)   setAdministrators(admRes.administrators || []);
    if (repRes.success)   setAdminReports(repRes.reports || null);
    if (bonRes.success)   setAdminBonuses(bonRes.bonuses || null);
    if (refRes.success)   setAdminReferrals(refRes.referrals || []);
  }, []);

  // Load admin data when admin logs in or views admin portal
  useEffect(() => {
    const role = currentUser?.role || '';
    if (role === 'admin' || role === 'super_admin' || role.includes('admin')) {
      loadAdminData();
    }
  }, [currentUser?.role, loadAdminData]);

  // ── switchRole (dev helper — uses real login behind the scenes) ────────────
  const switchRole = (role) => {
    if (role === 'admin') {
      login('+250792946680', 'admin123');
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <AppContext.Provider
      value={{
        // State
        currentUser,
        vipPackages,
        settings,
        deposits,
        withdrawals,
        transactions,
        referrals,
        auditLogs,
        platformStats,
        adminUsers,
        backendOnline,
        vehicles,
        adminTransactions,
        adminReferrals,
        adminBonuses,
        adminReports,
        notifications,
        administrators,

        // UI
        toasts,
        confettiActive,
        activeModal,
        selectedVipForDeposit,
        setActiveModal,
        setSelectedVipForDeposit,
        showToast,
        triggerConfetti,

        // Auth
        login,
        register,
        logout,
        switchRole,
        refreshUser,
        loadUserData,
        loadAdminData,

        // Actions
        submitDeposit,
        approveDeposit,
        rejectDeposit,
        submitWithdrawal,
        approveWithdrawal,
        rejectWithdrawal,
        claimDailyCheckIn,
        triggerSimulatedDailyPayout,
        updateSettings,
        createVipPackage,
        updateVipPackage,
        toggleVipStatus,
        createVehicle,
        updateVehicle,
        deleteVehicle,
        processDailyEarnings,
        broadcastNotification,
        createAdministrator,
        updateAdministrator,
        updateUserStatus,
        addUserNote,
        adjustUserBalance,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
