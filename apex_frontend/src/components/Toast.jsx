import React from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from './Icons';

export const ToastContainer = () => {
  const { toasts } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <div style={{ marginTop: 2 }}>
            {toast.type === 'success' && <Icon name="checkCircle" size={18} color="#10b981" />}
            {toast.type === 'error' && <Icon name="alertCircle" size={18} color="#ef4444" />}
            {toast.type === 'info' && <Icon name="sparkles" size={18} color="#034ea2" />}
          </div>
          <div style={{ flex: 1, fontSize: 'var(--font-size-sm)', lineHeight: '1.4', color: 'var(--color-text-dark)' }}>
            {toast.message}
          </div>
        </div>
      ))}
    </div>
  );
};
