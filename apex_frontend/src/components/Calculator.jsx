import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from './Icons';

export const Calculator = ({ onSelectVip }) => {
  const { vipPackages } = useApp();
  const [selectedVipIndex, setSelectedVipIndex] = useState(4); // Default to VIP 5

  const list = (vipPackages && vipPackages.length > 0) ? vipPackages : [];
  const vip = list[selectedVipIndex] || list[0] || {
    level: 1,
    tier: 'Starter',
    investment: 6000,
    dailyEarning: 1200,
    dailyFee: 240,
    netDailyIncome: 960,
    referralBonus: 2500,
    vehicleName: 'Toyota Yaris Urban Pool'
  };

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const weeklyIncome = (vip.netDailyIncome || 0) * 7;
  const monthlyIncome = (vip.netDailyIncome || 0) * 30;

  return (
    <div
      className="card"
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-card)',
        overflow: 'hidden'
      }}
    >
      <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', borderBottom: '1px solid #d0e1f3' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-brand-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}
          >
            <Icon name="barChart" size={18} color="#ffffff" />
          </div>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'var(--color-text-dark)' }}>
              Interactive Return & Fleet Yield Calculator
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Explore daily payouts and net income across all 10 VIP asset tiers
            </p>
          </div>
        </div>
      </div>

      <div className="card-body">
        {/* Tier Slider / Selector */}
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="form-label" style={{ fontWeight: 700 }}>
              Select VIP Asset Tier (VIP 1 to VIP 10):
            </label>
            <span className="badge badge-popular" style={{ fontSize: '13px', padding: '4px 10px' }}>
              VIP {vip.level} — {vip.tier}
            </span>
          </div>

          <input
            type="range"
            min="0"
            max={vipPackages.length - 1}
            value={selectedVipIndex}
            onChange={(e) => setSelectedVipIndex(Number(e.target.value))}
            style={{
              width: '100%',
              height: 8,
              borderRadius: 4,
              backgroundColor: 'var(--color-surface-muted)',
              outline: 'none',
              accentColor: 'var(--color-brand-primary)',
              cursor: 'pointer'
            }}
            aria-label="Select VIP tier slider"
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: '11px', color: 'var(--color-text-secondary)' }}>
            <span>VIP 1 (6k RWF)</span>
            <span>VIP 5 (100k RWF)</span>
            <span>VIP 10 (1,000k RWF)</span>
          </div>
        </div>

        {/* Calculation Grid */}
        <div className="grid grid-cols-2 gap-4" style={{ marginBottom: 'var(--space-6)' }}>
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '16px'
            }}
          >
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Required Investment
            </span>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 4 }}>
              {formatRwf(vip.investment)}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 4 }}>
              Allocated to: <strong>{vip.vehicleName}</strong>
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-success-bg)',
              border: '1px solid var(--color-success-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px'
            }}
          >
            <span style={{ fontSize: 'var(--font-size-xs)', color: '#065f46', fontWeight: 600 }}>
              Net Daily Payout (After 20% Fee)
            </span>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
              +{formatRwf(vip.netDailyIncome)} / day
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: '#047857', marginTop: 4 }}>
              Gross: {formatRwf(vip.dailyEarning)} − Fee: {formatRwf(vip.dailyFee)}
            </div>
          </div>
        </div>

        {/* Extended Projections */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
            marginBottom: 'var(--space-6)',
            border: '1px solid #d0e1f3'
          }}
        >
          <h4 style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--color-brand-primary)', marginBottom: 12 }}>
            Projected Net Accumulation Matrix
          </h4>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div style={{ backgroundColor: '#ffffff', padding: 10, borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>7-Day Net</div>
              <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: 2 }}>
                {formatRwf(weeklyIncome)}
              </div>
            </div>
            <div style={{ backgroundColor: '#ffffff', padding: 10, borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>30-Day Net</div>
              <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: 2 }}>
                {formatRwf(monthlyIncome)}
              </div>
            </div>
            <div style={{ backgroundColor: '#ffffff', padding: 10, borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Referral Reward</div>
              <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: '#d97706', marginTop: 2 }}>
                +{formatRwf(vip.referralBonus)}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-block btn-lg"
          onClick={() => onSelectVip && onSelectVip(vip)}
          style={{ fontWeight: 700 }}
        >
          <Icon name="arrowUpRight" size={18} />
          Invest in VIP {vip.level} ({formatRwf(vip.investment)})
        </button>
      </div>
    </div>
  );
};
