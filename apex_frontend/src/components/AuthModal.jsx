import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from './Icons';

export const AuthModal = () => {
  const { activeModal, setActiveModal, login, register } = useApp();
  const [isRegister, setIsRegister] = useState(activeModal === 'register');

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsRegister(activeModal === 'register');
    setError('');
  }, [activeModal]);

  // Check URL parameters for referral code e.g. ?ref=AFW8K2P
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const ref = urlParams.get('ref');
      if (ref) {
        setReferralCode(ref.toUpperCase());
        setIsRegister(true);
      }
    } catch {
      // ignore
    }
  }, []);

  if (!activeModal || (activeModal !== 'login' && activeModal !== 'register')) {
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!phone || !password || !confirmPassword) {
          setError('All required fields must be filled.');
          setLoading(false);
          return;
        }

        if (password !== confirmPassword) {
          setError('Password and Confirm Password do not match.');
          setLoading(false);
          return;
        }

        if (!agreedTerms) {
          setError('You must agree to the Terms & Conditions.');
          setLoading(false);
          return;
        }

        const res = await register({
          fullName: fullName.trim() || 'Apex Investor',
          phone: phone.trim(),
          password,
          confirmPassword,
          referralCode: referralCode.trim()
        });

        if (res.success) {
          setActiveModal(null);
        } else {
          setError(res.error || 'Registration failed.');
        }
      } else {
        if (!phone || !password) {
          setError('Phone number and password are required.');
          setLoading(false);
          return;
        }

        const res = await login(phone.trim(), password);
        if (res.success) {
          setActiveModal(null);
        } else {
          setError(res.error || 'Invalid credentials.');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
        {/* Header Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border-default)' }}>
          <button
            type="button"
            onClick={() => { setIsRegister(false); setError(''); }}
            style={{
              flex: 1,
              padding: '16px 20px',
              background: 'none',
              border: 'none',
              borderBottom: !isRegister ? '3px solid var(--color-brand-primary)' : '3px solid transparent',
              color: !isRegister ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)',
              fontWeight: !isRegister ? 700 : 500,
              fontSize: 'var(--font-size-md)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8
            }}
          >
            <Icon name="user" size={18} />
            LOGIN
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setError(''); }}
            style={{
              flex: 1,
              padding: '16px 20px',
              background: 'none',
              border: 'none',
              borderBottom: isRegister ? '3px solid var(--color-brand-primary)' : '3px solid transparent',
              color: isRegister ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)',
              fontWeight: isRegister ? 700 : 500,
              fontSize: 'var(--font-size-md)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8
            }}
          >
            <Icon name="sparkles" size={18} />
            CREATE ACCOUNT
          </button>
        </div>

        <div style={{ padding: '24px 28px' }}>
          {/* Brand header */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
              {isRegister ? 'Create Your Apex Account' : 'Welcome Back to Apex'}
            </h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
              {isRegister
                ? 'Join Rwanda’s premier fleet & asset investment ecosystem'
                : 'Access your wallet, daily VIP returns, and withdrawal requests'}
            </p>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid var(--color-danger-border)',
                color: 'var(--color-danger)',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-xs)',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Icon name="alertCircle" size={16} color="var(--color-danger)" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="reg-fullname">
                  Full Name
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Mugisha Jean"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label form-label-required" htmlFor="auth-phone">
                Phone Number (Rwandan Mobile)
              </label>
              <div className="input-prefix-wrapper">
                <span className="input-prefix">+250</span>
                <input
                  id="auth-phone"
                  type="tel"
                  className="form-input"
                  placeholder="788 123 456"
                  required
                  value={phone ? phone.replace(/^\+?250/, '') : ''}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '');
                    const cleanDigits = digits.startsWith('0') ? digits.substring(1) : digits;
                    setPhone(cleanDigits ? `+250${cleanDigits}` : '');
                  }}
                />
              </div>
              <span className="form-hint">Used as your primary account identifier and MoMo payout destination</span>
            </div>

            <div className="form-group">
              <label className="form-label form-label-required" htmlFor="auth-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </div>

            {isRegister && (
              <>
                <div className="form-group">
                  <label className="form-label form-label-required" htmlFor="reg-confirm-password">
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="••••••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-refcode">
                    Referral Code (Optional)
                  </label>
                  <input
                    id="reg-refcode"
                    type="text"
                    className="form-input"
                    placeholder="e.g. AFW8K2P"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    style={{ textTransform: 'uppercase', letterSpacing: 1 }}
                  />
                  <span className="form-hint">Referrer receives a tiered bonus upon your VIP activation</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 20 }}>
                  <input
                    id="reg-terms"
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    style={{ marginTop: 3, cursor: 'pointer' }}
                    required
                  />
                  <label htmlFor="reg-terms" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                    I agree to the <strong>Terms of Service</strong>, <strong>Asset Pool Guidelines</strong>, and acknowledge the <strong>20% withdrawal charge</strong>.
                  </label>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading}
              style={{ fontWeight: 700 }}
            >
              {loading ? (
                'Processing...'
              ) : isRegister ? (
                'CREATE ACCOUNT (+500 RWF BONUS)'
              ) : (
                'LOGIN TO DASHBOARD'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
