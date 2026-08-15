import React from 'react';
import { Icon } from './Icons';

export const VipCard = ({ vip, onSelect, isCurrentActive = false }) => {
  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  return (
    <div
      className={`card card-hoverable vip-investment-card ${isCurrentActive ? 'card-active-vip' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        border: isCurrentActive ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border-default)',
        background: '#ffffff',
        boxShadow: isCurrentActive ? '0 8px 24px rgba(3, 78, 162, 0.12)' : 'var(--shadow-card)',
        overflow: 'hidden'
      }}
    >
      {/* 2. Badge (HOT / POPULAR / STARTER / etc.) */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 2,
          display: 'flex',
          gap: 6
        }}
      >
        {isCurrentActive && (
          <span className="badge badge-success" style={{ fontWeight: 700 }}>
            CURRENT PLAN
          </span>
        )}
        <span className={`badge ${vip.badgeType || 'badge-popular'}`}>
          {vip.badge || `VIP ${vip.level}`}
        </span>
      </div>

      {/* 3. Car Image & Fleet Asset Preview */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 180,
          backgroundColor: 'var(--color-surface-muted)',
          overflow: 'hidden'
        }}
      >
        <img
          src={vip.image}
          alt={`${vip.name} - ${vip.vehicleName}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform var(--motion-duration-normal) var(--motion-ease)'
          }}
          className="vip-card-image"
          loading="lazy"
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '8px 14px',
            background: 'linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0) 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          <Icon name="car" size={16} color="#93c5fd" />
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
            {vip.vehicleName}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* 1. VIP Level & Tier Title */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-brand-primary)', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              {vip.tier}
            </span>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              {vip.activeCount || 50}+ Active Fleet Pools
            </span>
          </div>
          <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 2 }}>
            VIP {vip.level}
          </h3>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            {vip.purpose}
          </p>
        </div>

        {/* 4. Investment Amount & 5. Daily Income Matrix */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-muted)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            marginBottom: 'var(--space-4)',
            border: '1px solid #d0e1f3'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Investment
            </span>
            <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-brand-primary)' }}>
              {formatRwf(vip.investment)}
            </span>
          </div>

          <div style={{ height: 1, backgroundColor: '#c5daf0', margin: '6px 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
              Daily Income
            </span>
            <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-success)' }}>
              +{formatRwf(vip.dailyEarning)} / day
            </span>
          </div>
        </div>

        {/* Breakdown details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'var(--space-5)', fontSize: 'var(--font-size-xs)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
            <span>Net User Gets / Day (after 20% fee):</span>
            <span style={{ fontWeight: 700, color: 'var(--color-text-dark)' }}>{formatRwf(vip.netDailyIncome)}</span>
          </div>

          {/* 6. Duration */}
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
            <span>Duration:</span>
            <span style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{vip.durationDays} Days</span>
          </div>

          {/* 7. Total Return */}
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
            <span>Estimated Total Return:</span>
            <span style={{ fontWeight: 700, color: 'var(--color-brand-primary)' }}>{formatRwf(vip.totalReturn)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)' }}>
            <span>Referral Bonus Reward:</span>
            <span style={{ fontWeight: 700, color: '#d97706' }}>+{formatRwf(vip.referralBonus)}</span>
          </div>
        </div>

        {/* 8. Clear Investment Button */}
        <div style={{ marginTop: 'auto', paddingTop: 'var(--space-2)' }}>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => onSelect(vip)}
            style={{
              padding: '12px 18px',
              fontSize: 'var(--font-size-sm)',
              fontWeight: 700,
              backgroundColor: isCurrentActive ? '#059669' : 'var(--color-brand-primary)',
              borderColor: isCurrentActive ? '#059669' : 'var(--color-brand-primary)'
            }}
          >
            {isCurrentActive ? (
              <>
                <Icon name="checkCircle" size={16} color="#ffffff" />
                Active VIP Plan
              </>
            ) : (
              <>
                <Icon name="arrowUpRight" size={16} color="#ffffff" />
                Activate VIP {vip.level}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
