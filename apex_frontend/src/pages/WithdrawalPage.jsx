import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const WithdrawalPage = ({ onNavigate }) => {
  const {
    currentUser,
    settings,
    submitWithdrawal
  } = useApp();

  const [amount, setAmount] = useState('');
  const [payoutPhone, setPayoutPhone] = useState(currentUser?.phone || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const minWithdrawal = settings.minimumWithdrawal || 2000;
  const feePercent = settings.withdrawalFeePercent || 20;

  const numAmount = Number(amount) || 0;
  const calculatedFee = Math.round(numAmount * (feePercent / 100));
  const calculatedNetPayout = Math.max(0, numAmount - calculatedFee);

  const isBelowMinimum = numAmount > 0 && numAmount < minWithdrawal;
  const isOverBalance = numAmount > (currentUser?.walletBalance || 0);

  const handleQuickAmount = (amt) => {
    setAmount(String(amt));
    setError('');
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setError('');

    if (numAmount < minWithdrawal) {
      setError(`Minimum withdrawal is ${formatRwf(minWithdrawal)}.`);
      return;
    }

    if (isOverBalance) {
      setError('Insufficient wallet balance.');
      return;
    }

    if (!payoutPhone) {
      setError('Please provide a payout phone number.');
      return;
    }

    setLoading(true);
    const res = submitWithdrawal({
      amount: numAmount,
      payoutPhone
    });
    setLoading(false);

    if (res.success) {
      setAmount('');
    } else {
      setError(res.error || 'Withdrawal failed.');
    }
  };

  return (
    <div className="container-narrow" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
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
          Withdraw Money
        </h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
          Transfer funds directly from your Apex wallet to your MTN Mobile Money or Airtel Money account.
        </p>
      </div>

      <div className="card">
        <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)', display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="arrowDownLeft" size={20} color="var(--color-brand-primary)" />
            <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
              WITHDRAWAL FORM
            </span>
          </div>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            Processing: 08:00 AM – 06:00 PM CAT
          </span>
        </div>

        <div className="card-body">
          {/* Available Balance Showcase */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '18px',
              marginBottom: 'var(--space-6)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Available Liquid Balance
              </span>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 2 }}>
                {formatRwf(currentUser?.walletBalance)}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className="badge badge-primary">RWF WALLET</span>
              <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                Account: {currentUser?.phone}
              </div>
            </div>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid var(--color-danger-border)',
                color: 'var(--color-danger)',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-xs)',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <Icon name="alertCircle" size={18} color="var(--color-danger)" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleWithdraw}>
            {/* Amount input */}
            <div className="form-group">
              <label className="form-label form-label-required" htmlFor="wth-amount">
                Withdrawal Amount (RWF)
              </label>
              <input
                id="wth-amount"
                type="number"
                className="form-input"
                placeholder="Enter amount (min 2,000 RWF)"
                min={minWithdrawal}
                step="100"
                required
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700 }}
              />

              {/* Quick Amount Buttons */}
              <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                {[2000, 5000, 10000, 25000, 50000, 100000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleQuickAmount(amt)}
                    style={{ fontSize: '11px', padding: '4px 10px' }}
                  >
                    {formatRwf(amt)}
                  </button>
                ))}
                {currentUser?.walletBalance > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleQuickAmount(currentUser.walletBalance)}
                    style={{ fontSize: '11px', padding: '4px 10px', color: 'var(--color-brand-primary)', fontWeight: 700 }}
                  >
                    MAX ({formatRwf(currentUser.walletBalance)})
                  </button>
                )}
              </div>
            </div>

            {/* Payout Phone */}
            <div className="form-group">
              <label className="form-label form-label-required" htmlFor="wth-phone">
                Payout Mobile Money Number
              </label>
              <input
                id="wth-phone"
                type="tel"
                className="form-input"
                placeholder="+250 788 123 456"
                required
                value={payoutPhone}
                onChange={(e) => setPayoutPhone(e.target.value)}
              />
              <span className="form-hint">MTN MoMo or Airtel Money number registered in Rwanda</span>
            </div>

            {/* Real-Time Fee & Net Payout Calculation Slip */}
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
                Withdrawal Receipt Breakdown
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--font-size-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Requested Amount:</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-text-dark)' }}>{formatRwf(numAmount)}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Withdrawal Charge ({feePercent}%):</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-danger)' }}>−{formatRwf(calculatedFee)}</span>
                </div>

                <div style={{ height: 1, backgroundColor: '#c5daf0', margin: '4px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 700, color: 'var(--color-text-dark)' }}>Net You Receive (MoMo):</span>
                  <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-success)' }}>
                    {formatRwf(calculatedNetPayout)}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-text-muted)', marginTop: 4 }}>
                  <span>Minimum Platform Withdrawal:</span>
                  <span>{formatRwf(minWithdrawal)}</span>
                </div>
              </div>
            </div>

            {/* Validation warning if below minimum */}
            {isBelowMinimum && (
              <div style={{ color: 'var(--color-danger)', fontSize: 'var(--font-size-xs)', marginBottom: 16, fontWeight: 600 }}>
                ❌ Requested amount ({formatRwf(numAmount)}) is below the minimum required withdrawal of {formatRwf(minWithdrawal)}.
              </div>
            )}

            {isOverBalance && (
              <div style={{ color: 'var(--color-danger)', fontSize: 'var(--font-size-xs)', marginBottom: 16, fontWeight: 600 }}>
                ❌ Amount exceeds your available wallet balance of {formatRwf(currentUser?.walletBalance)}.
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading || numAmount < minWithdrawal || isOverBalance}
              style={{ fontWeight: 800 }}
            >
              {loading ? (
                'Processing Request...'
              ) : (
                <>
                  <Icon name="arrowDownLeft" size={18} />
                  REQUEST WITHDRAWAL ({formatRwf(calculatedNetPayout)} NET)
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
