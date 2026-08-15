import React from 'react';
import { useApp } from '../context/AppContext';
import { VipCard } from '../components/VipCard';
import { Calculator } from '../components/Calculator';
import { Icon } from '../components/Icons';

export const LandingPage = ({ onNavigate }) => {
  const { vipPackages, platformStats, currentUser, setActiveModal, setSelectedVipForDeposit } = useApp();

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const handleSelectVip = (vip) => {
    setSelectedVipForDeposit(vip);
    if (!currentUser) {
      setActiveModal('register');
    } else {
      onNavigate('deposit');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
      {/* 1. HERO SECTION */}
      <section
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, var(--color-surface-muted) 100%)',
          paddingTop: 'var(--space-14)',
          paddingBottom: 'var(--space-16)',
          borderBottom: '1px solid #dbeafe'
        }}
      >
        <div className="container">
          <div className="grid grid-cols-2 gap-8" style={{ alignItems: 'center' }}>
            {/* Left Column: Value Proposition */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: '#ffffff',
                  border: '1px solid #c7ddf4',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-xl)',
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 700,
                  color: 'var(--color-brand-primary)',
                  marginBottom: 'var(--space-4)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <Icon name="shield" size={16} color="var(--color-brand-primary)" />
                <span>Rwanda’s Structured Vehicle Fleet Investment Platform</span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: '#0f172a',
                  letterSpacing: -1,
                  marginBottom: 'var(--space-5)'
                }}
              >
                BUILD YOUR <span style={{ color: 'var(--color-brand-primary)' }}>FINANCIAL FUTURE</span> WITH REAL FLEET ASSETS.
              </h1>

              <p
                style={{
                  fontSize: 'var(--font-size-lg)',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.6,
                  marginBottom: 'var(--space-8)',
                  maxWidth: 540
                }}
              >
                Invest in transparent, high-utilization Rwandan vehicle pools and commercial transport fleets. Earn structured daily earnings in RWF with verified mobile money payouts.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate('vip-plans')}
                  style={{ fontWeight: 700, boxShadow: '0 6px 16px rgba(3, 78, 162, 0.25)' }}
                >
                  <Icon name="arrowUpRight" size={20} />
                  VIEW VIP PLANS
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => (currentUser ? onNavigate('dashboard') : setActiveModal('register'))}
                  style={{ fontWeight: 700 }}
                >
                  <Icon name="sparkles" size={20} color="var(--color-brand-primary)" />
                  {currentUser ? 'OPEN DASHBOARD' : 'GET STARTED (+500 RWF)'}
                </button>
              </div>

              {/* Trust Indicators */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 'var(--space-8)', paddingTop: 'var(--space-6)', borderTop: '1px solid #d0e1f3' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="checkCircle" size={18} color="#10b981" />
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-dark)' }}>
                    Daily Payouts
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="checkCircle" size={18} color="#10b981" />
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-dark)' }}>
                    MTN MoMo & Airtel
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="checkCircle" size={18} color="#10b981" />
                  <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: 'var(--color-text-dark)' }}>
                    Admin Audited
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Fleet Business Visual */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: '0 20px 35px -10px rgba(15, 23, 42, 0.25)',
                  border: '4px solid #ffffff',
                  position: 'relative'
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
                  alt="Apex Commercial Vehicle Fleet Management in Rwanda"
                  style={{ width: '100%', height: 380, objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(10, 25, 47, 0.9) 0%, rgba(10, 25, 47, 0.2) 60%, transparent 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: 24,
                    color: '#ffffff'
                  }}
                >
                  <span className="badge badge-popular" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>
                    REAL-WORLD COMMERCIAL ASSETS
                  </span>
                  <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: '#ffffff' }}>
                    Apex Managed Fleet Ecosystem
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: '#cbd5e1', marginTop: 4 }}>
                    Capital is deployed directly into airport shuttle fleets, luxury hospitality vehicles, and intercity transit operations in Rwanda.
                  </p>
                </div>
              </div>

              {/* Floating Asset Yield Pill */}
              <div
                style={{
                  position: 'absolute',
                  top: -15,
                  right: -15,
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 18px',
                  boxShadow: 'var(--shadow-xl)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-success-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-success)'
                  }}
                >
                  <Icon name="trendingUp" size={20} color="var(--color-success)" />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                    Active Fleet Payout Rate
                  </div>
                  <div style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                    20% - 25% Daily ROI
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK FINANCIAL METRIC CARDS */}
      <section className="container">
        <div className="grid grid-cols-3 gap-6">
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              borderLeft: '4px solid var(--color-brand-primary)'
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Icon name="users" size={24} color="var(--color-brand-primary)" />
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                ACTIVE INVESTORS
              </div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                {(platformStats?.totalUsers || 1250).toLocaleString()}+
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              borderLeft: '4px solid var(--color-surface-strong)'
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Icon name="car" size={24} color="var(--color-surface-strong)" />
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                VIP ASSET TIERS
              </div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
                10 Managed Pools
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              borderLeft: '4px solid var(--color-success)'
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-success-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Icon name="wallet" size={24} color="var(--color-success)" />
            </div>
            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)' }}>
                TOTAL WITHDRAWALS
              </div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-success)' }}>
                {formatRwf(platformStats?.totalWithdrawals || 48920000)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. VIP PLANS SPOTLIGHT */}
      <section className="container" id="vip-plans-section">
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto var(--space-10) auto' }}>
          <span className="badge badge-popular" style={{ marginBottom: 8 }}>
            CHOOSE YOUR VIP PLAN
          </span>
          <h2 style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 800, color: 'var(--color-text-dark)', letterSpacing: -0.5 }}>
            Structured Fleet Asset Packages
          </h2>
          <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', marginTop: 8 }}>
            Select an asset participation level from entry-level starter pools to high-allocation executive fleets.
          </p>
        </div>

        {/* Featured Grid of VIP Cards */}
        <div className="grid grid-cols-3 gap-6" style={{ marginBottom: 'var(--space-8)' }}>
          {vipPackages.slice(0, 6).map((vip) => (
            <VipCard
              key={vip.id}
              vip={vip}
              onSelect={handleSelectVip}
              isCurrentActive={currentUser?.activeVipId === vip.id}
            />
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={() => onNavigate('vip-plans')}
            style={{ fontWeight: 700, padding: '14px 32px' }}
          >
            <Icon name="arrowUpRight" size={18} />
            Explore All 10 VIP Plans (VIP 1 to VIP 10) →
          </button>
        </div>
      </section>

      {/* 4. UNDERLYING FLEET BUSINESS & REAL-WORLD TRANSPARENCY */}
      <section style={{ backgroundColor: '#ffffff', padding: 'var(--space-16) 0', borderTop: '1px solid var(--color-border-default)', borderBottom: '1px solid var(--color-border-default)' }}>
        <div className="container">
          <div className="grid grid-cols-2 gap-8" style={{ alignItems: 'center' }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: 8 }}>
                ASSET OPERATIONS IN RWANDA
              </span>
              <h2 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', marginBottom: 16 }}>
                How Apex Generates Daily Transport Returns
              </h2>
              <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                Unlike speculative platforms, Apex Financial Wealth generates stable cashflow by deploying physical vehicle fleets across Rwanda's rapidly expanding mobility sectors:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-brand-primary)', flexShrink: 0 }}>
                    1
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-dark)' }}>Kigali Airport & Corporate Shuttles:</strong>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>High-utilization corporate transport contracted with international organizations and Kigali hotels.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-brand-primary)', flexShrink: 0 }}>
                    2
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-dark)' }}>Intercity Passenger & Coaster Fleets:</strong>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>Commercial passenger bus operations connecting Kigali, Musanze, Rubavu, and Huye.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-brand-primary)', flexShrink: 0 }}>
                    3
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-dark)' }}>Executive Diplomatic & VIP Hospitality:</strong>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>Luxury Land Cruiser Prado and Mercedes fleets for national summits and VIP delegations.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', height: 200 }}>
                <img
                  src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80"
                  alt="City Pool"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', height: 200 }}>
                <img
                  src="https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=600&q=80"
                  alt="Prado TX Fleet"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', height: 200 }}>
                <img
                  src="https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=600&q=80"
                  alt="Coaster Fleet"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', height: 200 }}>
                <img
                  src="https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=600&q=80"
                  alt="Apex Luxury Fleet"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS (4 STEPS) */}
      <section className="container">
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto var(--space-10) auto' }}>
          <span className="badge badge-popular" style={{ marginBottom: 8 }}>
            SIMPLE 4-STEP PROCESS
          </span>
          <h2 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
            How Apex Wealth Operates
          </h2>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 6 }}>
            Transparent verification process designed for full financial security
          </p>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-4) auto',
                fontWeight: 800,
                fontSize: 'var(--font-size-lg)'
              }}
            >
              1
            </div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginBottom: 6 }}>
              Register Account
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Sign up with your Rwandan phone number. Get an instant 500 RWF welcome gift.
            </p>
          </div>

          <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-4) auto',
                fontWeight: 800,
                fontSize: 'var(--font-size-lg)'
              }}
            >
              2
            </div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginBottom: 6 }}>
              Select VIP Plan
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Pick from 10 tiers (6,000 RWF to 1,000,000 RWF) according to your financial goals.
            </p>
          </div>

          <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--color-surface-muted)',
                color: 'var(--color-brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-4) auto',
                fontWeight: 800,
                fontSize: 'var(--font-size-lg)'
              }}
            >
              3
            </div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginBottom: 6 }}>
              Send MoMo & Paste SMS
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Transfer investment to the official payment number and paste the complete confirmation SMS.
            </p>
          </div>

          <div className="card" style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-4) auto',
                fontWeight: 800,
                fontSize: 'var(--font-size-lg)'
              }}
            >
              4
            </div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginBottom: 6 }}>
              Admin Approval & Daily Returns
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
              Admin confirms payment. VIP becomes active and daily earnings begin with 24/7 withdrawals.
            </p>
          </div>
        </div>
      </section>

      {/* 6. CALCULATOR EMBED */}
      <section className="container">
        <Calculator onSelectVip={handleSelectVip} />
      </section>

      {/* 7. REFERRAL BANNER */}
      <section className="container">
        <div
          style={{
            background: 'linear-gradient(135deg, #034ea2 0%, #1e6ac0 100%)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-10) var(--space-12)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 24,
            boxShadow: '0 12px 30px -5px rgba(3, 78, 162, 0.35)'
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', marginBottom: 8 }}>
              TIERED REFERRAL PROGRAM
            </span>
            <h2 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: '#ffffff' }}>
              Earn Up to 100,000 RWF per Referral
            </h2>
            <p style={{ fontSize: 'var(--font-size-sm)', color: '#e0f2fe', marginTop: 6, lineHeight: 1.5 }}>
              Share your unique referral code. When your friends activate their VIP plans, you receive instant cash bonuses ranging from <strong>2,500 RWF (VIP 1)</strong> up to <strong>100,000 RWF (VIP 10)</strong> directly into your wallet!
            </p>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('referrals')}
              style={{ fontWeight: 800, backgroundColor: '#ffffff', color: 'var(--color-brand-primary)', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
            >
              <Icon name="share" size={20} color="var(--color-brand-primary)" />
              VIEW REFERRAL REWARDS
            </button>
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section className="container" style={{ paddingBottom: 'var(--space-12)' }}>
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto var(--space-8) auto' }}>
          <h2 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
            Frequently Asked Questions
          </h2>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
            Everything you need to know about deposits, daily payouts, and withdrawal charges
          </p>
        </div>

        <div style={{ maxWidth: 840, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-brand-primary)', marginBottom: 6 }}>
              When do my daily earnings start?
            </h4>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Daily earnings start strictly <strong>after</strong> an Administrator verifies and approves your payment confirmation SMS. You will see your VIP tier status switch to <strong>ACTIVE</strong> in your dashboard.
            </p>
          </div>

          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-brand-primary)', marginBottom: 6 }}>
              What is the minimum withdrawal and what are the fees?
            </h4>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              The platform minimum withdrawal is <strong>2,000 RWF</strong>. A <strong>20% withdrawal charge</strong> is deducted from requested withdrawals to cover commercial fleet maintenance, insurance, and mobile money transaction charges.
            </p>
          </div>

          <div className="card" style={{ padding: 'var(--space-6)' }}>
            <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-brand-primary)', marginBottom: 6 }}>
              Why must I paste the entire payment SMS message?
            </h4>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              Pasting the complete SMS confirmation text received from MTN MoMo or Airtel Money ensures our audit system can cross-check transaction IDs, timestamps, and sender phone numbers quickly, preventing delays in activating your VIP plan.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
