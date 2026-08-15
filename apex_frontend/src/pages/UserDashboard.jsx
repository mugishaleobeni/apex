import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const UserDashboard = ({ onNavigate }) => {
  const {
    currentUser,
    vipPackages,
    transactions,
    claimDailyCheckIn
  } = useApp();

  const [showBalance, setShowBalance] = useState(true);

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const activeVip = vipPackages.find((v) => v.id === currentUser?.activeVipId || v.level === currentUser?.activeVipLevel);
  const userTransactions = transactions.filter((t) => !t.userId || t.userId === currentUser?.id).slice(0, 5);

  const greetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
      {/* Top Greeting Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', letterSpacing: -0.5 }}>
            {greetingTime()}, {currentUser?.fullName || 'Investor'}
          </h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            Apex Account: <strong>{currentUser?.phone}</strong> • Referral Code: <strong style={{ color: 'var(--color-brand-primary)' }}>{currentUser?.referralCode}</strong>
          </p>
        </div>

        {/* Account Status Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge badge-success" style={{ padding: '6px 12px', fontSize: '12px' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
            Account Active
          </span>
        </div>
      </div>

      {/* Main Digital Banking Wallet Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #034ea2 0%, #003366 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          marginBottom: 'var(--space-8)',
          boxShadow: '0 12px 28px -6px rgba(3, 78, 162, 0.35)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Subtle background crest */}
        <div
          style={{
            position: 'absolute',
            right: -20,
            bottom: -30,
            opacity: 0.08,
            pointerEvents: 'none'
          }}
        >
          <Icon name="shield" size={240} color="#ffffff" />
        </div>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div>
              <span style={{ fontSize: 'var(--font-size-xs)', textTransform: 'uppercase', letterSpacing: 1.2, color: '#93c5fd', fontWeight: 600 }}>
                Available Liquid Balance
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                <span style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 800, letterSpacing: -1, color: '#ffffff' }}>
                  {showBalance ? formatRwf(currentUser?.walletBalance) : '•••••••• RWF'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowBalance(!showBalance)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: 'none',
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  aria-label={showBalance ? 'Hide balance' : 'Show balance'}
                >
                  <Icon name={showBalance ? 'eyeOff' : 'eye'} size={16} />
                </button>
              </div>
            </div>

            {/* Quick Streak Badge */}
            <div style={{ textAlign: 'right' }}>
              <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', padding: '6px 12px' }}>
                🔥 Day {currentUser?.checkInStreak || 0} Streak
              </span>
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: 'rgba(255, 255, 255, 0.15)', margin: '18px 0' }} />

          {/* Quick Financial Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              className="btn btn-lg"
              onClick={() => onNavigate('deposit')}
              style={{
                backgroundColor: '#ffffff',
                color: 'var(--color-brand-primary)',
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              <Icon name="arrowUpRight" size={18} color="var(--color-brand-primary)" />
              DEPOSIT / ACTIVATE VIP
            </button>

            <button
              type="button"
              className="btn btn-lg"
              onClick={() => onNavigate('withdraw')}
              style={{
                backgroundColor: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.3)',
                fontWeight: 700
              }}
            >
              <Icon name="arrowDownLeft" size={18} color="#ffffff" />
              WITHDRAW MONEY
            </button>

            <button
              type="button"
              className="btn btn-lg"
              onClick={() => onNavigate('referrals')}
              style={{
                backgroundColor: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.3)',
                fontWeight: 700
              }}
            >
              <Icon name="share" size={18} color="#ffffff" />
              REFER & EARN
            </button>

            <button
              type="button"
              className="btn btn-lg"
              onClick={claimDailyCheckIn}
              disabled={currentUser?.hasCheckedInToday}
              style={{
                backgroundColor: currentUser?.hasCheckedInToday ? 'rgba(255,255,255,0.1)' : '#10b981',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700
              }}
            >
              <Icon name="gift" size={18} color="#ffffff" />
              {currentUser?.hasCheckedInToday ? 'CHECKED-IN TODAY' : 'CLAIM CHECK-IN (+100 RWF)'}
            </button>
          </div>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-6" style={{ marginBottom: 'var(--space-8)' }}>
        {/* Active VIP Status */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
              ACTIVE VIP PLAN
            </span>
            <span className="badge badge-popular">
              {activeVip ? `VIP ${activeVip.level}` : 'NO ACTIVE VIP'}
            </span>
          </div>

          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
            {activeVip ? activeVip.tier : 'Starter Participation'}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            <Icon name="car" size={16} color="var(--color-brand-primary)" />
            <span>{activeVip ? activeVip.vehicleName : 'Activate VIP to link fleet asset'}</span>
          </div>

          {!activeVip && (
            <button
              type="button"
              className="btn btn-primary btn-sm btn-block"
              onClick={() => onNavigate('deposit')}
              style={{ marginTop: 12, fontWeight: 700 }}
            >
              Activate VIP Now →
            </button>
          )}
        </div>

        {/* Daily Income Rate */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
              DAILY EARNING RATE
            </span>
            <span className="badge badge-success">ACTIVE YIELD</span>
          </div>

          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)' }}>
            {activeVip ? `+${formatRwf(activeVip.dailyEarning)}` : '0 RWF'}
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 500, color: 'var(--color-text-secondary)' }}> / day</span>
          </div>

          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 8 }}>
            Net received after 20% fee: <strong>{activeVip ? formatRwf(activeVip.netDailyIncome) : '0 RWF'}</strong>
          </div>
        </div>

        {/* Referral Bonus Earnings */}
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
              REFERRAL EARNINGS
            </span>
            <span className="badge" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>CASH REWARDS</span>
          </div>

          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: '#d97706' }}>
            {formatRwf(25000)}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 'var(--font-size-xs)' }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>Code: <strong>{currentUser?.referralCode}</strong></span>
            <button
              type="button"
              onClick={() => onNavigate('referrals')}
              style={{ background: 'none', border: 'none', color: 'var(--color-brand-primary)', fontWeight: 700, cursor: 'pointer' }}
            >
              View Referrals →
            </button>
          </div>
        </div>
      </div>

      {/* Recent Transactions Statement Card */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="fileText" size={20} color="var(--color-brand-primary)" />
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              Recent Transactions
            </h3>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('transactions')}
            style={{ fontWeight: 600 }}
          >
            View Full Statement →
          </button>
        </div>

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Transaction Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {userTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
                    {tx.date}
                  </td>
                  <td>
                    <span className="badge badge-primary">{tx.type}</span>
                  </td>
                  <td style={{ fontSize: 'var(--font-size-sm)' }}>
                    {tx.description}
                  </td>
                  <td>
                    <strong
                      style={{
                        color: tx.amount > 0 ? 'var(--color-success)' : 'var(--color-text-dark)',
                        fontSize: 'var(--font-size-sm)'
                      }}
                    >
                      {tx.amount > 0 ? '+' : ''}{formatRwf(tx.amount)}
                    </strong>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        tx.status === 'Completed'
                          ? 'badge-success'
                          : tx.status === 'Pending'
                          ? 'badge-warning'
                          : 'badge-danger'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
