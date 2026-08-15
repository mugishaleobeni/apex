import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const AdminPortal = ({ onNavigate }) => {
  const {
    vipPackages,
    settings,
    deposits,
    withdrawals,
    auditLogs,
    platformStats,
    currentUser,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    updateSettings,
    updateVipPackage,
    adjustUserBalance
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // overview, deposits, withdrawals, users, vips, vehicles, settings, audits
  const [selectedDepositForReview, setSelectedDepositForReview] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [editingVip, setEditingVip] = useState(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({ ...settings });

  // User balance adjustment modal
  const [adjustModalUser, setAdjustModalUser] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const pendingDepositsCount = deposits.filter((d) => d.status === 'PENDING').length;
  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'PENDING').length;

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSettings({
      ...settingsForm,
      minimumWithdrawal: Number(settingsForm.minimumWithdrawal),
      withdrawalFeePercent: Number(settingsForm.withdrawalFeePercent),
      welcomeBonus: Number(settingsForm.welcomeBonus),
      dailyCheckInBonus: Number(settingsForm.dailyCheckInBonus)
    });
  };

  const handleSaveVip = (e) => {
    e.preventDefault();
    if (!editingVip) return;
    updateVipPackage(editingVip.id, {
      investment: Number(editingVip.investment),
      dailyEarning: Number(editingVip.dailyEarning),
      dailyFee: Math.round(Number(editingVip.dailyEarning) * 0.2),
      netDailyIncome: Math.round(Number(editingVip.dailyEarning) * 0.8),
      referralBonus: Number(editingVip.referralBonus),
      vehicleName: editingVip.vehicleName
    });
    setEditingVip(null);
  };

  const handleBalanceSubmit = (e) => {
    e.preventDefault();
    if (!adjustModalUser || !adjustAmount || !adjustReason) return;
    adjustUserBalance(adjustModalUser.id, Number(adjustAmount), adjustReason);
    setAdjustModalUser(null);
    setAdjustAmount('');
    setAdjustReason('');
  };

  const adminTabs = [
    { id: 'overview', label: 'Platform Overview', icon: 'barChart' },
    { id: 'deposits', label: `Deposit Proofs (${pendingDepositsCount})`, icon: 'upload', badge: pendingDepositsCount },
    { id: 'withdrawals', label: `Withdrawals (${pendingWithdrawalsCount})`, icon: 'arrowDownLeft', badge: pendingWithdrawalsCount },
    { id: 'users', label: 'Users & Balances', icon: 'users' },
    { id: 'vips', label: 'VIP Packages (1–10)', icon: 'sparkles' },
    { id: 'vehicles', label: 'Fleet Catalog', icon: 'car' },
    { id: 'settings', label: 'System Settings', icon: 'settings' },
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
            <span className="badge badge-hot">ADMIN PORTAL</span>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Session: {currentUser?.phone || 'admin'} • IP: 197.243.22.84
            </span>
          </div>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 2 }}>
            Apex Financial Wealth Administration
          </h1>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('dashboard')}
            style={{ fontWeight: 600 }}
          >
            ← View User Dashboard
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
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap'
            }}
          >
            <Icon name={tab.icon} size={16} />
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
          TAB 1: PLATFORM OVERVIEW & KPIS
          ========================================================================= */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {/* KPI Grid */}
          <div className="grid grid-cols-4 gap-6">
            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                TOTAL REGISTERED USERS
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 4 }}>
                {(platformStats?.totalUsers || 1250).toLocaleString()}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: 600 }}>+42 new this week</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                ACTIVE VIP INVESTMENTS
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 4 }}>
                {platformStats?.activeVips || 847}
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
              <span style={{ fontSize: '11px', color: 'var(--color-brand-primary)' }}>Verified via MoMo SMS</span>
            </div>

            <div className="card" style={{ padding: 'var(--space-6)' }}>
              <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                PLATFORM WITHDRAWAL FEES (20%)
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
                {formatRwf(platformStats?.withdrawalFees || 9784000)}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>Retained platform revenue</span>
            </div>
          </div>

          {/* Secondary Financial KPI Grid */}
          <div className="grid grid-cols-4 gap-6">
            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Total Withdrawals Paid</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-danger)', marginTop: 2 }}>
                {formatRwf(platformStats?.totalWithdrawals || 48920000)}
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Referral Bonuses Paid</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: '#d97706', marginTop: 2 }}>
                {formatRwf(platformStats?.referralBonusesPaid || 14500000)}
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-5)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>Welcome Bonuses Paid</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 2 }}>
                {formatRwf(platformStats?.welcomeBonusesPaid || 625000)}
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-5)', backgroundColor: 'var(--color-surface-muted)' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-brand-primary)', fontWeight: 700 }}>Platform Net Revenue</span>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 2 }}>
                {formatRwf(platformStats?.platformNetRevenue || 34150000)}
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
                    Awaiting MoMo cash disbursement approval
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
          TAB 2: DEPOSIT PROOF AUDIT & APPROVALS
          ========================================================================= */}
      {activeTab === 'deposits' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Deposit Requests & SMS Verification
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Important: VIP Daily Earnings begin strictly after Admin approval.
              </p>
            </div>
            <span className="badge badge-warning">{pendingDepositsCount} PENDING</span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Deposit ID</th>
                  <th>User & Phone</th>
                  <th>VIP Tier</th>
                  <th>Amount</th>
                  <th>Submitted At</th>
                  <th>Status</th>
                  <th>Payment SMS Confirmation Proof</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {deposits.map((dep) => (
                  <tr key={dep.id}>
                    <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{dep.id}</strong></td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{dep.userName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{dep.userPhone}</div>
                    </td>
                    <td><span className="badge badge-popular">VIP {dep.vipLevel}</span></td>
                    <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(dep.amount)}</strong></td>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                      {dep.submittedAt ? dep.submittedAt.replace('T', ' ').substring(0, 16) : 'Just now'}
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
                    <td style={{ maxWidth: 300 }}>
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
                    </td>
                    <td>
                      {dep.status === 'PENDING' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => approveDeposit(dep.id)}
                            style={{ fontWeight: 700 }}
                          >
                            ✓ Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => {
                              const reason = prompt('Enter rejection reason:', 'Payment SMS transaction ID does not match telecom record');
                              if (reason) rejectDeposit(dep.id, reason);
                            }}
                            style={{ fontWeight: 700 }}
                          >
                            ✕ Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                          Reviewed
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
          TAB 3: WITHDRAWAL REQUESTS
          ========================================================================= */}
      {activeTab === 'withdrawals' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Withdrawal Payout Requests
              </h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                20% platform maintenance fee deducted on all payouts
              </p>
            </div>
            <span className="badge badge-danger">{pendingWithdrawalsCount} PENDING</span>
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
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((wth) => (
                  <tr key={wth.id}>
                    <td><strong style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{wth.id}</strong></td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{wth.userName}</div>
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
                            onClick={() => approveWithdrawal(wth.id)}
                            style={{ fontWeight: 700 }}
                          >
                            ✓ Pay Out
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => {
                              const reason = prompt('Rejection reason (will refund wallet):', 'Mobile money name mismatch');
                              if (reason) rejectWithdrawal(wth.id, reason);
                            }}
                            style={{ fontWeight: 700 }}
                          >
                            ✕ Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Processed</span>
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
          TAB 4: USERS & BALANCE ADJUSTMENTS
          ========================================================================= */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              Registered Investor Accounts
            </h3>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Audited adjustments require mandatory rationale
            </span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Full Name</th>
                  <th>Phone Number</th>
                  <th>Referral Code</th>
                  <th>Wallet Balance</th>
                  <th>Active VIP</th>
                  <th>Account Status</th>
                  <th>Admin Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong style={{ fontSize: '11px' }}>usr_mugisha_01</strong></td>
                  <td><strong>Mugisha Jean</strong></td>
                  <td>+250788123456</td>
                  <td><span className="badge badge-popular">AFW8K2P</span></td>
                  <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(currentUser?.walletBalance)}</strong></td>
                  <td><span className="badge badge-success">VIP 5 (Prado TX)</span></td>
                  <td><span className="badge badge-success">ACTIVE</span></td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setAdjustModalUser(currentUser)}
                      style={{ fontWeight: 600 }}
                    >
                      ± Adjust Balance
                    </button>
                  </td>
                </tr>
                <tr>
                  <td><strong style={{ fontSize: '11px' }}>usr_keza_02</strong></td>
                  <td><strong>Keza Diane</strong></td>
                  <td>+250785667788</td>
                  <td><span className="badge badge-primary">AFW3J8X</span></td>
                  <td><strong>12,500 RWF</strong></td>
                  <td><span className="badge badge-warning">VIP 3 Pending</span></td>
                  <td><span className="badge badge-success">ACTIVE</span></td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setAdjustModalUser({ id: 'usr_keza_02', fullName: 'Keza Diane', phone: '+250785667788', walletBalance: 12500 })}
                      style={{ fontWeight: 600 }}
                    >
                      ± Adjust Balance
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: VIP PACKAGES CONFIGURATION
          ========================================================================= */}
      {activeTab === 'vips' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              VIP Package Pricing & Daily Returns (1 to 10)
            </h3>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Admin changes automatically update the user frontend
            </span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>Investment</th>
                  <th>Daily Earning</th>
                  <th>Daily Fee (20%)</th>
                  <th>User Gets / Day</th>
                  <th>Referral Bonus</th>
                  <th>Vehicle Pool</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {vipPackages.map((vip) => (
                  <tr key={vip.id}>
                    <td><strong>VIP {vip.level}</strong> ({vip.tier})</td>
                    <td><strong>{formatRwf(vip.investment)}</strong></td>
                    <td style={{ color: 'var(--color-success)', fontWeight: 700 }}>+{formatRwf(vip.dailyEarning)}</td>
                    <td style={{ color: 'var(--color-danger)' }}>−{formatRwf(vip.dailyFee)}</td>
                    <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(vip.netDailyIncome)}</strong></td>
                    <td style={{ color: '#d97706', fontWeight: 700 }}>+{formatRwf(vip.referralBonus)}</td>
                    <td style={{ fontSize: 'var(--font-size-xs)' }}>{vip.vehicleName}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingVip({ ...vip })}
                        style={{ fontWeight: 600 }}
                      >
                        Edit Tier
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
          TAB 6: VEHICLE FLEET CATALOG
          ========================================================================= */}
      {activeTab === 'vehicles' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              Rwanda Vehicle Fleet Assets Catalog
            </h3>
            <span className="badge badge-popular">10 Active Fleet Pools</span>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {vipPackages.map((vip) => (
              <div key={vip.id} className="card">
                <div style={{ height: 160, overflow: 'hidden' }}>
                  <img src={vip.image} alt={vip.vehicleName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: 16 }}>
                  <span className="badge badge-primary">Linked to VIP {vip.level}</span>
                  <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, marginTop: 4 }}>{vip.vehicleName}</h4>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>{vip.vehicleCategory}</p>
                  <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--color-border-default)', display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span>Pool Allocation: <strong>{formatRwf(vip.investment)}</strong></span>
                    <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>{vip.activeCount || 50} Units</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 7: SYSTEM SETTINGS
          ========================================================================= */}
      {activeTab === 'settings' && (
        <div className="card" style={{ maxWidth: 760 }}>
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              Global Platform Configuration
            </h3>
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
                  <span className="form-hint">Default is 2,000 RWF (Enforced on user withdrawal page)</span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cfg-fee">
                    Withdrawal Fee Percentage (%)
                  </label>
                  <input
                    id="cfg-fee"
                    type="number"
                    className="form-input"
                    value={settingsForm.withdrawalFeePercent}
                    onChange={(e) => setSettingsForm({ ...settingsForm, withdrawalFeePercent: e.target.value })}
                  />
                  <span className="form-hint">Default is 20%</span>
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
                  <span className="form-hint">Awarded daily to active users (100 RWF)</span>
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
                  <span className="form-hint">Credited upon account creation (500 RWF)</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cfg-paynum">
                  Official Deposit Payment Number (MTN / Airtel)
                </label>
                <input
                  id="cfg-paynum"
                  type="text"
                  className="form-input"
                  value={settingsForm.paymentNumber}
                  onChange={(e) => setSettingsForm({ ...settingsForm, paymentNumber: e.target.value })}
                />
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
                  Payment Instructions Displayed to User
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
          TAB 8: AUDIT LOGS
          ========================================================================= */}
      {activeTab === 'audits' && (
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              System Immutable Audit Trail (admin_audit_logs)
            </h3>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Protects platform & administrators against dispute
            </span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Admin</th>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>Entity ID</th>
                  <th>Old Value</th>
                  <th>New Value</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td><strong style={{ fontSize: '11px' }}>{log.id}</strong></td>
                    <td>{log.adminName}</td>
                    <td><span className="badge badge-primary">{log.action}</span></td>
                    <td>{log.entityType}</td>
                    <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{log.entityId}</td>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-danger)' }}>{log.oldValue}</td>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)', fontWeight: 600 }}>{log.newValue}</td>
                    <td style={{ fontSize: '11px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIP Edit Modal */}
      {editingVip && (
        <div className="modal-backdrop" onClick={() => setEditingVip(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>Edit VIP {editingVip.level} Tier</h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleSaveVip}>
                <div className="form-group">
                  <label className="form-label">Investment Amount (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingVip.investment}
                    onChange={(e) => setEditingVip({ ...editingVip, investment: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Daily Earning (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingVip.dailyEarning}
                    onChange={(e) => setEditingVip({ ...editingVip, dailyEarning: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Referral Bonus (RWF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingVip.referralBonus}
                    onChange={(e) => setEditingVip({ ...editingVip, referralBonus: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Fleet Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingVip.vehicleName}
                    onChange={(e) => setEditingVip({ ...editingVip, vehicleName: e.target.value })}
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

      {/* User Balance Adjustment Modal */}
      {adjustModalUser && (
        <div className="modal-backdrop" onClick={() => setAdjustModalUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800 }}>
                Adjust Balance for {adjustModalUser.fullName}
              </h3>
            </div>
            <div className="card-body">
              <form onSubmit={handleBalanceSubmit}>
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
                    placeholder="e.g. Manual MoMo deposit resolution #9482"
                    required
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, fontWeight: 700 }}>
                    Apply Adjustment (Logged in Audit)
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
    </div>
  );
};
