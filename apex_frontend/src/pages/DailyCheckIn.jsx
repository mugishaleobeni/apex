import React from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const DailyCheckIn = ({ onNavigate }) => {
  const { currentUser, settings, claimDailyCheckIn } = useApp();

  const reward = settings.dailyCheckInBonus || 100;
  const streak = currentUser?.checkInStreak || 0;
  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const days = [
    { day: 1, bonus: 100, active: streak >= 1 },
    { day: 2, bonus: 100, active: streak >= 2 },
    { day: 3, bonus: 150, active: streak >= 3 },
    { day: 4, bonus: 150, active: streak >= 4 },
    { day: 5, bonus: 200, active: streak >= 5 },
    { day: 6, bonus: 250, active: streak >= 6 },
    { day: 7, bonus: 500, active: streak >= 7, special: true }
  ];

  return (
    <div className="container-narrow" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 12, paddingLeft: 0 }}
      >
        ← Back to Dashboard
      </button>

      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #034ea2 0%, #1e6ac0 100%)',
          color: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-8)',
          marginBottom: 'var(--space-8)',
          textAlign: 'center'
        }}
      >
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto'
          }}
        >
          <Icon name="gift" size={32} color="#ffffff" />
        </div>
        <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', marginBottom: 6 }}>
          DAILY ACTIVITY REWARD
        </span>
        <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: '#ffffff' }}>
          Daily Attendance Check-In
        </h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: '#e0f2fe', marginTop: 4 }}>
          Check in every 24 hours to earn continuous cash rewards directly to your balance.
        </p>

        <div style={{ marginTop: 20 }}>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={claimDailyCheckIn}
            disabled={currentUser?.hasCheckedInToday}
            style={{
              fontWeight: 800,
              backgroundColor: currentUser?.hasCheckedInToday ? '#94a3b8' : '#ffffff',
              color: 'var(--color-brand-primary)',
              padding: '16px 36px',
              fontSize: 'var(--font-size-md)'
            }}
          >
            {currentUser?.hasCheckedInToday ? (
              <>
                <Icon name="checkCircle" size={20} color="#059669" />
                Checked-In Today (Streak: {streak} Days)
              </>
            ) : (
              <>
                <Icon name="sparkles" size={20} color="var(--color-brand-primary)" />
                CLAIM TODAY'S REWARD (+{formatRwf(reward)})
              </>
            )}
          </button>
        </div>
      </div>

      {/* 7-Day Streak Timeline */}
      <div className="card">
        <div className="card-header" style={{ backgroundColor: 'var(--color-surface-muted)' }}>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, color: 'var(--color-text-dark)' }}>
            Continuous 7-Day Streak Reward Schedule
          </h3>
        </div>

        <div className="card-body">
          <div className="grid grid-cols-4 gap-4" style={{ marginBottom: 16 }}>
            {days.slice(0, 4).map((d) => (
              <div
                key={d.day}
                style={{
                  backgroundColor: d.active ? '#f0fdf4' : '#f8fafc',
                  border: d.active ? '2px solid #86efac' : '1px solid #e2e8f0',
                  borderRadius: 'var(--radius-md)',
                  padding: 14,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                  Day {d.day}
                </div>
                <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: d.active ? 'var(--color-success)' : 'var(--color-text-dark)', marginTop: 4 }}>
                  +{formatRwf(d.bonus)}
                </div>
                {d.active && (
                  <span className="badge badge-success" style={{ fontSize: '9px', marginTop: 4 }}>
                    Claimed
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {days.slice(4).map((d) => (
              <div
                key={d.day}
                style={{
                  backgroundColor: d.special ? '#eff6ff' : d.active ? '#f0fdf4' : '#f8fafc',
                  border: d.special ? '2px solid var(--color-brand-primary)' : d.active ? '2px solid #86efac' : '1px solid #e2e8f0',
                  borderRadius: 'var(--radius-md)',
                  padding: 14,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '11px', color: d.special ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)', fontWeight: 700 }}>
                  Day {d.day} {d.special ? '🌟 Special' : ''}
                </div>
                <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: d.special ? 'var(--color-brand-primary)' : d.active ? 'var(--color-success)' : 'var(--color-text-dark)', marginTop: 4 }}>
                  +{formatRwf(d.bonus)}
                </div>
                {d.active && (
                  <span className="badge badge-success" style={{ fontSize: '9px', marginTop: 4 }}>
                    Claimed
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
