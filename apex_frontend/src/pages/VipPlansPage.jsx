import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VipCard } from '../components/VipCard';
import { Icon } from '../components/Icons';

export const VipPlansPage = ({ onNavigate }) => {
  const { vipPackages, currentUser, setActiveModal, setSelectedVipForDeposit } = useApp();
  const [filterTier, setFilterTier] = useState('ALL');

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const filteredVips = filterTier === 'ALL'
    ? vipPackages
    : vipPackages.filter((v) => v.tier.toLowerCase().includes(filterTier.toLowerCase()));

  const handleSelectVip = (vip) => {
    setSelectedVipForDeposit(vip);
    if (!currentUser) {
      setActiveModal('register');
    } else {
      onNavigate('deposit');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-10)', paddingBottom: 'var(--space-16)' }}>
      {/* Page Header */}
      <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto var(--space-10) auto' }}>
        <span className="badge badge-popular" style={{ marginBottom: 8 }}>
          APEX ASSET MANAGEMENT
        </span>
        <h1 style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 800, color: 'var(--color-text-dark)', letterSpacing: -0.5 }}>
          Explore VIP Investment Plans
        </h1>
        <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', marginTop: 8 }}>
          10 transparent asset participation tiers tailored to your investment capacity. Earn structured daily payouts credited directly to your RWF mobile wallet.
        </p>

        {/* Filter Pills */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20, flexWrap: 'wrap' }}>
          {['ALL', 'Starter', 'Vehicle Pool', 'Fleet'].map((filter) => (
            <button
              key={filter}
              type="button"
              className={`btn btn-sm ${filterTier === filter ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterTier(filter)}
              style={{ fontWeight: 600, padding: '8px 18px' }}
            >
              {filter === 'ALL' ? 'All 10 VIP Plans' : filter}
            </button>
          ))}
        </div>
      </div>

      {/* 10 VIP Cards Grid */}
      <div className="grid grid-cols-3 gap-6" style={{ marginBottom: 'var(--space-12)' }}>
        {filteredVips.map((vip) => (
          <VipCard
            key={vip.id}
            vip={vip}
            onSelect={handleSelectVip}
            isCurrentActive={currentUser?.activeVipId === vip.id}
          />
        ))}
      </div>

      {/* Comprehensive Full Matrix Comparison Table */}
      <div className="card" style={{ marginTop: 'var(--space-12)' }}>
        <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="fileText" size={20} color="var(--color-brand-primary)" />
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              Complete VIP Tier Earnings Matrix
            </h3>
          </div>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            Includes 20% standard daily withdrawal charge
          </span>
        </div>

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>VIP Level</th>
                <th>Asset Tier</th>
                <th>Investment</th>
                <th>Daily Earning</th>
                <th>Daily Fee (20%)</th>
                <th>User Gets / Day</th>
                <th>Referral Bonus</th>
                <th>Allocated Fleet Vehicle</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {vipPackages.map((v) => (
                <tr key={v.id} style={{ backgroundColor: currentUser?.activeVipId === v.id ? '#f0fdf4' : 'inherit' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong style={{ color: 'var(--color-brand-primary)' }}>VIP {v.level}</strong>
                      {currentUser?.activeVipId === v.id && (
                        <span className="badge badge-success" style={{ fontSize: '10px' }}>Active</span>
                      )}
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{v.tier}</span></td>
                  <td><strong style={{ color: 'var(--color-text-dark)' }}>{formatRwf(v.investment)}</strong></td>
                  <td style={{ color: 'var(--color-success)', fontWeight: 700 }}>+{formatRwf(v.dailyEarning)}</td>
                  <td style={{ color: 'var(--color-danger)' }}>−{formatRwf(v.dailyFee)}</td>
                  <td><strong style={{ color: 'var(--color-brand-primary)' }}>{formatRwf(v.netDailyIncome)}</strong></td>
                  <td style={{ color: '#d97706', fontWeight: 700 }}>+{formatRwf(v.referralBonus)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Icon name="car" size={14} color="#64748b" />
                      <span style={{ fontSize: 'var(--font-size-xs)' }}>{v.vehicleName}</span>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSelectVip(v)}
                      style={{ fontWeight: 700 }}
                    >
                      Activate
                    </button>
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
