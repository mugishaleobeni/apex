import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { uploadToCloudinary } from '../services/cloudinary';
import { Icon } from '../components/Icons';

export const DepositPage = ({ onNavigate }) => {
  const {
    vipPackages,
    settings,
    currentUser,
    selectedVipForDeposit,
    deposits,
    submitDeposit
  } = useApp();

  const [selectedVipId, setSelectedVipId] = useState(
    selectedVipForDeposit?.id || currentUser?.activeVipId || vipPackages[4]?.id || 'vip-5'
  );
  const [paymentMessage, setPaymentMessage] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedVipForDeposit) {
      setSelectedVipId(selectedVipForDeposit.id);
    }
  }, [selectedVipForDeposit]);

  const selectedVip = (vipPackages && vipPackages.length > 0)
    ? (vipPackages.find((v) => v.id === selectedVipId) || vipPackages[0])
    : {
        id: 'vip-1',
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

  // Find existing deposits for current user
  const userDeposits = deposits.filter((d) => d.userId === currentUser?.id);
  const pendingDeposit = userDeposits.find((d) => d.status === 'PENDING');

  const handleCopyPaymentNumber = () => {
    const numberToCopy = settings.paymentNumber || '0788459900';
    navigator.clipboard.writeText(numberToCopy);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2500);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshotFile(file);
      const preview = URL.createObjectURL(file);
      setScreenshotPreview(preview);
    }
  };

  const handlePasteSampleSms = () => {
    const sample = `TxId: ${Math.floor(10000000000 + Math.random() * 90000000000)}. You have transferred ${formatRwf(selectedVip.investment)} to ${settings.paymentAccountName || 'APEX WEALTH ASSETS LTD'} (${settings.paymentNumber || '0788459900'}) on ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString()}. Fee: 100 RWF. New Balance: 24,500 RWF.`;
    setPaymentMessage(sample);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!paymentMessage || paymentMessage.trim().length < 15) {
      alert('Please paste the complete SMS confirmation message.');
      return;
    }

    setIsSubmitting(true);
    let uploadedUrl = null;

    if (screenshotFile) {
      uploadedUrl = await uploadToCloudinary(screenshotFile, 'apex_receipts');
    }

    const res = submitDeposit({
      vipId: selectedVip.id,
      paymentMessage,
      screenshotUrl: uploadedUrl
    });

    setIsSubmitting(false);
    if (res.success) {
      setPaymentMessage('');
      setScreenshotFile(null);
      setScreenshotPreview('');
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
          Deposit & Activate VIP Package
        </h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
          Send investment funds via MTN MoMo / Airtel Money and paste the full confirmation SMS to initiate activation.
        </p>
      </div>

      {/* Pending Banner Notice */}
      {pendingDeposit && (
        <div
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            border: '1px solid var(--color-warning-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 22px',
            marginBottom: 'var(--space-8)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 14
          }}
        >
          <div style={{ marginTop: 2 }}>
            <Icon name="clock" size={24} color="#b45309" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 'var(--font-size-md)', color: '#92400e' }}>
                Pending Deposit Awaiting Admin Approval
              </strong>
              <span className="badge badge-warning">PENDING REVIEW</span>
            </div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: '#78350f', marginTop: 4, lineHeight: 1.5 }}>
              Your deposit of <strong>{formatRwf(pendingDeposit.amount)}</strong> for <strong>VIP {pendingDeposit.vipLevel}</strong> is currently being reviewed by an administrator.
              <br />
              <strong style={{ color: '#92400e' }}>Important:</strong> Daily earnings will automatically begin once your payment is verified and approved.
            </p>
          </div>
        </div>
      )}

      {/* Step 1: VIP Package Selection */}
      <div className="card" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
          <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
            STEP 1: SELECT YOUR TARGET VIP ASSET TIER
          </span>
        </div>

        <div className="card-body">
          <div className="form-group">
            <label className="form-label" htmlFor="vip-select">
              Select VIP Package
            </label>
            <select
              id="vip-select"
              className="form-select"
              value={selectedVipId}
              onChange={(e) => setSelectedVipId(e.target.value)}
              style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}
            >
              {vipPackages.map((vip) => (
                <option key={vip.id} value={vip.id}>
                  VIP {vip.level} ({vip.tier}) — Investment: {formatRwf(vip.investment)} | Daily: +{formatRwf(vip.dailyEarning)}/day
                </option>
              ))}
            </select>
          </div>

          {/* Selected VIP Highlight Box */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <img
                src={selectedVip.image}
                alt={selectedVip.vehicleName}
                style={{ width: 72, height: 54, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
              />
              <div>
                <span className="badge badge-popular">VIP {selectedVip.level} — {selectedVip.tier}</span>
                <h4 style={{ fontSize: 'var(--font-size-md)', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: 2 }}>
                  {selectedVip.vehicleName}
                </h4>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                  Daily Return: <strong style={{ color: 'var(--color-success)' }}>+{formatRwf(selectedVip.dailyEarning)} / day</strong>
                </span>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                Required Investment
              </div>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-brand-primary)' }}>
                {formatRwf(selectedVip.investment)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Payment Instructions */}
      <div className="card" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
          <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
            STEP 2: SEND MOBILE MONEY PAYMENT
          </span>
        </div>

        <div className="card-body">
          <div
            style={{
              backgroundColor: '#fffbeb',
              border: '1px solid #fef3c7',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: 'var(--space-6)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span style={{ fontSize: 'var(--font-size-xs)', color: '#92400e', fontWeight: 700, textTransform: 'uppercase' }}>
                  Official MoMo Merchant / Payment Number
                </span>
                <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: '#78350f', letterSpacing: 1 }}>
                  {settings.paymentNumber || '0788459900'}
                </div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: '#92400e', marginTop: 2 }}>
                  Account Name: <strong>{settings.paymentAccountName || 'APEX WEALTH ASSETS LTD'}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCopyPaymentNumber}
                style={{ fontWeight: 700, backgroundColor: '#ffffff', borderColor: '#d97706', color: '#92400e' }}
              >
                <Icon name={copiedNumber ? 'check' : 'copy'} size={16} />
                {copiedNumber ? 'Number Copied!' : 'Copy Payment Number'}
              </button>
            </div>
          </div>

          <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            <strong>Payment Instructions:</strong>
            <ol style={{ paddingLeft: 20, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Open your MTN Mobile Money (*182#) or Airtel Money dialer.</li>
              <li>Transfer exactly <strong>{formatRwf(selectedVip.investment)}</strong> to <strong>{settings.paymentNumber || '0788459900'}</strong>.</li>
              <li>Wait for the transaction confirmation SMS from the telecom network.</li>
              <li><strong>Copy the ENTIRE SMS message</strong> and paste it in the box below.</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Step 3: Paste Full Confirmation Message & Submit */}
      <div className="card">
        <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
          <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
            STEP 3: SUBMIT COMPLETE PAYMENT SMS PROOF
          </span>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label className="form-label form-label-required" htmlFor="deposit-sms">
                  Payment Confirmation (Full SMS Message)
                </label>
                <button
                  type="button"
                  onClick={handlePasteSampleSms}
                  style={{ background: 'none', border: 'none', color: 'var(--color-brand-primary)', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                >
                  ⚡ Auto-Paste Sample Rwandan MoMo SMS
                </button>
              </div>

              <textarea
                id="deposit-sms"
                className="form-textarea"
                rows="5"
                placeholder="Paste the complete SMS message here... (e.g. TxId: 10948920194. You have sent 100,000 RWF to APEX WEALTH ASSETS LTD on 15/08/2026...)"
                required
                value={paymentMessage}
                onChange={(e) => setPaymentMessage(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.5 }}
              />
              <span className="form-hint">
                Do not trim or shorten the SMS. The admin requires the complete message for audit verification.
              </span>
            </div>

            {/* Optional Screenshot Upload (Cloudinary) */}
            <div className="form-group">
              <label className="form-label" htmlFor="deposit-screenshot">
                Screenshot / Receipt Photo (Optional)
              </label>
              <input
                id="deposit-screenshot"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="form-input"
              />
              {screenshotPreview && (
                <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={screenshotPreview}
                    alt="Receipt Preview"
                    style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}
                  />
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)' }}>
                    ✓ Image attached for Cloudinary upload
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={isSubmitting}
              style={{ fontWeight: 800, marginTop: 12 }}
            >
              {isSubmitting ? (
                'Submitting Proof...'
              ) : (
                <>
                  <Icon name="upload" size={18} />
                  SUBMIT FOR VERIFICATION ({formatRwf(selectedVip.investment)})
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
