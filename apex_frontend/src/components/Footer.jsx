import React from 'react';
import { Icon } from './Icons';

export const Footer = ({ onNavigate }) => {
  return (
    <footer
      style={{
        backgroundColor: '#0a1526',
        color: '#94a3b8',
        paddingTop: 'var(--space-16)',
        paddingBottom: 'var(--space-10)',
        borderTop: '1px solid #1e293b',
        marginTop: 'auto'
      }}
    >
      <div className="container">
        {/* Main Footer Grid */}
        <div
          className="grid grid-cols-4 gap-8"
          style={{ marginBottom: 'var(--space-12)' }}
        >
          {/* Brand & Purpose Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-brand-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff'
                }}
              >
                <Icon name="shield" size={22} color="#ffffff" />
              </div>
              <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: '#ffffff', letterSpacing: -0.5 }}>
                APEX FINANCIAL WEALTH
              </span>
            </div>
            <p style={{ fontSize: 'var(--font-size-sm)', lineHeight: 1.6, color: '#94a3b8' }}>
              Rwanda’s premier structured asset pool and vehicle fleet investment platform. Connecting retail and institutional capital to high-utilization commercial transport assets.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8', fontSize: 'var(--font-size-xs)', fontWeight: 600 }}>
              <Icon name="checkCircle" size={16} color="#38bdf8" />
              <span>Verified Fleet Payouts in RWF</span>
            </div>
          </div>

          {/* VIP Packages Column */}
          <div>
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>
              Asset VIP Pools
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--font-size-sm)' }}>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vip-plans')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  VIP 1 – Starter Pool (6,000 RWF)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vip-plans')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  VIP 3 – Vehicle Pool (25,000 RWF)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vip-plans')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  VIP 5 – Prado TX Fleet (100,000 RWF)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vip-plans')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  VIP 8 – Coaster Bus Fleet (500,000 RWF)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vip-plans')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  VIP 10 – Apex Flagship (1,000,000 RWF)
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>
              Platform
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--font-size-sm)' }}>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  How Daily Earnings Work
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('referrals')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  Referral Reward Program (2.5k - 100k)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  ROI & Payout Calculator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  Withdrawal Guidelines (20% Fee)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 0 }}
                >
                  Security & Asset Transparency
                </button>
              </li>
            </ul>
          </div>

          {/* Headquarters & Support Column */}
          <div>
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>
              Kigali Headquarters
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 'var(--font-size-sm)', color: '#cbd5e1' }}>
              <div>
                <strong>Location:</strong>
                <p style={{ color: '#94a3b8', marginTop: 2 }}>Kigali Heights, 4th Floor, KG 7 Ave, Gasabo District, Kigali, Rwanda</p>
              </div>
              <div>
                <strong>Customer Support:</strong>
                <p style={{ color: '#38bdf8', fontWeight: 600, marginTop: 2 }}>+250 788 459 900</p>
              </div>
              <div>
                <strong>Operating Hours:</strong>
                <p style={{ color: '#94a3b8', marginTop: 2 }}>Mon – Sun: 08:00 AM – 10:00 PM CAT</p>
              </div>
              <div>
                <strong>Accepted Methods:</strong>
                <p style={{ color: '#94a3b8', marginTop: 2 }}>MTN MoMo, Airtel Money, Direct Bank Transfer</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div
          style={{
            borderTop: '1px solid #1e293b',
            paddingTop: 'var(--space-6)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            fontSize: 'var(--font-size-xs)',
            color: '#64748b'
          }}
        >
          <div>
            © {new Date().getFullYear()} Apex Financial Wealth Ltd. All rights reserved. Registered under Rwandan commercial code.
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Risk Disclosure</span>
            <span>Asset Pool Charter</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
