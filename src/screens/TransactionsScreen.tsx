import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateDDMMYYYY, formatMonthLabel, getMonthKey } from '../types';
import { AppShell, CategoryAvatar, Icon } from '../components/UI';

export const TransactionsScreen: React.FC = () => {
  const {
    transactions,
    allCategories,
    selectedMonth,
    navigate,
    deleteTransaction,
    fmt,
    getCategoryMeta,
  } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'month' | 'week' | 'today'>('all');
  const [catFilter, setCatFilter] = useState('all');

  const uniqueCategories = useMemo(
    () => Array.from(new Set(allCategories.map((c) => c.name))),
    [allCategories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (catFilter !== 'all' && t.category !== catFilter) return false;
      if (dateFilter === 'month' && getMonthKey(t.date) !== selectedMonth) return false;
      if (dateFilter === 'today' && t.date !== '2026-12-27') return false;
      if (dateFilter === 'week' && t.date < '2026-12-20') return false;
      if (q) {
        const hay = `${t.title} ${t.category} ${t.paymentMethod} ${t.notes || ''} ${t.referenceId || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catFilter, dateFilter, search, selectedMonth, transactions, typeFilter]);

  const totals = useMemo(() => {
    const inc = filtered.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const exp = filtered.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    return { inc, exp };
  }, [filtered]);

  return (
    <AppShell activeNav="transactions">
      <header className="pb-4 flex items-center justify-between gap-3">
        <h1 className="font-headline font-bold tracking-tight text-headline-md text-light-on-surface dark:text-white">
          Transactions
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('calendar')}
            aria-label="Calendar view"
            className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center text-light-on-surface dark:text-dark-primary ring-1 ring-light-outline-variant/60 dark:ring-white/10"
          >
            <Icon name="calendar_month" className="text-[20px]" />
          </button>
        </div>
      </header>

      <main className="flex flex-col gap-4">
        {/* Search */}
        <div className="relative flex items-center">
          <Icon
            name="search"
            className="absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchant, category, or UPI..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-body text-body-md focus:border-teal focus:ring-2 focus:ring-teal/25 focus:outline-none"
          />
        </div>

        {/* Type Filter Tabs */}
        <div
          role="tablist"
          aria-label="Transaction type"
          className="grid grid-cols-3 p-1 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container"
        >
          {(['all', 'expense', 'income'] as const).map((tab) => {
            const active = typeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTypeFilter(tab)}
                className={`py-2 px-3 rounded-lg font-label text-label-md transition-colors ${
                  active
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:opacity-80'
                }`}
              >
                {tab === 'all' ? 'All' : tab === 'expense' ? 'Expenses' : 'Income'}
              </button>
            );
          })}
        </div>

        {/* Date & Category Filters */}
        <div className="grid grid-cols-2 gap-3">
          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
            className="px-3 py-2.5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-label text-label-sm focus:border-teal focus:outline-none"
          >
            <option value="all">All Dates</option>
            <option value="month">{formatMonthLabel(selectedMonth)}</option>
            <option value="week">Last 7 Days</option>
            <option value="today">Today (27/12/2026)</option>
          </select>

          <select
            aria-label="Filter by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-label text-label-sm focus:border-teal focus:outline-none"
          >
            <option value="all">All Categories</option>
            {uniqueCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Filtered Totals Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-light-surface-container-lowest/70 dark:bg-dark-surface-container/50 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 font-body text-body-sm">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </span>
          <div className="flex items-center gap-4 tabular-nums font-label text-label-sm">
            <span className="text-light-secondary dark:text-teal">+{fmt(totals.inc)}</span>
            <span className="text-light-error dark:text-dark-error">-{fmt(totals.exp)}</span>
          </div>
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="p-8 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-center flex flex-col items-center gap-2">
            <span className="w-12 h-12 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Icon name="receipt_long" className="text-[24px]" />
            </span>
            <h2 className="font-title text-title-md">No matching transactions</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Try clearing your search or switching category filters.
            </p>
            {(search || typeFilter !== 'all' || catFilter !== 'all' || dateFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('all');
                  setCatFilter('all');
                  setDateFilter('all');
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <ul className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 overflow-hidden">
            {filtered.map((tx) => {
              const meta = getCategoryMeta(tx.category);
              return (
                <li
                  key={tx.id}
                  className="px-4 py-3 flex items-center justify-between gap-2 hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => navigate('transaction-details', { txId: tx.id })}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  >
                    <CategoryAvatar icon={meta.icon} tone={tx.type === 'income' ? 'success' : meta.tone} />
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-lg truncate">{tx.title}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {tx.category} · {formatDateDDMMYYYY(tx.date)}
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`font-label text-label-md tabular-nums mr-1 whitespace-nowrap ${
                        tx.type === 'income'
                          ? 'text-light-secondary dark:text-teal'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    >
                      {tx.type === 'income' ? `+${fmt(tx.amount)}` : `-${fmt(tx.amount)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(tx.type === 'income' ? 'add-income' : 'add-expense', {
                          editTxId: tx.id,
                        })
                      }
                      aria-label={`Edit ${tx.title}`}
                      className="p-2 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    >
                      <Icon name="edit" className="text-[16px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTransaction(tx.id)}
                      aria-label={`Delete ${tx.title}`}
                      className="p-2 rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40"
                    >
                      <Icon name="delete" className="text-[16px]" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </AppShell>
  );
};
