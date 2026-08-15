import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const TransactionsPage = ({ onNavigate }) => {
  const { transactions, currentUser, showToast } = useApp();
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const formatRwf = (num) => (num || 0).toLocaleString() + ' RWF';

  const userTxs = transactions.filter((t) => !t.userId || t.userId === currentUser?.id);

  const filteredTxs = userTxs.filter((tx) => {
    const matchesFilter =
      filterType === 'ALL' ||
      tx.category?.toLowerCase() === filterType.toLowerCase() ||
      tx.type?.toLowerCase().includes(filterType.toLowerCase());

    const matchesSearch =
      searchQuery === '' ||
      tx.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.date?.includes(searchQuery);

    return matchesFilter && matchesSearch;
  });

  const totalInflow = userTxs
    .filter((t) => t.amount > 0 && t.status === 'Completed')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalOutflow = userTxs
    .filter((t) => t.amount < 0 && (t.status === 'Completed' || t.status === 'Pending'))
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const handleExportCsv = () => {
    const headers = ['Transaction ID', 'Date', 'Type', 'Category', 'Amount (RWF)', 'Status', 'Description'];
    const rows = filteredTxs.map((t) => [
      t.id,
      t.date,
      t.type,
      t.category,
      t.amount,
      t.status,
      `"${t.description || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Apex_Financial_Statement_${currentUser?.phone || 'account'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Financial Statement exported successfully!', 'success');
  };

  const filterTabs = [
    { id: 'ALL', label: 'All Transactions' },
    { id: 'deposit', label: 'Deposits' },
    { id: 'earning', label: 'Daily Earnings' },
    { id: 'withdrawal', label: 'Withdrawals' },
    { id: 'referral', label: 'Referral' },
    { id: 'bonus', label: 'Bonuses' }
  ];

  return (
    <div className="container" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-16)' }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: 10, paddingLeft: 0 }}
          >
            ← Back to Dashboard
          </button>
          <h1 style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 800, color: 'var(--color-text-dark)', letterSpacing: -0.5 }}>
            Financial Statement & Ledger
          </h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
            Audited transaction ledger for account <strong>{currentUser?.phone}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExportCsv}
            style={{ fontWeight: 600 }}
          >
            <Icon name="download" size={16} />
            Export CSV Statement
          </button>
        </div>
      </div>

      {/* Financial Summary Strip */}
      <div className="grid grid-cols-3 gap-6" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card" style={{ padding: 'var(--space-5)' }}>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>
            TOTAL CREDITS / INFLOW
          </span>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: 2 }}>
            +{formatRwf(totalInflow)}
          </div>
        </div>

        <div className="card" style={{ padding: 'var(--space-5)' }}>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>
            TOTAL DEBITS / OUTFLOW
          </span>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-danger)', marginTop: 2 }}>
            −{formatRwf(totalOutflow)}
          </div>
        </div>

        <div className="card" style={{ padding: 'var(--space-5)' }}>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>
            NET WALLET BALANCE
          </span>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 800, color: 'var(--color-brand-primary)', marginTop: 2 }}>
            {formatRwf(currentUser?.walletBalance)}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: 'var(--space-6)', padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm ${filterType === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterType(tab.id)}
                style={{ fontWeight: 600, fontSize: '12px', padding: '6px 14px' }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: 240 }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search reference or date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 34, paddingRight: 12, paddingBottom: 7, paddingTop: 7, fontSize: '13px' }}
            />
            <div style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9ca3af' }}>
              <Icon name="search" size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Financial Statement Table */}
      <div className="card">
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
                    No transactions match your current filters.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr key={tx.id}>
                    <td style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)', whiteSpace: 'nowrap' }}>
                      {tx.date}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          tx.category === 'earning'
                            ? 'badge-success'
                            : tx.category === 'referral'
                            ? 'badge-warning'
                            : tx.category === 'withdrawal'
                            ? 'badge-danger'
                            : 'badge-primary'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td style={{ fontSize: 'var(--font-size-sm)' }}>
                      {tx.description}
                    </td>
                    <td>
                      <strong
                        style={{
                          color: tx.amount > 0 ? 'var(--color-success)' : 'var(--color-text-dark)',
                          fontSize: 'var(--font-size-sm)',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {tx.amount > 0 ? '+' : ''}{formatRwf(tx.amount)}
                      </strong>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          tx.status === 'Completed'
                            ? 'badge-success'
                            : tx.status === 'Pending'
                            ? 'badge-warning'
                            : 'badge-danger'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
