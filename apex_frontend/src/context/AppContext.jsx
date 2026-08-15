import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_VIP_PACKAGES,
  INITIAL_SETTINGS,
  INITIAL_USER,
  INITIAL_ADMIN,
  INITIAL_DEPOSITS,
  INITIAL_WITHDRAWALS,
  INITIAL_TRANSACTIONS,
  INITIAL_REFERRALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_PLATFORM_STATS
} from '../data/initialData';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // LocalStorage Persistence Helpers
  const getStored = (key, fallback) => {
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

  // State Definitions
  const [currentUser, setCurrentUser] = useState(() => getStored('user', INITIAL_USER));
  const [vipPackages, setVipPackages] = useState(() => getStored('vips', INITIAL_VIP_PACKAGES));
  const [settings, setSettings] = useState(() => getStored('settings', INITIAL_SETTINGS));
  const [deposits, setDeposits] = useState(() => getStored('deposits', INITIAL_DEPOSITS));
  const [withdrawals, setWithdrawals] = useState(() => getStored('withdrawals', INITIAL_WITHDRAWALS));
  const [transactions, setTransactions] = useState(() => getStored('txs', INITIAL_TRANSACTIONS));
  const [referrals, setReferrals] = useState(() => getStored('referrals', INITIAL_REFERRALS));
  const [auditLogs, setAuditLogs] = useState(() => getStored('audits', INITIAL_AUDIT_LOGS));
  const [platformStats, setPlatformStats] = useState(() => getStored('stats', INITIAL_PLATFORM_STATS));

  // Ephemeral UI states
  const [toasts, setToasts] = useState([]);
  const [confettiActive, setConfettiActive] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'login', 'register', 'deposit', 'withdraw', null
  const [selectedVipForDeposit, setSelectedVipForDeposit] = useState(null);

  // Sync to localStorage
  useEffect(() => setStored('user', currentUser), [currentUser]);
  useEffect(() => setStored('vips', vipPackages), [vipPackages]);
  useEffect(() => setStored('settings', settings), [settings]);
  useEffect(() => setStored('deposits', deposits), [deposits]);
  useEffect(() => setStored('withdrawals', withdrawals), [withdrawals]);
  useEffect(() => setStored('txs', transactions), [transactions]);
  useEffect(() => setStored('referrals', referrals), [referrals]);
  useEffect(() => setStored('audits', auditLogs), [auditLogs]);
  useEffect(() => setStored('stats', platformStats), [platformStats]);

  // Toast Notification Trigger
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const triggerConfetti = () => {
    setConfettiActive(true);
    setTimeout(() => setConfettiActive(false), 3000);
  };

  // 1. Authentication
  const login = (phone, password) => {
    // Standard validation
    if (!phone || !password) {
      showToast('Please enter both phone number and password', 'error');
      return { success: false, error: 'Phone and password are required.' };
    }

    if (phone.includes('admin') || phone === INITIAL_ADMIN.phone) {
      setCurrentUser(INITIAL_ADMIN);
      showToast('Logged in as Administrator', 'success');
      return { success: true, user: INITIAL_ADMIN };
    }

    // Default regular user
    const userToLogin = {
      ...INITIAL_USER,
      phone: phone.startsWith('+250') ? phone : `+250${phone.replace(/^0+/, '')}`
    };
    setCurrentUser(userToLogin);
    showToast(`Welcome back, ${userToLogin.fullName}`, 'success');
    return { success: true, user: userToLogin };
  };

  const register = ({ fullName, phone, password, confirmPassword, referralCode }) => {
    if (!phone || !password) {
      return { success: false, error: 'Phone number and password are required.' };
    }

    if (password !== confirmPassword) {
      return { success: false, error: 'Password and confirm password do not match.' };
    }

    const formattedPhone = phone.startsWith('+250') ? phone : `+250${phone.replace(/^0+/, '')}`;

    const newReferralCode = 'AFW' + Math.random().toString(36).substring(2, 7).toUpperCase();

    const newUser = {
      id: `usr_${Date.now()}`,
      fullName: fullName || 'Apex Investor',
      phone: formattedPhone,
      email: `${formattedPhone.replace('+', '')}@apexwealth.rw`,
      referralCode: newReferralCode,
      referredBy: referralCode ? referralCode.trim().toUpperCase() : null,
      role: 'user',
      walletBalance: settings.welcomeBonus || 500, // Credit welcome bonus
      totalEarned: settings.welcomeBonus || 500,
      totalWithdrawn: 0,
      activeVipId: null,
      activeVipLevel: null,
      vipActivatedAt: null,
      dailyEarningsAccumulated: 0,
      lastDailyPayout: null,
      nextDailyPayout: null,
      checkInStreak: 0,
      lastCheckInDate: null,
      hasCheckedInToday: false,
      status: 'active'
    };

    setCurrentUser(newUser);

    // Create welcome bonus transaction
    if (settings.welcomeBonus > 0) {
      const welcomeTx = {
        id: `tx_${Date.now()}`,
        userId: newUser.id,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        type: 'Welcome Bonus',
        category: 'bonus',
        amount: settings.welcomeBonus,
        direction: 'credit',
        fee: 0,
        status: 'Completed',
        description: 'New account welcome registration gift'
      };
      setTransactions((prev) => [welcomeTx, ...prev]);
    }

    setPlatformStats((prev) => ({
      ...prev,
      totalUsers: prev.totalUsers + 1,
      welcomeBonusesPaid: prev.welcomeBonusesPaid + (settings.welcomeBonus || 0)
    }));

    showToast(`Account registered successfully! Welcome bonus credited: ${settings.welcomeBonus} RWF`, 'success');
    triggerConfetti();
    return { success: true, user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('Logged out safely', 'info');
  };

  const switchRole = (role) => {
    if (role === 'admin') {
      setCurrentUser(INITIAL_ADMIN);
      showToast('Switched to Administrator Portal', 'info');
    } else {
      setCurrentUser(INITIAL_USER);
      showToast('Switched to User Dashboard (Mugisha Jean)', 'info');
    }
  };

  // 2. Deposit & VIP Activation System
  const submitDeposit = ({ vipId, paymentMessage, screenshotUrl }) => {
    if (!currentUser) {
      showToast('Please login to activate a VIP package', 'error');
      return { success: false, error: 'Authentication required' };
    }

    const vip = vipPackages.find((v) => v.id === vipId);
    if (!vip) {
      showToast('Selected VIP package not found', 'error');
      return { success: false, error: 'Invalid VIP package' };
    }

    if (!paymentMessage || paymentMessage.trim().length < 15) {
      showToast('Please paste the complete SMS payment confirmation message received from MTN/Airtel', 'error');
      return { success: false, error: 'Full payment message is required' };
    }

    const newDeposit = {
      id: `dep_${Date.now()}`,
      userId: currentUser.id,
      userPhone: currentUser.phone,
      userName: currentUser.fullName,
      vipId: vip.id,
      vipLevel: vip.level,
      amount: vip.investment,
      status: 'PENDING', // PENDING -> Waiting for admin approval. Earnings DO NOT start yet!
      paymentMessage: paymentMessage.trim(),
      screenshotUrl: screenshotUrl || null,
      submittedAt: new Date().toISOString(),
      reviewedAt: null,
      reviewedBy: null,
      rejectionReason: null
    };

    setDeposits((prev) => [newDeposit, ...prev]);

    showToast('Deposit submitted for verification! Your VIP will begin earning daily immediately after Admin approval.', 'success');
    return { success: true, deposit: newDeposit };
  };

  // 3. Admin Approvals / Rejections
  const approveDeposit = (depositId) => {
    const deposit = deposits.find((d) => d.id === depositId);
    if (!deposit) return { success: false, error: 'Deposit not found' };

    const vip = vipPackages.find((v) => v.id === deposit.vipId || v.level === deposit.vipLevel);
    if (!vip) return { success: false, error: 'Associated VIP plan not found' };

    const now = new Date().toISOString();

    // 1. Update deposit status
    setDeposits((prev) =>
      prev.map((d) =>
        d.id === depositId
          ? { ...d, status: 'APPROVED', reviewedAt: now, reviewedBy: currentUser?.id || 'admin' }
          : d
      )
    );

    // 2. If it is current user, update their active VIP and record activation
    if (currentUser && currentUser.id === deposit.userId) {
      setCurrentUser((prev) => ({
        ...prev,
        activeVipId: vip.id,
        activeVipLevel: vip.level,
        vipActivatedAt: now,
        nextDailyPayout: new Date(Date.now() + 86400000).toISOString()
      }));
    }

    // 3. Record VIP activation transaction
    const activationTx = {
      id: `tx_${Date.now()}`,
      userId: deposit.userId,
      date: now.replace('T', ' ').substring(0, 16),
      type: 'VIP Activation',
      category: 'deposit',
      amount: -deposit.amount,
      direction: 'debit',
      fee: 0,
      status: 'Completed',
      description: `${vip.name} (${vip.vehicleName}) activated`
    };
    setTransactions((prev) => [activationTx, ...prev]);

    // 4. Check & credit referral bonus if the user was referred
    if (currentUser?.referredBy || vip.referralBonus > 0) {
      const bonusTx = {
        id: `tx_ref_${Date.now()}`,
        userId: 'usr_referrer',
        date: now.replace('T', ' ').substring(0, 16),
        type: 'Referral Bonus',
        category: 'referral',
        amount: vip.referralBonus,
        direction: 'credit',
        fee: 0,
        status: 'Completed',
        description: `Referral reward for ${deposit.userName} activating ${vip.name}`
      };
      setTransactions((prev) => [bonusTx, ...prev]);
    }

    // 5. Update platform stats
    setPlatformStats((prev) => ({
      ...prev,
      activeVips: prev.activeVips + 1,
      totalInvestments: prev.totalInvestments + deposit.amount,
      referralBonusesPaid: prev.referralBonusesPaid + vip.referralBonus
    }));

    // 6. Record Audit Log
    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'APPROVED_DEPOSIT',
      entityType: 'deposit',
      entityId: depositId,
      oldValue: 'PENDING',
      newValue: `APPROVED (VIP ${vip.level} - ${vip.investment.toLocaleString()} RWF)`,
      ipAddress: '197.243.22.84',
      timestamp: now.replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`Deposit ${depositId} approved! VIP ${vip.level} is now ACTIVE and earning daily.`, 'success');
    triggerConfetti();
    return { success: true };
  };

  const rejectDeposit = (depositId, reason) => {
    const deposit = deposits.find((d) => d.id === depositId);
    if (!deposit) return { success: false, error: 'Deposit not found' };

    const now = new Date().toISOString();

    setDeposits((prev) =>
      prev.map((d) =>
        d.id === depositId
          ? { ...d, status: 'REJECTED', reviewedAt: now, reviewedBy: currentUser?.id || 'admin', rejectionReason: reason || 'Payment SMS verification failed' }
          : d
      )
    );

    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'REJECTED_DEPOSIT',
      entityType: 'deposit',
      entityId: depositId,
      oldValue: 'PENDING',
      newValue: `REJECTED (Reason: ${reason || 'Invalid verification'})`,
      ipAddress: '197.243.22.84',
      timestamp: now.replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`Deposit ${depositId} rejected.`, 'info');
    return { success: true };
  };

  // 4. Withdrawal System
  const submitWithdrawal = ({ amount, payoutPhone }) => {
    if (!currentUser) {
      showToast('Please login to request a withdrawal', 'error');
      return { success: false, error: 'Authentication required' };
    }

    const minAmount = settings.minimumWithdrawal || 2000;
    const numAmount = Number(amount);

    if (isNaN(numAmount) || numAmount < minAmount) {
      showToast(`Minimum withdrawal amount is ${minAmount.toLocaleString()} RWF`, 'error');
      return { success: false, error: `Minimum withdrawal is ${minAmount.toLocaleString()} RWF` };
    }

    if (numAmount > currentUser.walletBalance) {
      showToast('Insufficient wallet balance', 'error');
      return { success: false, error: 'Insufficient balance' };
    }

    const feeRate = (settings.withdrawalFeePercent || 20) / 100;
    const fee = Math.round(numAmount * feeRate);
    const netPayout = numAmount - fee;

    // Deduct user balance
    setCurrentUser((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - numAmount,
      totalWithdrawn: (prev.totalWithdrawn || 0) + numAmount
    }));

    const newWithdrawal = {
      id: `wth_${Date.now()}`,
      userId: currentUser.id,
      userPhone: currentUser.phone,
      userName: currentUser.fullName,
      amount: numAmount,
      fee: fee,
      netPayout: netPayout,
      payoutPhone: payoutPhone || currentUser.phone,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
      processedAt: null
    };

    setWithdrawals((prev) => [newWithdrawal, ...prev]);

    const tx = {
      id: `tx_${Date.now()}`,
      userId: currentUser.id,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      type: 'Withdrawal',
      category: 'withdrawal',
      amount: -numAmount,
      direction: 'debit',
      fee: fee,
      status: 'Pending',
      description: `MTN MoMo payout to ${payoutPhone || currentUser.phone}`
    };
    setTransactions((prev) => [tx, ...prev]);

    showToast(`Withdrawal of ${numAmount.toLocaleString()} RWF requested! Net payout: ${netPayout.toLocaleString()} RWF (20% fee: ${fee.toLocaleString()} RWF)`, 'success');
    return { success: true, withdrawal: newWithdrawal };
  };

  const approveWithdrawal = (withdrawalId) => {
    const wth = withdrawals.find((w) => w.id === withdrawalId);
    if (!wth) return { success: false, error: 'Withdrawal not found' };

    const now = new Date().toISOString();

    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId
          ? { ...w, status: 'COMPLETED', processedAt: now }
          : w
      )
    );

    setTransactions((prev) =>
      prev.map((t) =>
        t.type === 'Withdrawal' && Math.abs(t.amount) === wth.amount && t.status === 'Pending'
          ? { ...t, status: 'Completed' }
          : t
      )
    );

    setPlatformStats((prev) => ({
      ...prev,
      totalWithdrawals: prev.totalWithdrawals + wth.amount,
      withdrawalFees: prev.withdrawalFees + wth.fee,
      platformNetRevenue: prev.platformNetRevenue + wth.fee
    }));

    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'APPROVED_WITHDRAWAL',
      entityType: 'withdrawal',
      entityId: withdrawalId,
      oldValue: 'PENDING',
      newValue: `COMPLETED (Net: ${wth.netPayout.toLocaleString()} RWF, Fee: ${wth.fee.toLocaleString()} RWF)`,
      ipAddress: '197.243.22.84',
      timestamp: now.replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`Withdrawal ${withdrawalId} approved and processed to MoMo!`, 'success');
    return { success: true };
  };

  const rejectWithdrawal = (withdrawalId, reason) => {
    const wth = withdrawals.find((w) => w.id === withdrawalId);
    if (!wth) return { success: false, error: 'Withdrawal not found' };

    const now = new Date().toISOString();

    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId
          ? { ...w, status: 'REJECTED', processedAt: now, rejectionReason: reason || 'MoMo account verification failed' }
          : w
      )
    );

    // Refund user balance
    if (currentUser && currentUser.id === wth.userId) {
      setCurrentUser((prev) => ({
        ...prev,
        walletBalance: prev.walletBalance + wth.amount,
        totalWithdrawn: Math.max(0, (prev.totalWithdrawn || 0) - wth.amount)
      }));
    }

    setTransactions((prev) =>
      prev.map((t) =>
        t.type === 'Withdrawal' && Math.abs(t.amount) === wth.amount && t.status === 'Pending'
          ? { ...t, status: 'Rejected' }
          : t
      )
    );

    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'REJECTED_WITHDRAWAL',
      entityType: 'withdrawal',
      entityId: withdrawalId,
      oldValue: 'PENDING',
      newValue: `REJECTED (Refunded ${wth.amount.toLocaleString()} RWF)`,
      ipAddress: '197.243.22.84',
      timestamp: now.replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`Withdrawal ${withdrawalId} rejected and refunded to wallet.`, 'info');
    return { success: true };
  };

  // 5. Daily Check-in Bonus
  const claimDailyCheckIn = () => {
    if (!currentUser) return;

    const reward = settings.dailyCheckInBonus || 100;
    const now = new Date().toISOString();

    setCurrentUser((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + reward,
      totalEarned: prev.totalEarned + reward,
      checkInStreak: (prev.checkInStreak || 0) + 1,
      hasCheckedInToday: true,
      lastCheckInDate: now.split('T')[0]
    }));

    const checkInTx = {
      id: `tx_chk_${Date.now()}`,
      userId: currentUser.id,
      date: now.replace('T', ' ').substring(0, 16),
      type: 'Daily Check-in',
      category: 'bonus',
      amount: reward,
      direction: 'credit',
      fee: 0,
      status: 'Completed',
      description: `Day ${(currentUser.checkInStreak || 0) + 1} Continuous Streak Reward`
    };
    setTransactions((prev) => [checkInTx, ...prev]);

    showToast(`🎉 Daily Check-in successful! +${reward} RWF added to your wallet.`, 'success');
    triggerConfetti();
  };

  // 6. Trigger Simulated Daily Earning (for active VIP)
  const triggerSimulatedDailyPayout = () => {
    if (!currentUser || !currentUser.activeVipId) {
      showToast('No active VIP tier to generate daily returns', 'info');
      return;
    }

    const vip = vipPackages.find((v) => v.id === currentUser.activeVipId);
    if (!vip) return;

    const now = new Date().toISOString();
    const earningAmount = vip.dailyEarning;

    setCurrentUser((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + earningAmount,
      totalEarned: prev.totalEarned + earningAmount,
      dailyEarningsAccumulated: (prev.dailyEarningsAccumulated || 0) + earningAmount,
      lastDailyPayout: now
    }));

    const earningTx = {
      id: `tx_earn_${Date.now()}`,
      userId: currentUser.id,
      date: now.replace('T', ' ').substring(0, 16),
      type: 'Daily Earning',
      category: 'earning',
      amount: earningAmount,
      direction: 'credit',
      fee: 0,
      status: 'Completed',
      description: `${vip.name} Daily Earning distribution`
    };
    setTransactions((prev) => [earningTx, ...prev]);

    showToast(`✨ Daily Earning credited: +${earningAmount.toLocaleString()} RWF from ${vip.name}!`, 'success');
    triggerConfetti();
  };

  // 7. Admin Settings & VIP Management
  const updateSettings = (newSettings) => {
    const oldSettings = { ...settings };
    setSettings(newSettings);

    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'UPDATE_SYSTEM_SETTINGS',
      entityType: 'settings',
      entityId: 'global_config',
      oldValue: `Min: ${oldSettings.minimumWithdrawal} RWF, Fee: ${oldSettings.withdrawalFeePercent}%`,
      newValue: `Min: ${newSettings.minimumWithdrawal} RWF, Fee: ${newSettings.withdrawalFeePercent}%`,
      ipAddress: '197.243.22.84',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast('Platform settings updated successfully', 'success');
  };

  const updateVipPackage = (vipId, updatedFields) => {
    const oldVip = vipPackages.find((v) => v.id === vipId);
    setVipPackages((prev) =>
      prev.map((v) => (v.id === vipId ? { ...v, ...updatedFields } : v))
    );

    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'UPDATE_VIP_PACKAGE',
      entityType: 'vip_package',
      entityId: vipId,
      oldValue: `Daily: ${oldVip?.dailyEarning} RWF, Price: ${oldVip?.investment} RWF`,
      newValue: `Daily: ${updatedFields.dailyEarning || oldVip?.dailyEarning} RWF, Price: ${updatedFields.investment || oldVip?.investment} RWF`,
      ipAddress: '197.243.22.84',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`VIP plan ${vipId} updated`, 'success');
  };

  const adjustUserBalance = (userId, adjustmentAmount, reason) => {
    if (!reason) {
      showToast('Adjustment reason is mandatory for audit logging', 'error');
      return { success: false, error: 'Reason required' };
    }

    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => ({
        ...prev,
        walletBalance: prev.walletBalance + Number(adjustmentAmount)
      }));
    }

    const audit = {
      id: `aud_${Date.now()}`,
      adminId: currentUser?.id || 'adm_admin',
      adminName: currentUser?.fullName || 'Administrator',
      action: 'ADJUST_USER_BALANCE',
      entityType: 'user_wallet',
      entityId: userId,
      oldValue: 'Manual balance adjustment',
      newValue: `${Number(adjustmentAmount) > 0 ? '+' : ''}${Number(adjustmentAmount).toLocaleString()} RWF (${reason})`,
      ipAddress: '197.243.22.84',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setAuditLogs((prev) => [audit, ...prev]);

    showToast(`User balance adjusted by ${Number(adjustmentAmount).toLocaleString()} RWF`, 'success');
    return { success: true };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        vipPackages,
        settings,
        deposits,
        withdrawals,
        transactions,
        referrals,
        auditLogs,
        platformStats,
        toasts,
        confettiActive,
        activeModal,
        selectedVipForDeposit,
        setActiveModal,
        setSelectedVipForDeposit,
        showToast,
        triggerConfetti,
        login,
        register,
        logout,
        switchRole,
        submitDeposit,
        approveDeposit,
        rejectDeposit,
        submitWithdrawal,
        approveWithdrawal,
        rejectWithdrawal,
        claimDailyCheckIn,
        triggerSimulatedDailyPayout,
        updateSettings,
        updateVipPackage,
        adjustUserBalance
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
