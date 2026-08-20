import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from './Icons';

export const Navbar = ({ currentTab, onNavigate }) => {
  const { currentUser, logout, setActiveModal } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const navLinks = [
    { id: 'landing', label: 'Personal' },
    { id: 'vip-plans', label: 'VIP Plans' },
    { id: 'fleet', label: 'Fleet Assets' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'about', label: 'About Apex' },
    { id: 'help', label: 'Help & Support' }
  ];

  return (
    <header
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--color-border-default)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)'
      }}
    >
      {/* Top micro-bar for Rwandan financial trust */}
      <div
        style={{
          backgroundColor: '#0a192f',
          color: '#cbd5e1',
          fontSize: 'var(--font-size-xs)',
          padding: '6px 0',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981' }} />
              <strong>Apex Financial Wealth Rwanda</strong> — Regulated Asset & Fleet Platform
            </span>
            <span style={{ display: 'none', md: 'inline', color: '#94a3b8' }}>
              • Kigali, Rwanda | Support: +250 788 459 900
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '11px', color: '#94a3b8' }}>
            <span>Operating Currency: <strong>RWF</strong></span>
            <span>• 24/7 Mobile Money Payouts</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          style={{
            background: 'none',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-brand-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 10px rgba(3, 78, 162, 0.25)'
            }}
          >
            <Icon name="shield" size={24} color="#ffffff" />
          </div>
          <div>
            <span
              style={{
                fontSize: 'var(--font-size-xl)',
                fontWeight: 800,
                letterSpacing: -0.5,
                color: 'var(--color-brand-primary)',
                display: 'block',
                lineHeight: 1.1
              }}
            >
              APEX
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                letterSpacing: 1.5,
                color: 'var(--color-text-secondary)',
                textTransform: 'uppercase',
                display: 'block'
              }}
            >
              Financial Wealth
            </span>
          </div>
        </button>

        {/* Desktop Links */}
        <nav style={{ display: 'none', md: 'flex', alignItems: 'center', gap: 28 }} className="desktop-nav">
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 'var(--font-size-sm)',
                fontWeight: currentTab === link.id ? 700 : 500,
                color: currentTab === link.id ? 'var(--color-brand-primary)' : 'var(--color-text-dark)',
                padding: '8px 0',
                position: 'relative',
                transition: 'color var(--motion-duration-fast) var(--motion-ease)'
              }}
            >
              {link.label}
              {currentTab === link.id && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    backgroundColor: 'var(--color-brand-primary)',
                    borderRadius: 2
                  }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* User Actions & Auth Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {(currentUser.role === 'admin' || currentUser.role === 'super_admin' || currentUser.role?.includes('admin')) ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onNavigate('admin')}
                  style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Icon name="settings" size={16} />
                  Admin Panel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="btn btn-secondary btn-sm"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderColor: '#c7ddf4',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 14px'
                  }}
                >
                  <div style={{ textAlign: 'left', display: 'none', sm: 'block' }}>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', lineHeight: 1 }}>
                      {currentUser.fullName}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-brand-primary)' }}>
                      {formatRwf(currentUser.walletBalance)}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-brand-primary)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '12px'
                    }}
                  >
                    {currentUser.fullName ? currentUser.fullName.charAt(0) : 'U'}
                  </div>
                </button>
              )}

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={logout}
                title="Log Out"
                aria-label="Log Out"
              >
                <Icon name="logOut" size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setActiveModal('login')}
                style={{ fontWeight: 600 }}
              >
                LOGIN
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveModal('register')}
                style={{ fontWeight: 700, boxShadow: '0 4px 12px rgba(3, 78, 162, 0.25)' }}
              >
                OPEN ACCOUNT
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            style={{ display: 'flex', md: 'none' }}
          >
            <Icon name={mobileMenuOpen ? 'x' : 'menu'} size={24} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderTop: '1px solid var(--color-border-default)',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}
        >
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => {
                onNavigate(link.id);
                setMobileMenuOpen(false);
              }}
              style={{
                background: 'none',
                border: 'none',
                textAlign: 'left',
                padding: '10px 0',
                fontSize: 'var(--font-size-md)',
                fontWeight: currentTab === link.id ? 700 : 500,
                color: currentTab === link.id ? 'var(--color-brand-primary)' : 'var(--color-text-dark)',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              {link.label}
            </button>
          ))}

          {currentUser && (
            <button
              type="button"
              onClick={() => {
                onNavigate(currentUser.role === 'admin' ? 'admin' : 'dashboard');
                setMobileMenuOpen(false);
              }}
              className="btn btn-primary btn-block"
              style={{ marginTop: 8 }}
            >
              {currentUser.role === 'admin' ? 'Open Admin Portal' : 'Open User Dashboard'}
            </button>
          )}
        </div>
      )}
    </header>
  );
};
