import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { api } from '../services/api';

export const ReferralPage = ({ onNavigate }) => {
  const { currentUser, vipPackages, showToast } = useApp();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [referralData, setReferralData] = useState(null);
  const [loading, setLoading] = useState(false);

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const referralCode = currentUser?.referralCode || 'AFW8K2P';
  const referralLink = `https://apexfinancialwealth.com/register?ref=${referralCode}`;

  // Fetch live referral stats & list
  const fetchReferralData = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    try {
      const res = await api.getReferrals(currentUser.id);
      if (res.success) {
        setReferralData(res);
      }
    } catch (err) {
      console.warn('Failed to load referral data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferralData();
  }, [currentUser?.id]);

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
    const text = encodeURIComponent(
      `Join Apex Financial Wealth Rwanda with my referral code ${referralCode} to earn daily returns from real vehicle fleet pools! Register here: ${referralLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const referralList = useMemo(() => {
    if (!referralData?.referrals) return [];
    return referralData.referrals;
  }, [referralData]);

  const filteredReferrals = useMemo(() => {
    return referralList.filter((ref) => {
      const matchesSearch =
        (ref.referredUser || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ref.phone || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ref.activeVip || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' || (ref.status || 'PENDING').toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [referralList, searchQuery, statusFilter]);

  const totalEarnings = referralData?.total_earnings ?? currentUser?.referralEarnings ?? 0;
  const totalInvites = referralData?.total_referrals ?? referralList.length;
  const activeReferrals = referralData?.active_referrals ?? referralList.filter((r) => r.status === 'PAID' || r.status === 'ELIGIBLE').length;
  const pendingReferrals = referralData?.pending_referrals ?? referralList.filter((r) => r.status === 'PENDING').length;

  return (
    <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
      {/* Top Navigation */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 12, paddingLeft: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Icon name="arrowLeft" size={16} /> Back to Dashboard
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', letterSpacing: -0.5 }}>
              Refer & Earn Cash Rewards
            </h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
              Invite partners and colleagues to join vehicle fleet pools. Earn instant one-time cash bonuses from{' '}
              <strong>2,500 RWF up to 100,000 RWF</strong> when they activate any VIP plan.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchReferralData}
            disabled={loading}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <Icon name="refresh" size={14} /> {loading ? 'Refreshing...' : 'Refresh Status'}
          </button>
        </div>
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
            <div style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 900, letterSpacing: 4, color: '#ffffff' }}>
              {referralCode}
            </div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: '#e0f2fe', marginTop: 4 }}>
              Referred users must activate a qualifying VIP plan for reward distribution.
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

      {/* 4 Stats Cards (Rule 11) */}
      <div className="grid grid-cols-4 gap-6" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            TOTAL EARNINGS
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 4 }}>
            {formatRwf(totalEarnings)}
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-success)', fontWeight: 600 }}>Credited directly to wallet</span>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            TOTAL INVITES
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginTop: 4 }}>
            {totalInvites} Users
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Registered with your code</span>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            ACTIVE / QUALIFIED
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
            {activeReferrals} Active
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>VIP active & reward paid</span>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
            PENDING ACTIVATION
          </span>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-warning)', marginTop: 4 }}>
            {pendingReferrals} Pending
          </div>
          <span style={{ fontSize: '11px', color: 'var(--color-warning)' }}>Awaiting qualifying VIP</span>
        </div>
      </div>

      {/* Grid: Tier Table & Referred Friends List */}
      <div className="grid grid-cols-2 gap-8">
        {/* Tiered Bonus Table (Rule 8) */}
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="gift" size={18} color="var(--color-brand-primary)" />
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                VIP Referral Reward Schedule
              </h3>
            </div>
            <span className="badge badge-popular" style={{ fontSize: '11px' }}>Server-Configured</span>
          </div>

          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>VIP Tier</th>
                  <th>Investment</th>
                  <th>Referral Cash Reward</th>
                </tr>
              </thead>
              <tbody>
                {vipPackages.map((vip) => (
                  <tr key={vip.id}>
                    <td>
                      <strong>VIP {vip.level}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{vip.tier}</div>
                    </td>
                    <td>{formatRwf(vip.investment)}</td>
                    <td>
                      <strong style={{ color: '#d97706', fontSize: 'var(--font-size-sm)' }}>
                        +{formatRwf(vip.referralBonus || vip.referral_bonus)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 16px', backgroundColor: 'var(--color-surface-muted)', fontSize: '11px', color: 'var(--color-text-secondary)' }}>
            ℹ️ Rewards are credited once per unique qualifying VIP activation into your spendable balance.
          </div>
        </div>

        {/* Referred Users List (Rule 12) */}
        <div className="card">
          <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="users" size={18} color="var(--color-brand-primary)" />
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                Your Referred Investors ({filteredReferrals.length})
              </h3>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <select
                className="form-input"
                style={{ padding: '4px 8px', fontSize: '12px', width: 'auto' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="ELIGIBLE">Eligible</option>
              </select>
            </div>
          </div>

          <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--color-border-default)' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by contact or VIP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            />
          </div>

          <div className="table-responsive" style={{ maxHeight: 420, overflowY: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Contact (Masked)</th>
                  <th>Joined Date</th>
                  <th>VIP Plan</th>
                  <th>Reward Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredReferrals.length > 0 ? (
                  filteredReferrals.map((ref, idx) => (
                    <tr key={ref.id || idx}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>
                          {ref.referredUser || 'Apex Investor'}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                          {ref.phone}
                        </div>
                      </td>
                      <td style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                        {ref.joinedDate || 'N/A'}
                      </td>
                      <td>
                        {ref.activeVip && ref.activeVip !== 'None' ? (
                          <span className="badge badge-primary">{ref.activeVip}</span>
                        ) : (
                          <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#64748b' }}>No VIP</span>
                        )}
                      </td>
                      <td>
                        {ref.status === 'PAID' ? (
                          <span className="badge badge-success">+{formatRwf(ref.bonusAmount)} Paid</span>
                        ) : ref.status === 'ELIGIBLE' ? (
                          <span className="badge badge-primary">Eligible ({formatRwf(ref.bonusAmount)})</span>
                        ) : ref.status === 'REVERSED' ? (
                          <span className="badge badge-danger">Reversed</span>
                        ) : ref.status === 'REJECTED' ? (
                          <span className="badge badge-danger">Rejected</span>
                        ) : (
                          <span className="badge badge-warning">Pending VIP</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '30px 20px', color: 'var(--color-text-secondary)' }}>
                      <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>No referrals found</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', marginTop: 4 }}>
                        Share your referral link above to start earning cash rewards!
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* How It Works Workflow (Rule 21) */}
      <div className="card" style={{ marginTop: 'var(--space-8)', padding: 'var(--space-6)' }}>
        <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)', marginBottom: 16 }}>
          How the Apex Referral Program Works
        </h4>
        <div className="grid grid-cols-4 gap-4">
          <div style={{ padding: 16, borderRadius: 8, backgroundColor: 'var(--color-surface-muted)', border: '1px solid var(--color-border-default)' }}>
            <div style={{ fontWeight: 800, color: 'var(--color-brand-primary)', marginBottom: 4 }}>1. Share Invitation</div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
              Share your code <strong>{referralCode}</strong> or direct registration link via WhatsApp, SMS, or Social Media.
            </p>
          </div>
          <div style={{ padding: 16, borderRadius: 8, backgroundColor: 'var(--color-surface-muted)', border: '1px solid var(--color-border-default)' }}>
            <div style={{ fontWeight: 800, color: 'var(--color-brand-primary)', marginBottom: 4 }}>2. Partner Registers</div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
              Your friend signs up. The account permanently links to you as their designated referrer.
            </p>
          </div>
          <div style={{ padding: 16, borderRadius: 8, backgroundColor: 'var(--color-surface-muted)', border: '1px solid var(--color-border-default)' }}>
            <div style={{ fontWeight: 800, color: 'var(--color-brand-primary)', marginBottom: 4 }}>3. VIP Activation</div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
              Partner deposits and activates any vehicle fleet pool (VIP 1 to VIP 10).
            </p>
          </div>
          <div style={{ padding: 16, borderRadius: 8, backgroundColor: 'var(--color-surface-muted)', border: '1px solid var(--color-success)', marginBottom: 4 }}>
            <div style={{ fontWeight: 800, color: 'var(--color-success)', marginBottom: 4 }}>4. Instant Reward</div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', margin: 0 }}>
              Cash reward is immediately credited to your balance and can be withdrawn or reinvested anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
