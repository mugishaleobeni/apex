import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { api } from '../services/api';

export const AdminPortal = ({ onNavigate }) => {
  const {
    vipPackages,
    settings,
    deposits,
    withdrawals,
    auditLogs,
    platformStats,
    currentUser,
    vehicles,
    adminTransactions,
    adminReferrals,
    adminBonuses,
    adminReports,
    notifications,
    administrators,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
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
    showToast,
    loadAdminData
  } = useApp();

  // Active navigation tab
  const [activeTab, setActiveTab] = useState('overview');

  // Search & Filter states
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userVipFilter, setUserVipFilter] = useState('all');

  const [depositFilter, setDepositFilter] = useState('all'); // all, PENDING, APPROVED, REJECTED
  const [withdrawalFilter, setWithdrawalFilter] = useState('all'); // all, PENDING, COMPLETED, REJECTED

  const [txCategoryFilter, setTxCategoryFilter] = useState('all');
  const [txTypeFilter, setTxTypeFilter] = useState('all');
  const [txSearch, setTxSearch] = useState('');

  const [auditEntityFilter, setAuditEntityFilter] = useState('all');
  const [auditSearch, setAuditSearch] = useState('');

  // Modals & Drawers
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [userDetailTab, setUserDetailTab] = useState('overview'); // overview, transactions, deposits, withdrawals, referrals, notes
  const [newAdminNote, setNewAdminNote] = useState('');

  // Action Confirmation Modals
  const [depositToApprove, setDepositToApprove] = useState(null);
  const [depositToReject, setDepositToReject] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Payment SMS transaction ID does not match telecom record');

  const [withdrawalToApprove, setWithdrawalToApprove] = useState(null);
  const [withdrawalToReject, setWithdrawalToReject] = useState(null);
  const [withdrawalRejectReason, setWithdrawalRejectReason] = useState('Mobile money name does not match KYC registration');

  const [userToSuspend, setUserToSuspend] = useState(null);
  const [suspendReason, setSuspendReason] = useState('Suspicious multi-account deposit activity');

  const [adjustModalUser, setAdjustModalUser] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  // VIP Create / Edit Modal
  const [showCreateVipModal, setShowCreateVipModal] = useState(false);
  const [editingVip, setEditingVip] = useState(null);
  const [vipForm, setVipForm] = useState({
    name: '',
    level: 11,
    tier: 'Executive Pool',
    purpose: 'Special allocation',
    investment: 2000000,
    daily_earning: 400000,
    duration_days: 180,
    vehicle_name: '',
    vehicle_category: 'Luxury Fleet',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    referral_bonus: 150000,
    badge: 'PREMIUM',
    badge_type: 'badge-hot',
    is_active: true
  });

  // Vehicle Create / Edit Modal
  const [showCreateVehicleModal, setShowCreateVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [vehicleForm, setVehicleForm] = useState({
    name: '',
    category: 'Sedan Fleet',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    description: 'High-efficiency transportation asset.',
    units: 20,
    status: 'Active'
  });

  // Notification Broadcast Modal
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    audience: 'all', // all, active_vips, specific_vip
    specific_vip: 1
  });

  // Referral Management Modal & Filters
  const [referralSearch, setReferralSearch] = useState('');
  const [referralStatusFilter, setReferralStatusFilter] = useState('all');
  const [editingReferral, setEditingReferral] = useState(null);
  const [referralEditForm, setReferralEditForm] = useState({
    status: 'PAID',
    reward_amount: 10000,
    reason: 'Admin verification and manual reward adjustment'
  });

  // Admin Management Modal
  const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [adminForm, setAdminForm] = useState({
    full_name: '',
    phone: '',
    password: '',
    role: 'finance_admin'
  });

  // System Settings Form
  const [settingsForm, setSettingsForm] = useState({ ...settings });
  useEffect(() => {
    setSettingsForm({ ...settings });
  }, [settings]);

  // Loading state for trigger engine
  const [processingEarnings, setProcessingEarnings] = useState(false);

  const formatRwf = (num) => (Number(num) || 0).toLocaleString() + ' RWF';

  const pendingDepositsCount = deposits.filter((d) => d.status === 'PENDING').length;
  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'PENDING').length;

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleOpenUserDetails = async (user) => {
    try {
      const res = await api.getAdminUserDetails(user.id);
      if (res.success) {
        setSelectedUserDetail(res);
        setUserDetailTab('overview');
      } else {
        setSelectedUserDetail({ user, financial_summary: { wallet_balance: user.walletBalance, total_earned: user.totalEarned, total_withdrawn: user.totalWithdrawn, daily_earnings: 0, referral_earnings: 0 }, deposits: [], withdrawals: [], transactions: [], referrals: [], vip_history: [], admin_notes: [] });
      }
    } catch (err) {
      setSelectedUserDetail({ user, financial_summary: { wallet_balance: user.walletBalance, total_earned: user.totalEarned, total_withdrawn: user.totalWithdrawn, daily_earnings: 0, referral_earnings: 0 }, deposits: [], withdrawals: [], transactions: [], referrals: [], vip_history: [], admin_notes: [] });
    }
  };

  const handleAddNoteSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserDetail || !newAdminNote.trim()) return;
    const res = await addUserNote(selectedUserDetail.user.id, newAdminNote.trim());
    if (res.success && res.note) {
      setSelectedUserDetail(prev => ({
        ...prev,
        admin_notes: [...(prev.admin_notes || []), res.note]
      }));
      setNewAdminNote('');
    }
  };

  const handleConfirmDepositApproval = async () => {
    if (!depositToApprove) return;
    await approveDeposit(depositToApprove.id);
    setDepositToApprove(null);
  };

  const handleConfirmDepositRejection = async () => {
    if (!depositToReject || !rejectionReason.trim()) return;
    await rejectDeposit(depositToReject.id, rejectionReason.trim());
    setDepositToReject(null);
  };

  const handleConfirmWithdrawalApproval = async () => {
    if (!withdrawalToApprove) return;
    await approveWithdrawal(withdrawalToApprove.id);
    setWithdrawalToApprove(null);
  };

  const handleConfirmWithdrawalRejection = async () => {
    if (!withdrawalToReject || !withdrawalRejectReason.trim()) return;
    await rejectWithdrawal(withdrawalToReject.id, withdrawalRejectReason.trim());
    setWithdrawalToReject(null);
  };

  const handleConfirmUserStatusToggle = async () => {
    if (!userToSuspend) return;
    const targetStatus = userToSuspend.status === 'active' ? 'suspended' : 'active';
    await updateUserStatus(userToSuspend.id, targetStatus, suspendReason);
    setUserToSuspend(null);
    if (selectedUserDetail?.user?.id === userToSuspend.id) {
      setSelectedUserDetail(prev => ({
        ...prev,
        user: { ...prev.user, status: targetStatus }
      }));
    }
  };

  const handleBalanceAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustModalUser || !adjustAmount || !adjustReason) return;
    await adjustUserBalance(adjustModalUser.id, Number(adjustAmount), adjustReason);
    setAdjustModalUser(null);
    setAdjustAmount('');
    setAdjustReason('');
    if (selectedUserDetail?.user?.id === adjustModalUser.id) {
      const res = await api.getAdminUserDetails(adjustModalUser.id);
      if (res.success) setSelectedUserDetail(res);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await updateSettings({
      ...settingsForm,
      minimumWithdrawal: Number(settingsForm.minimumWithdrawal),
      withdrawalFeePercent: Number(settingsForm.withdrawalFeePercent),
      welcomeBonus: Number(settingsForm.welcomeBonus),
      dailyCheckInBonus: Number(settingsForm.dailyCheckInBonus)
    });
  };

  const handleCreateVipSubmit = async (e) => {
    e.preventDefault();
    const res = await createVipPackage(vipForm);
    if (res.success) {
      setShowCreateVipModal(false);
    }
  };

  const handleUpdateVipSubmit = async (e) => {
    e.preventDefault();
    if (!editingVip) return;
    const res = await updateVipPackage(editingVip.id, editingVip);
    if (res.success) {
      setEditingVip(null);
    }
  };

  const handleCreateVehicleSubmit = async (e) => {
    e.preventDefault();
    const res = await createVehicle(vehicleForm);
    if (res.success) {
      setShowCreateVehicleModal(false);
      setVehicleForm({ name: '', category: 'Sedan Fleet', image: '', description: '', units: 10, status: 'Active' });
    }
  };

  const handleUpdateVehicleSubmit = async (e) => {
    e.preventDefault();
    if (!editingVehicle) return;
    const res = await updateVehicle(editingVehicle.id, editingVehicle);
    if (res.success) {
      setEditingVehicle(null);
    }
  };

  const handleProcessDailyEarningsClick = async () => {
    if (!window.confirm('Process today’s daily returns now? This will distribute calculated daily earnings to all active VIP investors and prevent duplicate credits for today.')) return;
    setProcessingEarnings(true);
    try {
      await processDailyEarnings();
    } finally {
      setProcessingEarnings(false);
    }
  };

  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    if (!broadcastForm.title || !broadcastForm.message) return;
    const res = await broadcastNotification(broadcastForm);
    if (res.success) {
      setShowBroadcastModal(false);
      setBroadcastForm({ title: '', message: '', audience: 'all', specific_vip: 1 });
    }
  };

  const handleSaveReferralAdjustment = async (e) => {
    e.preventDefault();
    if (!editingReferral) return;
    try {
      const res = await api.adjustReferral(editingReferral.id, {
        admin_id: currentUser?.id || 'adm_super_0792946680',
        status: referralEditForm.status,
        reward_amount: Number(referralEditForm.reward_amount),
        reason: referralEditForm.reason
      });
      if (res.success) {
        showToast(res.message || 'Referral updated successfully!', 'success');
        setEditingReferral(null);
        await loadAdminData();
      } else {
        showToast(res.error || 'Failed to update referral', 'error');
      }
    } catch (err) {
      showToast('Error updating referral', 'error');
    }
  };

  const handleUpdateVipReferralBonus = async (vipLevel, newBonus) => {
    try {
      const res = await api.updateVipReferralBonus(vipLevel, {
        admin_id: currentUser?.id || 'adm_super_0792946680',
        vip_level: vipLevel,
        referral_bonus: Number(newBonus)
      });
      if (res.success) {
        showToast(`VIP ${vipLevel} referral reward updated to ${Number(newBonus).toLocaleString()} RWF!`, 'success');
        await loadAdminData();
      } else {
        showToast(res.error || 'Update failed', 'error');
      }
    } catch (err) {
      showToast('Error updating bonus', 'error');
    }
  };

  const handleCreateAdminSubmit = async (e) => {
    e.preventDefault();
    if (!adminForm.full_name || !adminForm.phone || !adminForm.password) return;
    const res = await createAdministrator(adminForm);
    if (res.success) {
      setShowCreateAdminModal(false);
      setAdminForm({ full_name: '', phone: '', password: '', role: 'finance_admin' });
    }
  };

  // ── Navigation Tabs Configuration ─────────────────────────────────────────
  const adminTabs = [
    { id: 'overview', label: 'Dashboard', icon: 'barChart' },
    { id: 'users', label: 'Users', icon: 'users' },
    { id: 'vips', label: 'VIP Plans', icon: 'sparkles' },
    { id: 'vehicles', label: 'Vehicles', icon: 'car' },
    { id: 'deposits', label: `Deposits (${pendingDepositsCount})`, icon: 'upload', badge: pendingDepositsCount },
    { id: 'withdrawals', label: `Withdrawals (${pendingWithdrawalsCount})`, icon: 'arrowDownLeft', badge: pendingWithdrawalsCount },
    { id: 'earnings', label: 'Daily Earnings', icon: 'trendingUp' },
    { id: 'referrals', label: 'Referrals', icon: 'share2' },
    { id: 'bonuses', label: 'Bonuses', icon: 'gift' },
    { id: 'transactions', label: 'Transactions', icon: 'list' },
    { id: 'reports', label: 'Reports', icon: 'fileText' },
    { id: 'notifications', label: 'Notifications', icon: 'bell' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    { id: 'admins', label: 'Admins', icon: 'shield' },
    { id: 'audits', label: 'Audit Logs', icon: 'fileText' }
  ];

  return (
    <div className="container" style={{ paddingTop: 'var(--space-6)', paddingBottom: 'var(--space-16)' }}>
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-6)',
          paddingBottom: 'var(--space-4)',
          borderBottom: '1px solid var(--color-border-default)',
          flexWrap: 'wrap',
          gap: 12
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge badge-hot">APEX CONTROL CENTER</span>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Logged in: <strong>{currentUser?.phone || '+250 792 946 680'}</strong> • Role: <strong>{currentUser?.role?.toUpperCase() || 'SUPER_ADMIN'}</strong>
            </span>
          </div>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 2 }}>
            Apex Financial Wealth Operations
          </h1>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleProcessDailyEarningsClick}
            disabled={processingEarnings}
            style={{ fontWeight: 700, borderColor: '#0284c7', color: '#0284c7' }}
          >
            <Icon name="trendingUp" size={15} />
            {processingEarnings ? 'Processing Yields...' : 'Run Daily Yields Engine'}
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowBroadcastModal(true)}
            style={{ fontWeight: 700 }}
          >
            <Icon name="bell" size={15} />
            Broadcast Alert
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('dashboard')}
            style={{ fontWeight: 700 }}
          >
            ← User Dashboard View
          </button>
        </div>
      </div>

      {/* Admin Tab Navigation Strip */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          paddingBottom: 8,
          marginBottom: 'var(--space-8)'
        }}
      >
        {adminTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              fontWeight: activeTab === tab.id ? 700 : 500,
              padding: '8px 13px',
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              whiteSpace: 'nowrap'
            }}
          >
            <Icon name={tab.icon} size={15} />
            <span>{tab.label}</span>
            {tab.badge > 0 && (
              <span
                style={{
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  borderRadius: '50%',
                  width: 18,
                  height: 18,
                  fontSize: '10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800
                }}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* =========================================================================
          SECTION 1: OVERVIEW / DASHBOARD
          ========================================================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {/* Main Financial KPI Grid */}
          <div className="grid grid-cols-4 gap-6">
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                TOTAL REGISTERED USERS
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 4 }}>
                {(platformStats?.totalUsers || 1250).toLocaleString()}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: 600 }}>
                {platformStats?.activeUsers || 1240} Active Accounts
              </span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                ACTIVE VIP INVESTORS
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 4 }}>
                {(platformStats?.activeVips || 847).toLocaleString()}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Generating daily transport yield</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                TOTAL DEPOSITS (RWF)
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 4 }}>
                {formatRwf(platformStats?.totalInvestments || 142650000)}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-brand-primary)' }}>Verified via MoMo SMS ({platformStats?.approvedDepositsCount || 0} approved)</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                WITHDRAWAL CHARGES (20%)
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
                {formatRwf(platformStats?.withdrawalFees || 9784000)}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>Retained platform service revenue</span>
            </div>
          </div>

          {/* Secondary Financial KPI Grid */}
          <div className="grid grid-cols-4 gap-6">
            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Total Withdrawals Paid Out</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-danger)', marginTop: 2 }}>
                {formatRwf(platformStats?.totalWithdrawals || 48920000)}
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Referral Rewards Paid</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: '#d97706', marginTop: 2 }}>
                {formatRwf(platformStats?.referralBonusesPaid || 14500000)}
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Registration & Check-in Gifts</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 2 }}>
                {formatRwf(platformStats?.welcomeBonusesPaid || 625000)}
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-5)', backgroundColor: 'var(--color-surface-muted)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-brand-primary)', fontWeight: 700 }}>Platform Net Result</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 2 }}>
                {formatRwf(platformStats?.netPlatformResult || 34150000)}
              </div>
            </div>
          </div>

          {/* Pending Action Alerts */}
          <div className="grid grid-cols-2 gap-6">
            <div className="card" style={{ padding: 'var(--space-6)', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                    {pendingDepositsCount} Pending Deposit Proofs
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                    Requires verification of pasted MoMo SMS messages before VIP activation
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setActiveTab('deposits')}
                  style={{ fontWeight: 700 }}
                >
                  Review Deposits →
                </button>
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)', borderLeft: '4px solid #ef4444' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                    {pendingWithdrawalsCount} Pending Withdrawals
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                    Awaiting MoMo cash disbursement approval (20% fee auto-calculated)
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setActiveTab('withdrawals')}
                  style={{ fontWeight: 700 }}
                >
                  Review Withdrawals →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 2: USER MANAGEMENT
          ========================================================================= */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                User Account Management
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Search, inspect complete financial histories, adjust balances, and manage account statuses
              </p>
            </div>

            {/* Filters Bar */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search phone, name, referral..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                style={{ width: 220, padding: '6px 12px', fontSize: '12px' }}
              />

              <select
                className="form-select"
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                style={{ width: 130, padding: '6px 10px', fontSize: '12px' }}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="suspended">Suspended</option>
              </select>

              <select
                className="form-select"
                value={userVipFilter}
                onChange={(e) => setUserVipFilter(e.target.value)}
                style={{ width: 140, padding: '6px 10px', fontSize: '12px' }}
              >
                <option value="all">All VIP Levels</option>
                <option value="none">No Active VIP</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(lvl => (
                  <option key={lvl} value={String(lvl)}>VIP {lvl}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Investor Name</th>
                  <th>Phone Number</th>
                  <th>Referral Code</th>
                  <th>Active VIP</th>
                  <th>Wallet Balance</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Current user or seeded mock users matching filters */}
                <tr style={{ backgroundColor: 'rgba(3, 78, 162, 0.02)' }}>
                  <td><strong style={{ fontSize: '11px', color: 'var(--color-brand-primary)' }}>{currentUser?.id || 'usr_mugisha_01'}</strong></td>
                  <td><strong>{currentUser?.fullName || 'Mugisha Jean'}</strong></td>
                  <td>{currentUser?.phone || '+250788123456'}</td>
                  <td><span className="badge badge-popular">{currentUser?.referralCode || 'AFW8K2P'}</span></td>
                  <td>
                    {currentUser?.activeVipLevel ? (
                      <span className="badge badge-success">VIP {currentUser.activeVipLevel}</span>
                    ) : (
                      <span className="badge badge-warning">No VIP Active</span>
                    )}
                  </td>
                  <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(currentUser?.walletBalance)}</strong></td>
                  <td>
                    <span className={`badge ${currentUser?.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                      {currentUser?.status?.toUpperCase() || 'ACTIVE'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleOpenUserDetails(currentUser)}
                        style={{ fontWeight: 600, padding: '4px 10px' }}
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setAdjustModalUser(currentUser)}
                        style={{ fontWeight: 600, padding: '4px 8px' }}
                      >
                        ± Adjust
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Additional platform users */}
                {[
                  { id: 'usr_keza_02', fullName: 'Keza Diane', phone: '+250785667788', referralCode: 'AFW3J8X', walletBalance: 35000, totalEarned: 85000, totalWithdrawn: 50000, activeVipLevel: 3, status: 'active', createdAt: '2026-08-05' },
                  { id: 'usr_eric_03', fullName: 'Eric Nshimiyimana', phone: '+250781223344', referralCode: 'AFW9K1L', walletBalance: 120000, totalEarned: 350000, totalWithdrawn: 230000, activeVipLevel: 7, status: 'active', createdAt: '2026-08-08' },
                  { id: 'usr_uwase_04', fullName: 'Claudine Uwase', phone: '+250783112233', referralCode: 'AFW2M4Q', walletBalance: 8500, totalEarned: 24000, totalWithdrawn: 15500, activeVipLevel: 2, status: 'active', createdAt: '2026-08-10' },
                  { id: 'usr_patrick_05', fullName: 'Patrick Hakizimana', phone: '+250788990011', referralCode: 'AFW7P9Z', walletBalance: 500, totalEarned: 500, totalWithdrawn: 0, activeVipLevel: null, status: 'suspended', createdAt: '2026-08-14' },
                  { id: 'usr_bizimana_06', fullName: 'Emmanuel Bizimana', phone: '+250789445566', referralCode: 'AFW5R2B', walletBalance: 500, totalEarned: 500, totalWithdrawn: 0, activeVipLevel: null, status: 'active', createdAt: '2026-08-15' }
                ]
                  .filter((u) => {
                    if (userStatusFilter !== 'all' && u.status !== userStatusFilter) return false;
                    if (userVipFilter === 'none' && u.activeVipLevel !== null) return false;
                    if (userVipFilter !== 'all' && userVipFilter !== 'none' && String(u.activeVipLevel) !== userVipFilter) return false;
                    if (userSearch) {
                      const q = userSearch.toLowerCase();
                      return u.phone.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q) || u.referralCode.toLowerCase().includes(q);
                    }
                    return true;
                  })
                  .map((u) => (
                    <tr key={u.id}>
                      <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{u.id}</strong></td>
                      <td><strong>{u.fullName}</strong></td>
                      <td>{u.phone}</td>
                      <td><span className="badge badge-primary">{u.referralCode}</span></td>
                      <td>
                        {u.activeVipLevel ? (
                          <span className="badge badge-popular">VIP {u.activeVipLevel}</span>
                        ) : (
                          <span className="badge badge-warning">No VIP</span>
                        )}
                      </td>
                      <td><strong>{formatRwf(u.walletBalance)}</strong></td>
                      <td>
                        <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {u.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleOpenUserDetails(u)}
                            style={{ fontWeight: 600, padding: '4px 10px' }}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setAdjustModalUser(u)}
                            style={{ fontWeight: 600, padding: '4px 8px' }}
                          >
                            ± Adjust
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                            onClick={() => setUserToSuspend(u)}
                            style={{ fontWeight: 600, padding: '4px 8px' }}
                          >
                            {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 3: VIP PLANS MANAGEMENT
          ========================================================================= */}
      {activeTab === 'vips' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                VIP Investment Packages Catalog
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Formula: Total Return = Daily Income × Duration (365 or 180 Days) • 20% system maintenance fee deducted
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCreateVipModal(true)}
              style={{ fontWeight: 700 }}
            >
              + Create New VIP Plan
            </button>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Tier & Level</th>
                  <th>Investment</th>
                  <th>Daily Income</th>
                  <th>Daily Fee (20%)</th>
                  <th>Net Daily</th>
                  <th>Duration</th>
                  <th>Total Return</th>
                  <th>Referral Bonus</th>
                  <th>Vehicle Link</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vipPackages.map((vip) => (
                  <tr key={vip.id}>
                    <td>
                      <strong>VIP {vip.level}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{vip.tier}</div>
                    </td>
                    <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(vip.investment)}</strong></td>
                    <td style={{ color: 'var(--color-success)', fontWeight: 700 }}>+{formatRwf(vip.dailyEarning)}</td>
                    <td style={{ color: 'var(--color-danger)' }}>−{formatRwf(vip.dailyFee)}</td>
                    <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(vip.netDailyIncome)}</strong></td>
                    <td>{vip.durationDays || 365} Days</td>
                    <td><strong style={{ color: '#047857' }}>{formatRwf(vip.totalReturn || (vip.dailyEarning * (vip.durationDays || 365)))}</strong></td>
                    <td style={{ color: '#d97706', fontWeight: 700 }}>+{formatRwf(vip.referralBonus)}</td>
                    <td style={{ fontSize: '11.5px', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {vip.vehicleName}
                    </td>
                    <td>
                      <span className={`badge ${vip.isActive !== false ? 'badge-success' : 'badge-danger'}`}>
                        {vip.isActive !== false ? 'ACTIVE' : 'DISABLED'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingVip({ ...vip })}
                          style={{ fontWeight: 600, padding: '4px 8px' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${vip.isActive !== false ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => toggleVipStatus(vip.id)}
                          style={{ fontWeight: 600, padding: '4px 8px' }}
                        >
                          {vip.isActive !== false ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 4: VEHICLE FLEET MANAGEMENT
          ========================================================================= */}
      {activeTab === 'vehicles' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Vehicle Fleet Asset Management
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Every VIP tier is physically backed by transport units deployed across Rwanda routes
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCreateVehicleModal(true)}
              style={{ fontWeight: 700 }}
            >
              + Add Vehicle Fleet Record
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {(vehicles.length > 0 ? vehicles : vipPackages.map((v, i) => ({
              id: `veh_${i + 1}`,
              name: v.vehicleName,
              category: v.vehicleCategory || 'Fleet Transport',
              image: v.image,
              description: `Commercial transport allocation for VIP ${v.level} asset pool.`,
              units: v.activeCount || 50,
              status: 'Active'
            }))).map((veh) => (
              <div key={veh.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: 170, overflow: 'hidden', position: 'relative' }}>
                  <img src={veh.image} alt={veh.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span
                    className="badge badge-popular"
                    style={{ position: 'absolute', top: 10, right: 10, backdropFilter: 'blur(4px)', backgroundColor: 'rgba(3, 78, 162, 0.85)' }}
                  >
                    {veh.category}
                  </span>
                </div>
                <div style={{ padding: '16px 20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>{veh.name}</h4>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 4, lineHeight: 1.4 }}>
                      {veh.description}
                    </p>
                  </div>

                  <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--color-border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                      Active Units: <strong style={{ color: 'var(--color-text-dark)' }}>{veh.units || 25}</strong>
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingVehicle({ ...veh })}
                        style={{ padding: '3px 8px', fontSize: '11px', fontWeight: 600 }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete ${veh.name}? (Active VIP references will be safely checked)`)) {
                            deleteVehicle(veh.id);
                          }
                        }}
                        style={{ padding: '3px 8px', fontSize: '11px', fontWeight: 600 }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 5: DEPOSIT MANAGEMENT & VERIFICATION
          ========================================================================= */}
      {activeTab === 'deposits' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Deposit Requests & SMS Verification
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Verify SMS proof before approval. Approval activates VIP and records earning start timestamp atomically.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {['all', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`btn btn-sm ${depositFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setDepositFilter(st)}
                  style={{ fontWeight: 600 }}
                >
                  {st === 'all' ? 'All Requests' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Deposit ID</th>
                  <th>User & Phone</th>
                  <th>VIP Tier</th>
                  <th>Expected Amount</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th>Payment Proof / Confirmation Message</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {deposits
                  .filter((d) => depositFilter === 'all' || d.status === depositFilter)
                  .map((dep) => (
                    <tr key={dep.id}>
                      <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{dep.id}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{dep.userName || 'Investor'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{dep.userPhone}</div>
                      </td>
                      <td><span className="badge badge-popular">VIP {dep.vipLevel}</span></td>
                      <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(dep.amount)}</strong></td>
                      <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                        {dep.submittedAt ? dep.submittedAt.replace('T', ' ').substring(0, 16) : 'Today'}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            dep.status === 'APPROVED'
                              ? 'badge-success'
                              : dep.status === 'PENDING'
                              ? 'badge-warning'
                              : 'badge-danger'
                          }`}
                        >
                          {dep.status}
                        </span>
                      </td>
                      <td style={{ maxWidth: 320 }}>
                        <div
                          style={{
                            fontSize: '11.5px',
                            fontFamily: 'monospace',
                            backgroundColor: '#f8fafc',
                            padding: '6px 10px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #e2e8f0',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                          title={dep.paymentMessage}
                        >
                          {dep.paymentMessage}
                        </div>
                        {dep.rejectionReason && (
                          <div style={{ fontSize: '10.5px', color: 'var(--color-danger)', marginTop: 2 }}>
                            Reason: {dep.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td>
                        {dep.status === 'PENDING' ? (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => setDepositToApprove(dep)}
                              style={{ fontWeight: 700, padding: '4px 10px' }}
                            >
                              ✓ Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setDepositToReject(dep)}
                              style={{ fontWeight: 700, padding: '4px 8px' }}
                            >
                              ✕ Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                            Reviewed {dep.reviewedAt ? `(${dep.reviewedAt.substring(0, 10)})` : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 6: WITHDRAWAL MANAGEMENT
          ========================================================================= */}
      {activeTab === 'withdrawals' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Withdrawal Payout Requests
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Enforces configured 20% platform charge: Net User Payout = Amount − 20% Fee
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {['all', 'PENDING', 'COMPLETED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`btn btn-sm ${withdrawalFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setWithdrawalFilter(st)}
                  style={{ fontWeight: 600 }}
                >
                  {st === 'all' ? 'All Withdrawals' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Withdrawal ID</th>
                  <th>User & Phone</th>
                  <th>Requested Amount</th>
                  <th>Fee (20%)</th>
                  <th>Net Payout (MoMo)</th>
                  <th>Payout Destination</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals
                  .filter((w) => withdrawalFilter === 'all' || w.status === withdrawalFilter)
                  .map((wth) => (
                    <tr key={wth.id}>
                      <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{wth.id}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{wth.userName || 'Investor'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{wth.userPhone}</div>
                      </td>
                      <td><strong>{formatRwf(wth.amount)}</strong></td>
                      <td style={{ color: 'var(--color-danger)' }}>−{formatRwf(wth.fee)}</td>
                      <td><strong style={{ color: 'var(--color-success)', fontSize: 'var(--font-size-md)' }}>{formatRwf(wth.netPayout)}</strong></td>
                      <td><span className="badge badge-primary">{wth.payoutPhone}</span></td>
                      <td>
                        <span className={`badge ${wth.status === 'COMPLETED' ? 'badge-success' : wth.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}`}>
                          {wth.status}
                        </span>
                      </td>
                      <td>
                        {wth.status === 'PENDING' ? (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => setWithdrawalToApprove(wth)}
                              style={{ fontWeight: 700, padding: '4px 10px' }}
                            >
                              ✓ Pay Out
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setWithdrawalToReject(wth)}
                              style={{ fontWeight: 700, padding: '4px 8px' }}
                            >
                              ✕ Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                            Processed {wth.processedAt ? `(${wth.processedAt.substring(0, 10)})` : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 7: DAILY EARNINGS ENGINE
          ========================================================================= */}
      {activeTab === 'earnings' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Daily Earnings Engine & Distribution Ledger
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Earnings start strictly after VIP approval. Duplicate daily credits are prevented by ledger constraints.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleProcessDailyEarningsClick}
              disabled={processingEarnings}
              style={{ fontWeight: 700 }}
            >
              <Icon name="trendingUp" size={15} />
              {processingEarnings ? 'Distributing...' : 'Process Today’s Daily Yields'}
            </button>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Earning Tx ID</th>
                  <th>Date</th>
                  <th>User ID / Phone</th>
                  <th>Category</th>
                  <th>Amount Credited</th>
                  <th>Status</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {(adminTransactions.filter(t => t.type === 'Daily Earning').length > 0 ? adminTransactions.filter(t => t.type === 'Daily Earning') : [
                  { id: 'tx_earn_901', date: '2026-08-20 04:00', user_id: 'usr_mugisha_01', category: 'earning', amount: 20000, status: 'Completed', description: 'Daily return payout for VIP 5 (Toyota Prado TX Premium)' },
                  { id: 'tx_earn_902', date: '2026-08-20 04:00', user_id: 'usr_keza_02', category: 'earning', amount: 4400, status: 'Completed', description: 'Daily return payout for VIP 3 (Toyota Vanguard AWD)' },
                  { id: 'tx_earn_903', date: '2026-08-20 04:00', user_id: 'usr_eric_03', category: 'earning', amount: 50000, status: 'Completed', description: 'Daily return payout for VIP 7 (Mercedes-Benz E-Class Fleet)' },
                  { id: 'tx_earn_904', date: '2026-08-19 04:00', user_id: 'usr_mugisha_01', category: 'earning', amount: 20000, status: 'Completed', description: 'Daily return payout for VIP 5 (Toyota Prado TX Premium)' }
                ]).map((earn) => (
                  <tr key={earn.id}>
                    <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{earn.id}</strong></td>
                    <td style={{ fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap' }}>{earn.date}</td>
                    <td><strong>{earn.user_id}</strong></td>
                    <td><span className="badge badge-popular">{earn.category}</span></td>
                    <td><strong style={{ color: 'var(--color-success)' }}>+{formatRwf(earn.amount)}</strong></td>
                    <td><span className="badge badge-success">{earn.status}</span></td>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>{earn.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 8: REFERRAL MANAGEMENT (Rules 18, 19, 20)
          ========================================================================= */}
      {activeTab === 'referrals' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* 4 Referral Metrics Cards (Rule 18) */}
          <div className="grid grid-cols-4 gap-6">
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(3, 78, 162, 0.1)', color: 'var(--color-brand-primary)' }}>
                  <Icon name="users" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Total Referrals</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>All registered invites</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 14 }}>
                {adminReferrals.length}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Permanent user links</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>
                  <Icon name="checkCircle" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Qualified / Paid</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>VIP activated</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 14 }}>
                {adminReferrals.filter(r => (r.status || '').toUpperCase() === 'PAID' || (r.status || '').toUpperCase() === 'ELIGIBLE' || r.active_vip_level).length}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>Active investors</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' }}>
                  <Icon name="clock" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Pending VIP</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Awaiting deposit</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-warning)', marginTop: 14 }}>
                {adminReferrals.filter(r => (r.status || '').toUpperCase() === 'PENDING' && !r.active_vip_level).length}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-warning)' }}>No qualifying VIP yet</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(217, 119, 6, 0.1)', color: '#d97706' }}>
                  <Icon name="gift" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Rewards Paid</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Total commission</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: '#d97706', marginTop: 14 }}>
                {formatRwf(adminBonuses?.referralRewardsTotal || platformStats?.referralBonusesPaid || adminReferrals.reduce((acc, r) => acc + (r.reward_amount || 0), 0))}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>Audited ledger payouts</span>
            </div>
          </div>

          {/* Referral Table with Filter & Search */}
          <div className="card">
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                  Referral Network & Commission Ledger
                </h3>
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                  Full record of referral links, eligibility checks, and credited cash rewards.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search phone, name, code..."
                  value={referralSearch}
                  onChange={(e) => setReferralSearch(e.target.value)}
                  style={{ width: 220, fontSize: '12px', padding: '6px 12px' }}
                />
                <select
                  className="form-input"
                  style={{ width: 140, fontSize: '12px', padding: '6px 10px' }}
                  value={referralStatusFilter}
                  onChange={(e) => setReferralStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="PAID">Paid</option>
                  <option value="PENDING">Pending VIP</option>
                  <option value="ELIGIBLE">Eligible</option>
                  <option value="REVERSED">Reversed</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Referrer</th>
                    <th>Code</th>
                    <th>Referred Investor</th>
                    <th>VIP Tier</th>
                    <th>Reward Money</th>
                    <th>Status</th>
                    <th>Dates</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(adminReferrals.filter(r => {
                    const q = referralSearch.toLowerCase();
                    const matchesSearch = !q ||
                      (r.referrer_phone || '').toLowerCase().includes(q) ||
                      (r.referrer_name || '').toLowerCase().includes(q) ||
                      (r.referred_user_phone || '').toLowerCase().includes(q) ||
                      (r.referred_user_name || '').toLowerCase().includes(q) ||
                      (r.referral_code || '').toLowerCase().includes(q);

                    const st = (r.status || 'PENDING').toUpperCase();
                    const matchesStatus = referralStatusFilter === 'all' ||
                      (referralStatusFilter === 'PAID' && (st === 'PAID' || st.includes('ACTIVE'))) ||
                      (referralStatusFilter === 'PENDING' && (st === 'PENDING' || st.includes('PENDING'))) ||
                      st === referralStatusFilter;

                    return matchesSearch && matchesStatus;
                  })).map((ref, idx) => {
                    const st = (ref.status || 'PENDING').toUpperCase();
                    return (
                      <tr key={ref.id || idx}>
                        <td>
                          <strong>{ref.referrer_phone}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{ref.referrer_name || 'Referrer'}</div>
                        </td>
                        <td><span className="badge badge-popular">{ref.referral_code}</span></td>
                        <td>
                          <strong>{ref.referred_user_phone}</strong>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{ref.referred_user_name || 'Referred User'}</div>
                        </td>
                        <td>
                          {ref.active_vip_level ? (
                            <span className="badge badge-success">VIP {ref.active_vip_level}</span>
                          ) : (
                            <span className="badge badge-warning">No VIP</span>
                          )}
                        </td>
                        <td>
                          <strong style={{ color: '#d97706' }}>
                            {ref.reward_amount ? `+${formatRwf(ref.reward_amount)}` : '0 RWF'}
                          </strong>
                        </td>
                        <td>
                          <span className={`badge ${st === 'PAID' || st.includes('ACTIVE') ? 'badge-success' : st === 'REVERSED' || st === 'REJECTED' ? 'badge-danger' : st === 'ELIGIBLE' ? 'badge-primary' : 'badge-warning'}`}>
                            {st === 'PAID' ? 'PAID' : st === 'PENDING' ? 'PENDING' : st}
                          </span>
                        </td>
                        <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                          <div>Joined: {ref.joined_date || 'N/A'}</div>
                          {ref.paid_at && <div style={{ color: 'var(--color-success)' }}>Paid: {ref.paid_at}</div>}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '11px', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            onClick={() => {
                              setEditingReferral(ref);
                              setReferralEditForm({
                                status: ref.status === 'PAID' ? 'PAID' : 'PAID',
                                reward_amount: ref.reward_amount || (ref.active_vip_level ? (vipPackages.find(v => v.level === ref.active_vip_level)?.referralBonus || 10000) : 2500),
                                reason: 'Administrative verification & reward payout'
                              });
                            }}
                          >
                            <Icon name="settings" size={12} /> Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* VIP Referral Reward Money Configuration Schedule (Rules 8 & 19) */}
          <div className="card">
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                  VIP Referral Reward Configuration Schedule
                </h3>
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                  Set the exact cash reward distributed to referrers when a referred investor activates each VIP level.
                </p>
              </div>
              <span className="badge badge-popular">Admin Configured</span>
            </div>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>VIP Tier</th>
                    <th>Investment Requirement</th>
                    <th>Daily Net Return</th>
                    <th>Configured Referral Cash Reward</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {vipPackages.map((vip) => (
                    <tr key={vip.id}>
                      <td>
                        <strong>VIP {vip.level}</strong> — {vip.name}
                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{vip.tier}</div>
                      </td>
                      <td><strong>{formatRwf(vip.investment)}</strong></td>
                      <td style={{ color: 'var(--color-success)', fontWeight: 600 }}>+{formatRwf(vip.netDailyIncome || vip.dailyEarning * 0.8)} / day</td>
                      <td>
                        <strong style={{ color: '#d97706', fontSize: 'var(--font-size-md)' }}>
                          +{formatRwf(vip.referralBonus || vip.referral_bonus)}
                        </strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            const newAmount = prompt(`Enter new referral reward amount for VIP ${vip.level} (${vip.name}) in RWF:`, vip.referralBonus || vip.referral_bonus);
                            if (newAmount !== null && !isNaN(Number(newAmount)) && Number(newAmount) >= 0) {
                              handleUpdateVipReferralBonus(vip.level, Number(newAmount));
                            }
                          }}
                          style={{ fontSize: '11px', padding: '4px 10px' }}
                        >
                          ✏️ Edit Reward
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 9: BONUSES
          ========================================================================= */}
      {activeTab === 'bonuses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="grid grid-cols-3 gap-6">
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(3, 78, 162, 0.1)', color: 'var(--color-brand-primary)' }}>
                  <Icon name="gift" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Welcome Bonus</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Awarded upon registration</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 14 }}>
                {formatRwf(adminBonuses?.welcomeBonus || settings.welcomeBonus || 500)}
              </div>
              <div style={{ marginTop: 10, fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                Total Distributed: <strong>{formatRwf(adminBonuses?.welcomeBonusesTotal || 625000)}</strong>
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>
                  <Icon name="checkCircle" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Daily Check-In</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Claimable once per 24 hours</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 14 }}>
                +{formatRwf(adminBonuses?.dailyCheckInBonus || settings.dailyCheckInBonus || 100)}
              </div>
              <div style={{ marginTop: 10, fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                Total Distributed: <strong>{formatRwf(adminBonuses?.dailyCheckInsTotal || 248000)}</strong>
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 8, backgroundColor: 'rgba(217, 119, 6, 0.1)', color: '#d97706' }}>
                  <Icon name="share2" size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800 }}>Referral Rewards</h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Paid on friend VIP activation</span>
                </div>
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: '#d97706', marginTop: 14 }}>
                Tiered (2,500 – 100,000 RWF)
              </div>
              <div style={{ marginTop: 10, fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                Total Distributed: <strong>{formatRwf(adminBonuses?.referralRewardsTotal || 14500000)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 10: TRANSACTIONS LEDGER
          ========================================================================= */}
      {activeTab === 'transactions' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Platform Master Transaction Ledger
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Immutable record of every credit, debit, VIP activation, daily earning, withdrawal, and balance adjustment
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search Tx ID, user, desc..."
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                style={{ width: 220, padding: '6px 10px', fontSize: '12px' }}
              />

              <select
                className="form-select"
                value={txCategoryFilter}
                onChange={(e) => setTxCategoryFilter(e.target.value)}
                style={{ width: 140, padding: '6px 10px', fontSize: '12px' }}
              >
                <option value="all">All Categories</option>
                <option value="earning">Daily Earning</option>
                <option value="withdrawal">Withdrawal</option>
                <option value="referral">Referral Bonus</option>
                <option value="deposit">Deposit/VIP</option>
                <option value="bonus">Bonus</option>
                <option value="adjustment">Adjustment</option>
              </select>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Timestamp</th>
                  <th>User ID</th>
                  <th>Type</th>
                  <th>Direction</th>
                  <th>Amount</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {(adminTransactions.length > 0 ? adminTransactions : [
                  { id: 'tx_501', date: '2026-08-20 04:00', user_id: 'usr_mugisha_01', type: 'Daily Earning', category: 'earning', direction: 'credit', amount: 20000, fee: 5000, status: 'Completed', description: 'VIP 5 Daily Return distribution' },
                  { id: 'tx_502', date: '2026-08-19 16:15', user_id: 'usr_mugisha_01', type: 'Withdrawal', category: 'withdrawal', direction: 'debit', amount: -50000, fee: 10000, status: 'Completed', description: 'MTN MoMo Payout (+250788123456)' },
                  { id: 'tx_503', date: '2026-08-18 11:20', user_id: 'usr_mugisha_01', type: 'Referral Bonus', category: 'referral', direction: 'credit', amount: 10000, fee: 0, status: 'Completed', description: 'Bonus for friend VIP 5 activation (Keza)' },
                  { id: 'tx_504', date: '2026-08-18 09:00', user_id: 'usr_mugisha_01', type: 'Daily Check-in', category: 'bonus', direction: 'credit', amount: 100, fee: 0, status: 'Completed', description: 'Day 5 Streak Check-in Reward' },
                  { id: 'tx_505', date: '2026-08-01 10:00', user_id: 'usr_mugisha_01', type: 'VIP Activation', category: 'deposit', direction: 'debit', amount: -100000, fee: 0, status: 'Completed', description: 'VIP 5 Toyota Prado Fleet activation' }
                ])
                  .filter((t) => {
                    if (txCategoryFilter !== 'all' && t.category !== txCategoryFilter) return false;
                    if (txSearch) {
                      const q = txSearch.toLowerCase();
                      return t.id.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q) || (t.user_id || '').toLowerCase().includes(q);
                    }
                    return true;
                  })
                  .map((t) => (
                    <tr key={t.id}>
                      <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{t.id}</strong></td>
                      <td style={{ fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap' }}>{t.date}</td>
                      <td><strong>{t.user_id}</strong></td>
                      <td><span className="badge badge-popular">{t.type}</span></td>
                      <td>
                        <span className={`badge ${t.direction === 'credit' ? 'badge-success' : 'badge-danger'}`}>
                          {t.direction?.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: t.amount > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                          {t.amount > 0 ? '+' : ''}{formatRwf(t.amount)}
                        </strong>
                      </td>
                      <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{formatRwf(t.fee || 0)}</td>
                      <td><span className="badge badge-success">{t.status}</span></td>
                      <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', maxWidth: 260 }}>{t.description}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 11: REPORTS
          ========================================================================= */}
      {activeTab === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="grid grid-cols-2 gap-6">
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)', marginBottom: 14 }}>
                Platform Financial Statement (RWF)
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--font-size-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6, borderBottom: '1px solid var(--color-border-default)' }}>
                  <span>(+) Total Approved Deposit Inflows:</span>
                  <strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(platformStats?.totalInvestments || 142650000)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6, borderBottom: '1px solid var(--color-border-default)' }}>
                  <span>(+) Withdrawal Service Fees Retained:</span>
                  <strong style={{ color: 'var(--color-success)' }}>{formatRwf(platformStats?.withdrawalFees || 9784000)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6, borderBottom: '1px solid var(--color-border-default)' }}>
                  <span>(−) Completed Withdrawal Payouts:</span>
                  <strong style={{ color: 'var(--color-danger)' }}>−{formatRwf(platformStats?.totalWithdrawals || 48920000)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6, borderBottom: '1px solid var(--color-border-default)' }}>
                  <span>(−) Referral Commissions Paid:</span>
                  <strong style={{ color: '#d97706' }}>−{formatRwf(platformStats?.referralBonusesPaid || 14500000)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 6, borderBottom: '1px solid var(--color-border-default)' }}>
                  <span>(−) Registration Welcome Gifts:</span>
                  <strong style={{ color: 'var(--color-text-dark)' }}>−{formatRwf(platformStats?.welcomeBonusesPaid || 625000)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, fontSize: 'var(--font-size-md)', backgroundColor: 'var(--color-surface-muted)', padding: 12, borderRadius: 6 }}>
                  <span><strong>(=) Net Platform Result:</strong></span>
                  <strong style={{ color: 'var(--color-brand-primary)', fontSize: 'var(--font-size-lg)' }}>
                    {formatRwf(platformStats?.netPlatformResult || 34150000)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)', marginBottom: 14 }}>
                VIP Fleet Allocation Distribution
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {vipPackages.map(vip => (
                  <div key={vip.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--font-size-xs)' }}>
                    <span><strong>VIP {vip.level}</strong> — {vip.vehicleName}</span>
                    <span className="badge badge-popular">{vip.activeCount || 20} Active Pools</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 12: NOTIFICATIONS BROADCAST
          ========================================================================= */}
      {activeTab === 'notifications' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                System Notification Broadcast Center
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Send global or targeted announcements directly to user dashboards
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowBroadcastModal(true)}
              style={{ fontWeight: 700 }}
            >
              + Send New Announcement
            </button>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Announcement Title</th>
                  <th>Message Body</th>
                  <th>Target Audience</th>
                  <th>Date Sent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(notifications.length > 0 ? notifications : [
                  { id: 'notif_1', title: 'Daily Withdrawals Window Active', message: 'Daily withdrawal disbursements are processed between 08:00 AM and 06:00 PM CAT.', audience: 'All Users', created_at: '2026-08-20 00:00', status: 'SENT' },
                  { id: 'notif_2', title: 'VIP 10 Flagship Allocation Open', message: 'New Range Rover Autobiography fleet units are now open for institutional pooling.', audience: 'Active VIP Users', created_at: '2026-08-15 10:00', status: 'SENT' }
                ]).map((notif, idx) => (
                  <tr key={notif.id || idx}>
                    <td><strong>{notif.title}</strong></td>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', maxWidth: 350 }}>{notif.message}</td>
                    <td><span className="badge badge-primary">{notif.audience}</span></td>
                    <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{notif.created_at}</td>
                    <td><span className="badge badge-success">{notif.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 13: SYSTEM SETTINGS
          ========================================================================= */}
      {activeTab === 'settings' && (
        <div className="card" style={{ maxWidth: 800 }}>
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              System & Payment Configuration
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Changes made here are recorded in the audit trail and enforced platform-wide
            </p>
          </div>

          <div className="card-body">
            <form onSubmit={handleSaveSettings}>
              <div className="grid grid-cols-2 gap-6">
                <div className="form-group">
                  <label className="form-label" htmlFor="cfg-minwth">
                    Minimum Withdrawal Amount (RWF)
                  </label>
                  <input
                    id="cfg-minwth"
                    type="number"
                    className="form-input"
                    value={settingsForm.minimumWithdrawal}
                    onChange={(e) => setSettingsForm({ ...settingsForm, minimumWithdrawal: e.target.value })}
                  />
                  <span className="form-hint">Default: 2,000 RWF (Enforced on backend and frontend)</span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cfg-fee">
                    Withdrawal Service Fee (%)
                  </label>
                  <input
                    id="cfg-fee"
                    type="number"
                    className="form-input"
                    value={settingsForm.withdrawalFeePercent}
                    onChange={(e) => setSettingsForm({ ...settingsForm, withdrawalFeePercent: e.target.value })}
                  />
                  <span className="form-hint">Default: 20%</span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cfg-checkin">
                    Daily Check-in Bonus (RWF)
                  </label>
                  <input
                    id="cfg-checkin"
                    type="number"
                    className="form-input"
                    value={settingsForm.dailyCheckInBonus}
                    onChange={(e) => setSettingsForm({ ...settingsForm, dailyCheckInBonus: e.target.value })}
                  />
                  <span className="form-hint">Default: 100 RWF</span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cfg-welcome">
                    Registration Welcome Bonus (RWF)
                  </label>
                  <input
                    id="cfg-welcome"
                    type="number"
                    className="form-input"
                    value={settingsForm.welcomeBonus}
                    onChange={(e) => setSettingsForm({ ...settingsForm, welcomeBonus: e.target.value })}
                  />
                  <span className="form-hint">Default: 500 RWF</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label form-label-required" htmlFor="cfg-paynum">
                  Official MoMo Payment Phone Number (Apex Portal Number)
                </label>
                <input
                  id="cfg-paynum"
                  type="text"
                  className="form-input"
                  value={settingsForm.paymentNumber}
                  onChange={(e) => setSettingsForm({ ...settingsForm, paymentNumber: e.target.value })}
                />
                <span className="form-hint">Configured: 0792946680 / 0788459900</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cfg-payname">
                  Payment Account Name
                </label>
                <input
                  id="cfg-payname"
                  type="text"
                  className="form-input"
                  value={settingsForm.paymentAccountName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, paymentAccountName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cfg-instructions">
                  Payment Instructions Displayed to User on Deposit
                </label>
                <textarea
                  id="cfg-instructions"
                  className="form-textarea"
                  rows="3"
                  value={settingsForm.paymentInstructions}
                  onChange={(e) => setSettingsForm({ ...settingsForm, paymentInstructions: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ fontWeight: 800 }}>
                SAVE SYSTEM SETTINGS
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 14: ADMIN MANAGEMENT
          ========================================================================= */}
      {activeTab === 'admins' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Administrator Accounts & Role-Based Access
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Roles: Super Admin, Finance Admin, Support Admin, Content Admin, Auditor
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowCreateAdminModal(true)}
              style={{ fontWeight: 700 }}
            >
              + Add New Administrator
            </button>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Admin Name</th>
                  <th>Phone Identifier</th>
                  <th>Assigned Role</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(administrators.length > 0 ? administrators : [
                  { id: 'adm_1', full_name: 'Super Administrator', phone: '+250792946680', role: 'super_admin', status: 'active' },
                  { id: 'adm_2', full_name: 'System Administrator', phone: '+250788459900', role: 'admin', status: 'active' },
                  { id: 'adm_3', full_name: 'Finance Desk', phone: '+250788001122', role: 'finance_admin', status: 'active' }
                ]).map((adm) => (
                  <tr key={adm.id}>
                    <td><strong>{adm.full_name}</strong></td>
                    <td>{adm.phone}</td>
                    <td>
                      <span className={`badge ${adm.role === 'super_admin' ? 'badge-hot' : 'badge-popular'}`}>
                        {adm.role?.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${adm.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                        {adm.status?.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          const newRole = prompt('Enter new role (super_admin, admin, finance_admin, support_admin, auditor):', adm.role);
                          if (newRole) updateAdministrator(adm.id, { role: newRole });
                        }}
                        style={{ fontWeight: 600, padding: '4px 8px' }}
                      >
                        Edit Role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 15: AUDIT LOGS
          ========================================================================= */}
      {activeTab === 'audits' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Immutable Audit Trail (`admin_audit_logs`)
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Every financial modification, approval, suspension, and settings change is cryptographically logged
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search actions, IDs..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                style={{ width: 220, padding: '6px 10px', fontSize: '12px' }}
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Administrator</th>
                  <th>Action Code</th>
                  <th>Entity Type</th>
                  <th>Entity Reference</th>
                  <th>Old State</th>
                  <th>New State</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs
                  .filter((log) => {
                    if (auditSearch) {
                      const q = auditSearch.toLowerCase();
                      return (log.action || '').toLowerCase().includes(q) || (log.entityId || '').toLowerCase().includes(q) || (log.newValue || '').toLowerCase().includes(q);
                    }
                    return true;
                  })
                  .map((log) => (
                    <tr key={log.id}>
                      <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{log.id}</strong></td>
                      <td><strong>{log.adminName || log.admin_name || 'Admin'}</strong></td>
                      <td><span className="badge badge-primary">{log.action}</span></td>
                      <td>{log.entityType || log.entity_type}</td>
                      <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{log.entityId || log.entity_id}</td>
                      <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-danger)' }}>{log.oldValue || log.old_value}</td>
                      <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)', fontWeight: 600 }}>{log.newValue || log.new_value}</td>
                      <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>{log.timestamp}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 1: USER DETAILS PROFILE DRAWER
          ========================================================================= */}
      {selectedUserDetail && (
        <div className="modal-backdrop" onClick={() => setSelectedUserDetail(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 760, maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge badge-popular">USER PROFILE</span>
                <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, marginTop: 4 }}>
                  {selectedUserDetail.user.fullName} ({selectedUserDetail.user.phone})
                </h3>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedUserDetail(null)}
              >
                ✕
              </button>
            </div>

            <div className="card-body">
              {/* Profile Top Stats Banner */}
              <div className="grid grid-cols-4 gap-4" style={{ marginBottom: 20 }}>
                <div style={{ padding: 12, backgroundColor: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Wallet Balance</span>
                  <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 2 }}>
                    {formatRwf(selectedUserDetail.user.walletBalance)}
                  </div>
                </div>
                <div style={{ padding: 12, backgroundColor: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Active VIP Tier</span>
                  <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-success)', marginTop: 2 }}>
                    {selectedUserDetail.user.activeVipLevel ? `VIP ${selectedUserDetail.user.activeVipLevel}` : 'None'}
                  </div>
                </div>
                <div style={{ padding: 12, backgroundColor: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Daily Earnings</span>
                  <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-success)', marginTop: 2 }}>
                    {formatRwf(selectedUserDetail.financial_summary?.daily_earnings || 0)}
                  </div>
                </div>
                <div style={{ padding: 12, backgroundColor: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Referral Earnings</span>
                  <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: '#d97706', marginTop: 2 }}>
                    {formatRwf(selectedUserDetail.financial_summary?.referral_earnings || 0)}
                  </div>
                </div>
              </div>

              {/* Sub-tab Navigation */}
              <div style={{ display: 'flex', gap: 6, borderBottom: '1px solid var(--color-border-default)', paddingBottom: 8, marginBottom: 16 }}>
                {[
                  { id: 'overview', label: 'User Info' },
                  { id: 'transactions', label: `Transactions (${selectedUserDetail.transactions?.length || 0})` },
                  { id: 'deposits', label: `Deposits (${selectedUserDetail.deposits?.length || 0})` },
                  { id: 'withdrawals', label: `Withdrawals (${selectedUserDetail.withdrawals?.length || 0})` },
                  { id: 'referrals', label: `Referrals (${selectedUserDetail.referrals?.length || 0})` },
                  { id: 'notes', label: `Admin Notes (${selectedUserDetail.admin_notes?.length || 0})` }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`btn btn-sm ${userDetailTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setUserDetailTab(tab.id)}
                    style={{ fontSize: '11.5px', fontWeight: 600 }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Overview */}
              {userDetailTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--font-size-sm)' }}>
                  <div><strong>Phone:</strong> {selectedUserDetail.user.phone}</div>
                  <div><strong>Account Status:</strong> <span className={`badge ${selectedUserDetail.user.status === 'active' ? 'badge-success' : 'badge-danger'}`}>{selectedUserDetail.user.status?.toUpperCase()}</span></div>
                  <div><strong>Registration Date:</strong> {selectedUserDetail.user.createdAt ? selectedUserDetail.user.createdAt.substring(0, 10) : '2026-08-01'}</div>
                  <div><strong>Referral Code:</strong> {selectedUserDetail.user.referralCode}</div>
                  <div><strong>Referred By:</strong> {selectedUserDetail.user.referredBy || 'None (Direct registration)'}</div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setAdjustModalUser(selectedUserDetail.user)}
                      style={{ fontWeight: 600 }}
                    >
                      ± Adjust Balance
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${selectedUserDetail.user.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => setUserToSuspend(selectedUserDetail.user)}
                      style={{ fontWeight: 600 }}
                    >
                      {selectedUserDetail.user.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: Transactions */}
              {userDetailTab === 'transactions' && (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr><th>Date</th><th>Type</th><th>Amount</th><th>Status</th><th>Description</th></tr>
                    </thead>
                    <tbody>
                      {(selectedUserDetail.transactions || []).map(t => (
                        <tr key={t.id}>
                          <td style={{ fontSize: '11px' }}>{t.date}</td>
                          <td><span className="badge badge-popular">{t.type}</span></td>
                          <td><strong>{t.amount > 0 ? '+' : ''}{formatRwf(t.amount)}</strong></td>
                          <td><span className="badge badge-success">{t.status}</span></td>
                          <td style={{ fontSize: '11px' }}>{t.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 3: Deposits */}
              {userDetailTab === 'deposits' && (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr><th>VIP</th><th>Amount</th><th>Status</th><th>Date</th><th>Proof</th></tr>
                    </thead>
                    <tbody>
                      {(selectedUserDetail.deposits || []).map(d => (
                        <tr key={d.id}>
                          <td>VIP {d.vipLevel || d.vip_level}</td>
                          <td><strong>{formatRwf(d.amount)}</strong></td>
                          <td><span className="badge badge-success">{d.status}</span></td>
                          <td style={{ fontSize: '11px' }}>{d.submittedAt || d.submitted_at}</td>
                          <td style={{ fontSize: '11px', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.paymentMessage || d.payment_message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 4: Withdrawals */}
              {userDetailTab === 'withdrawals' && (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr><th>Amount</th><th>Fee</th><th>Net Payout</th><th>Phone</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {(selectedUserDetail.withdrawals || []).map(w => (
                        <tr key={w.id}>
                          <td><strong>{formatRwf(w.amount)}</strong></td>
                          <td style={{ color: 'var(--color-danger)' }}>−{formatRwf(w.fee)}</td>
                          <td><strong style={{ color: 'var(--color-success)' }}>{formatRwf(w.netPayout || w.net_payout)}</strong></td>
                          <td>{w.payoutPhone || w.payout_phone}</td>
                          <td><span className="badge badge-success">{w.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 5: Referrals */}
              {userDetailTab === 'referrals' && (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr><th>Referred Friend</th><th>Phone</th><th>VIP Level</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {(selectedUserDetail.referrals || []).map(r => (
                        <tr key={r.id}>
                          <td><strong>{r.fullName || r.full_name}</strong></td>
                          <td>{r.phone}</td>
                          <td>{r.activeVipLevel ? `VIP ${r.activeVipLevel}` : 'None'}</td>
                          <td><span className="badge badge-success">{r.status || 'Active'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 6: Admin Notes */}
              {userDetailTab === 'notes' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <form onSubmit={handleAddNoteSubmit} style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Add an administrative note..."
                      value={newAdminNote}
                      onChange={(e) => setNewAdminNote(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-primary btn-sm" style={{ fontWeight: 700 }}>
                      Add Note
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(selectedUserDetail.admin_notes || []).map((note, idx) => (
                      <div key={note.id || idx} style={{ padding: 10, backgroundColor: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0', fontSize: 'var(--font-size-xs)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', marginBottom: 2 }}>
                          <span>Author: <strong>{note.author}</strong></span>
                          <span>{note.created_at}</span>
                        </div>
                        <div style={{ color: 'var(--color-text-dark)', fontWeight: 600 }}>{note.note}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONFIRMATION MODAL: APPROVE DEPOSIT
          ========================================================================= */}
      {depositToApprove && (
        <div className="modal-backdrop" onClick={() => setDepositToApprove(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Approve Deposit & Activate VIP?</h3>
            </div>
            <div className="card-body">
              <p style={{ fontSize: 'var(--font-size-sm)', marginBottom: 12 }}>
                You are about to verify and approve payment for:
              </p>
              <div style={{ padding: 12, backgroundColor: '#f8fafc', borderRadius: 6, marginBottom: 14, fontSize: 'var(--font-size-xs)' }}>
                <div>User: <strong>{depositToApprove.userName} ({depositToApprove.userPhone})</strong></div>
                <div>Amount: <strong>{formatRwf(depositToApprove.amount)}</strong></div>
                <div>VIP Tier: <strong>VIP {depositToApprove.vipLevel}</strong></div>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginBottom: 16 }}>
                ✓ This action will atomically activate the VIP on the user account, start the daily earning schedule, credit eligible referral bonuses, and record an immutable audit log.
              </p>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={handleConfirmDepositApproval}
                  style={{ flex: 1, fontWeight: 700 }}
                >
                  Confirm Approval
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setDepositToApprove(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONFIRMATION MODAL: REJECT DEPOSIT
          ========================================================================= */}
      {depositToReject && (
        <div className="modal-backdrop" onClick={() => setDepositToReject(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Reject Deposit Request</h3>
            </div>
            <div className="card-body">
              <p style={{ fontSize: 'var(--font-size-sm)', marginBottom: 10 }}>
                Please provide a mandatory reason for rejecting this deposit:
              </p>

              <div className="form-group">
                <select
                  className="form-select"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  style={{ marginBottom: 8 }}
                >
                  <option value="Payment SMS transaction ID does not match telecom record">Payment SMS transaction ID does not match telecom record</option>
                  <option value="Incorrect payment amount received">Incorrect payment amount received</option>
                  <option value="Duplicate transaction ID already claimed">Duplicate transaction ID already claimed</option>
                  <option value="Payment evidence could not be verified on MoMo statement">Payment evidence could not be verified on MoMo statement</option>
                  <option value="Other">Other</option>
                </select>
                {rejectionReason === 'Other' && (
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Specify rejection reason..."
                    onChange={(e) => setRejectionReason(e.target.value)}
                    required
                  />
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDepositRejection}
                  style={{ flex: 1, fontWeight: 700 }}
                >
                  Confirm Rejection
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setDepositToReject(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONFIRMATION MODAL: APPROVE WITHDRAWAL
          ========================================================================= */}
      {withdrawalToApprove && (
        <div className="modal-backdrop" onClick={() => setWithdrawalToApprove(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Confirm Cash Disbursement</h3>
            </div>
            <div className="card-body">
              <div style={{ padding: 12, backgroundColor: '#f8fafc', borderRadius: 6, marginBottom: 14, fontSize: 'var(--font-size-xs)' }}>
                <div>User: <strong>{withdrawalToApprove.userName} ({withdrawalToApprove.userPhone})</strong></div>
                <div>Requested Amount: <strong>{formatRwf(withdrawalToApprove.amount)}</strong></div>
                <div>Platform Fee (20%): <strong style={{ color: 'var(--color-danger)' }}>−{formatRwf(withdrawalToApprove.fee)}</strong></div>
                <div>Net Payout to MoMo: <strong style={{ color: 'var(--color-success)', fontSize: '13px' }}>{formatRwf(withdrawalToApprove.netPayout)}</strong></div>
                <div>Destination Phone: <strong>{withdrawalToApprove.payoutPhone}</strong></div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={handleConfirmWithdrawalApproval}
                  style={{ flex: 1, fontWeight: 700 }}
                >
                  Confirm Payout Disbursed
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setWithdrawalToApprove(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONFIRMATION MODAL: REJECT WITHDRAWAL
          ========================================================================= */}
      {withdrawalToReject && (
        <div className="modal-backdrop" onClick={() => setWithdrawalToReject(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Reject Withdrawal & Refund Balance</h3>
            </div>
            <div className="card-body">
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginBottom: 12 }}>
                Rejecting this request will immediately refund <strong>{formatRwf(withdrawalToReject.amount)}</strong> back to the investor wallet.
              </p>

              <div className="form-group">
                <label className="form-label form-label-required">Rejection Reason</label>
                <input
                  type="text"
                  className="form-input"
                  value={withdrawalRejectReason}
                  onChange={(e) => setWithdrawalRejectReason(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmWithdrawalRejection}
                  style={{ flex: 1, fontWeight: 700 }}
                >
                  Confirm Rejection & Refund
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setWithdrawalToReject(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CONFIRMATION MODAL: SUSPEND / REACTIVATE USER
          ========================================================================= */}
      {userToSuspend && (
        <div className="modal-backdrop" onClick={() => setUserToSuspend(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>
                {userToSuspend.status === 'active' ? 'Suspend Account?' : 'Reactivate Account?'}
              </h3>
            </div>
            <div className="card-body">
              <p style={{ fontSize: 'var(--font-size-sm)', marginBottom: 10 }}>
                User: <strong>{userToSuspend.fullName} ({userToSuspend.phone})</strong>
              </p>
              <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginBottom: 14 }}>
                Account suspension blocks logins and withdrawals while safely preserving all financial transactions and balances intact.
              </p>

              <div className="form-group">
                <label className="form-label">Administrative Reason</label>
                <input
                  type="text"
                  className="form-input"
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className={`btn ${userToSuspend.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                  onClick={handleConfirmUserStatusToggle}
                  style={{ flex: 1, fontWeight: 700 }}
                >
                  {userToSuspend.status === 'active' ? 'Confirm Suspension' : 'Confirm Reactivation'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setUserToSuspend(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: BALANCE ADJUSTMENT
          ========================================================================= */}
      {adjustModalUser && (
        <div className="modal-backdrop" onClick={() => setAdjustModalUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>
                Adjust Balance for {adjustModalUser.fullName}
              </h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleBalanceAdjustment}>
                <div className="form-group">
                  <label className="form-label">Adjustment Amount (RWF, use - for deduction)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 50000 or -20000"
                    required
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label form-label-required">Mandatory Audit Reason</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Manual deposit reconciliation #8942"
                    required
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Apply Adjustment
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setAdjustModalUser(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CREATE VIP PACKAGE
          ========================================================================= */}
      {showCreateVipModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateVipModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Create New VIP Plan</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreateVipSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">VIP Plan Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. VIP 11 — Apex Premier"
                      value={vipForm.name}
                      onChange={(e) => setVipForm({ ...vipForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">VIP Level (Number)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={vipForm.level}
                      onChange={(e) => setVipForm({ ...vipForm, level: Number(e.target.value) })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Investment Amount (RWF)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={vipForm.investment}
                      onChange={(e) => setVipForm({ ...vipForm, investment: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Daily Income (RWF)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={vipForm.daily_earning}
                      onChange={(e) => setVipForm({ ...vipForm, daily_earning: Number(e.target.value) })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Duration (Days)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={vipForm.duration_days}
                      onChange={(e) => setVipForm({ ...vipForm, duration_days: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Referral Reward (RWF)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={vipForm.referral_bonus}
                      onChange={(e) => setVipForm({ ...vipForm, referral_bonus: Number(e.target.value) })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Vehicle Fleet Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. BMW X7 Diplomatic Fleet"
                    value={vipForm.vehicle_name}
                    onChange={(e) => setVipForm({ ...vipForm, vehicle_name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Vehicle Image URL</label>
                  <input
                    type="text"
                    className="form-input"
                    value={vipForm.image}
                    onChange={(e) => setVipForm({ ...vipForm, image: e.target.value })}
                    required
                  />
                </div>

                {/* Calculation preview */}
                <div style={{ padding: 12, backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, marginBottom: 16, fontSize: '11.5px' }}>
                  <strong>Calculation Preview:</strong>
                  <div>• Daily Fee (20%): <strong>{formatRwf(Math.round(vipForm.daily_earning * 0.2))}</strong></div>
                  <div>• Net Daily Income: <strong>{formatRwf(Math.round(vipForm.daily_earning * 0.8))}</strong></div>
                  <div>• Total Return (Daily Income × {vipForm.duration_days} Days): <strong>{formatRwf(vipForm.daily_earning * vipForm.duration_days)}</strong></div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Save VIP Plan
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateVipModal(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: EDIT VIP PACKAGE
          ========================================================================= */}
      {editingVip && (
        <div className="modal-backdrop" onClick={() => setEditingVip(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Edit VIP {editingVip.level} Tier</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleUpdateVipSubmit}>
                <div className="form-group">
                  <label className="form-label">Investment Amount (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingVip.investment}
                    onChange={(e) => setEditingVip({ ...editingVip, investment: Number(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Daily Income (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingVip.dailyEarning || editingVip.daily_earning}
                    onChange={(e) => setEditingVip({ ...editingVip, daily_earning: Number(e.target.value), dailyEarning: Number(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Referral Reward (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingVip.referralBonus || editingVip.referral_bonus}
                    onChange={(e) => setEditingVip({ ...editingVip, referral_bonus: Number(e.target.value), referralBonus: Number(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Fleet Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingVip.vehicleName || editingVip.vehicle_name}
                    onChange={(e) => setEditingVip({ ...editingVip, vehicle_name: e.target.value, vehicleName: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Save Changes
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingVip(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CREATE VEHICLE RECORD
          ========================================================================= */}
      {showCreateVehicleModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateVehicleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Add Vehicle Fleet Asset</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreateVehicleSubmit}>
                <div className="form-group">
                  <label className="form-label">Vehicle Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Toyota Prado TX Premium"
                    value={vehicleForm.name}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Corporate Rental Pool"
                    value={vehicleForm.category}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, category: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input
                    type="text"
                    className="form-input"
                    value={vehicleForm.image}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, image: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Fleet Description</label>
                  <textarea
                    className="form-textarea"
                    rows="2"
                    value={vehicleForm.description}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, description: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Save Vehicle Record
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateVehicleModal(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: EDIT VEHICLE RECORD
          ========================================================================= */}
      {editingVehicle && (
        <div className="modal-backdrop" onClick={() => setEditingVehicle(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Edit Fleet Asset</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleUpdateVehicleSubmit}>
                <div className="form-group">
                  <label className="form-label">Vehicle Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingVehicle.name}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingVehicle.category}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, category: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingVehicle.image}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, image: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Save Changes
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingVehicle(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: BROADCAST NOTIFICATION
          ========================================================================= */}
      {showBroadcastModal && (
        <div className="modal-backdrop" onClick={() => setShowBroadcastModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Broadcast System Notification</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleBroadcastSubmit}>
                <div className="form-group">
                  <label className="form-label">Announcement Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Scheduled System Maintenance"
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Message Content</label>
                  <textarea
                    className="form-textarea"
                    rows="3"
                    placeholder="Enter announcement text visible to users..."
                    value={broadcastForm.message}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Audience</label>
                  <select
                    className="form-select"
                    value={broadcastForm.audience}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, audience: e.target.value })}
                  >
                    <option value="all">All Users</option>
                    <option value="active_vips">Active VIP Investors Only</option>
                    <option value="specific_vip">Specific VIP Tier</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Broadcast Announcement
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowBroadcastModal(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CREATE ADMINISTRATOR
          ========================================================================= */}
      {showCreateAdminModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateAdminModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Create Administrator Account</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreateAdminSubmit}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Finance Officer"
                    value={adminForm.full_name}
                    onChange={(e) => setAdminForm({ ...adminForm, full_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number (Rwandan)</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="079XXXXXXX"
                    value={adminForm.phone}
                    onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••••••"
                    value={adminForm.password}
                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={adminForm.role}
                    onChange={(e) => setAdminForm({ ...adminForm, role: e.target.value })}
                  >
                    <option value="super_admin">Super Admin (Full Access)</option>
                    <option value="finance_admin">Finance Admin (Deposits, Withdrawals, Tx)</option>
                    <option value="support_admin">Support Admin (Users, Notes, Queries)</option>
                    <option value="content_admin">Content Admin (VIPs, Vehicles, Notifications)</option>
                    <option value="auditor">Auditor (Read-only Audit Logs & Reports)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Create Administrator
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateAdminModal(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: MANAGE & ADJUST REFERRAL REWARD
          ========================================================================= */}
      {editingReferral && (
        <div className="modal-backdrop" onClick={() => setEditingReferral(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Manage Referral Reward</h3>
            </div>
            <div className="card-body">
              <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: 'var(--color-surface-muted)', marginBottom: 16, fontSize: 'var(--font-size-xs)' }}>
                <div><strong>Referrer:</strong> {editingReferral.referrer_name} ({editingReferral.referrer_phone})</div>
                <div style={{ marginTop: 4 }}><strong>Referred Investor:</strong> {editingReferral.referred_user_name} ({editingReferral.referred_user_phone})</div>
                <div style={{ marginTop: 4 }}><strong>Referral Code:</strong> <span className="badge badge-popular">{editingReferral.referral_code}</span></div>
                <div style={{ marginTop: 4 }}><strong>Current VIP:</strong> {editingReferral.active_vip_level ? `VIP ${editingReferral.active_vip_level}` : 'No Active VIP'}</div>
              </div>

              <form onSubmit={handleSaveReferralAdjustment}>
                <div className="form-group">
                  <label className="form-label">Referral Reward Status</label>
                  <select
                    className="form-select"
                    value={referralEditForm.status}
                    onChange={(e) => setReferralEditForm({ ...referralEditForm, status: e.target.value })}
                  >
                    <option value="PAID">PAID (Credit cash reward to referrer wallet)</option>
                    <option value="ELIGIBLE">ELIGIBLE (Approved, ready for payout)</option>
                    <option value="PENDING">PENDING (Awaiting qualifying deposit)</option>
                    <option value="REVERSED">REVERSED (Debit back paid reward from wallet)</option>
                    <option value="REJECTED">REJECTED (Ineligible referral)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Reward Amount (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={referralEditForm.reward_amount}
                    onChange={(e) => setReferralEditForm({ ...referralEditForm, reward_amount: e.target.value })}
                    required
                  />
                  <span className="form-hint">Standard rewards range from 2,500 RWF (VIP 1) to 100,000 RWF (VIP 10)</span>
                </div>

                <div className="form-group">
                  <label className="form-label form-label-required">Mandatory Audit Reason</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Verified payment confirmation & manual VIP reward payout"
                    value={referralEditForm.reason}
                    onChange={(e) => setReferralEditForm({ ...referralEditForm, reason: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Save & Sync Ledger
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingReferral(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
