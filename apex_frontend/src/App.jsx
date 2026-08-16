import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/Toast';
import { ConfettiEffect } from './components/Confetti';

// Pages
import { LandingPage } from './pages/LandingPage';
import { VipPlansPage } from './pages/VipPlansPage';
import { UserDashboard } from './pages/UserDashboard';
import { DepositPage } from './pages/DepositPage';
import { WithdrawalPage } from './pages/WithdrawalPage';
import { ReferralPage } from './pages/ReferralPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { DailyCheckIn } from './pages/DailyCheckIn';
import { AdminPortal } from './pages/AdminPortal';

function MainContent() {
  const [currentTab, setCurrentTab] = useState('landing');
  const { currentUser, confettiActive, triggerConfetti } = useApp();

  const handleNavigate = (tabId) => {
    setCurrentTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Toast and Celebration Confetti */}
      <ToastContainer />
      <ConfettiEffect active={confettiActive} />

      {/* Main Top Navigation */}
      <Navbar currentTab={currentTab} onNavigate={handleNavigate} />

      {/* Page Routing */}
      <main style={{ flex: 1 }}>
        {currentTab === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        {currentTab === 'vip-plans' && <VipPlansPage onNavigate={handleNavigate} />}
        {currentTab === 'dashboard' && <UserDashboard onNavigate={handleNavigate} />}
        {currentTab === 'deposit' && <DepositPage onNavigate={handleNavigate} />}
        {currentTab === 'withdraw' && <WithdrawalPage onNavigate={handleNavigate} />}
        {currentTab === 'referrals' && <ReferralPage onNavigate={handleNavigate} />}
        {currentTab === 'transactions' && <TransactionsPage onNavigate={handleNavigate} />}
        {currentTab === 'checkin' && <DailyCheckIn onNavigate={handleNavigate} />}
        {currentTab === 'admin' && <AdminPortal onNavigate={handleNavigate} />}

        {/* Fallback alias pages that map to sections */}
        {['how-it-works', 'about', 'help', 'fleet', 'calculator'].includes(currentTab) && (
          <LandingPage onNavigate={handleNavigate} />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal />

      {/* Institutional Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Apex UI Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, textAlign: 'center', fontFamily: 'sans-serif' }}>
          <h2>Something went wrong loading this view</h2>
          <p style={{ color: '#666', marginBottom: 20 }}>{this.state.error?.message}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              backgroundColor: '#0284c7',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
