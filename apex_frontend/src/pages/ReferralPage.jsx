import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const ReferralPage = ({ onNavigate }) => {
  const { currentUser, vipPackages, referrals, showToast } = useApp();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const referralCode = currentUser?.referralCode || 'AFW8K2P';
  const referralLink = `https://apexfinancialwealth.com/register?ref=${referralCode}`;

  const copyToClipboard = (text, isLink = false) => {
    navigator.clipboard.writeText(text);
    if (isLink) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      showToast('Referral link copied to clipboard!', 'success');
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
      showToast('Referral code copied!', 'success');
    }
  };

  const handleShareWhatsapp = () => {
    const text = encodeURIComponent(`Join Apex Financial Wealth Rwanda with my code ${referralCode} to earn daily income from real vehicle fleet pools! Register here: ${referralLink}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
      {/* Title */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 12, paddingLeft: 0 }}
        >
          ← Back to Dashboard
        </button>
        <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', letterSpacing: -0.5 }}>
          Refer & Earn Cash Rewards
        </h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
          Invite colleagues and friends to invest in vehicle pools. Earn instant bonuses from <strong>2,500 RWF up to 100,000 RWF</strong> when they activate a VIP plan.
        </p>
      </div>

      {/* Hero Referral Code Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #034ea2 0%, #1e6ac0 100%)',
          color: '#ffffff',
          padding: 'var(--space-8)',
          borderRadius: 'var(--radius-lg)',
          marginBottom: 'var(--space-8)',
          boxShadow: '0 10px 25px -5px rgba(3, 78, 162, 0.3)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', marginBottom: 8 }}>
              YOUR EXCLUSIVE REFERRAL CODE
            </span>
            <div style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, letterSpacing: 4, color: '#ffffff' }}>
              {referralCode}
            </div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: '#e0f2fe', marginTop: 4 }}>
              Share this code or your personalized invitation link
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => copyToClipboard(referralCode, false)}
              style={{ fontWeight: 700, backgroundColor: '#ffffff', color: 'var(--color-brand-primary)' }}
            >
              <Icon name={copiedCode ? 'check' : 'copy'} size={18} />
              {copiedCode ? 'CODE COPIED' : 'COPY CODE'}
            </button>

            <button
              type="button"
              className="btn btn-lg"
              onClick={() => copyToClipboard(referralLink, true)}
              style={{
                backgroundColor: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.3)',
                fontWeight: 700
              }}
            >
              <Icon name={copiedLink ? 'check' : 'share'} size={18} />
              {copiedLink ? 'LINK COPIED' : 'COPY LINK'}
            </button>

            <button
              type="button"
              className="btn btn-lg"
              onClick={handleShareWhatsapp}
              style={{
                backgroundColor: '#25D366',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700
              }}
            >
              <Icon name="share" size={18} />
              SHARE ON WHATSAPP
            </button>
          </div>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-4 gap-6" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            TOTAL EARNINGS
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 4 }}>
            {formatRwf(25000)}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: 600 }}>Credited directly to wallet</span>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            TOTAL INVITES
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 4 }}>
            12 Users
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Registered with code</span>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            ACTIVE VIPS
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
            8 Active
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>Generating fleet yield</span>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            PENDING ACTIVATION
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-warning)', marginTop: 4 }}>
            2 Pending
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-warning)' }}>Awaiting deposit review</span>
        </div>
      </div>

      {/* Grid: Tier Table & Referred Friends List */}
      <div className="grid grid-cols-2 gap-8">
        {/* Tiered Bonus Table */}
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="gift" size={18} color="var(--color-brand-primary)" />
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                VIP Referral Reward Schedule
              </h3>
            </div>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>One-time upon VIP activation</span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>VIP Tier</th>
                  <th>Investment</th>
                  <th>Referral Cash Bonus</th>
                </tr>
              </thead>
              <tbody>
                {vipPackages.map((vip) => (
                  <tr key={vip.id}>
                    <td>
                      <strong>VIP {vip.level}</strong> ({vip.tier})
                    </td>
                    <td>{formatRwf(vip.investment)}</td>
                    <td>
                      <strong style={{ color: '#d97706', fontSize: 'var(--font-size-sm)' }}>
                        +{formatRwf(vip.referralBonus)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Referred Users List */}
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="users" size={18} color="var(--color-brand-primary)" />
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Your Referred Investors
              </h3>
            </div>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Live Status</span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Friend / Contact</th>
                  <th>Joined Date</th>
                  <th>VIP Plan</th>
                  <th>Bonus Status</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((ref) => (
                  <tr key={ref.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{ref.referredUser}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{ref.phone}</div>
                    </td>
                    <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                      {ref.joinedDate}
                    </td>
                    <td>
                      <span className="badge badge-primary">{ref.activeVip}</span>
                    </td>
                    <td>
                      {ref.bonusEarned ? (
                        <span className="badge badge-success">+{formatRwf(ref.bonusAmount)} Paid</span>
                      ) : ref.bonusAmount > 0 ? (
                        <span className="badge badge-warning">Pending Activation</span>
                      ) : (
                        <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>Unactivated</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
