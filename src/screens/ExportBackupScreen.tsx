import React, { useMemo, useRef, useState } from 'react';
import { AppShell, Icon, PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { formatDateDDMMYYYY, formatMonthLabel, getMonthKey } from '../types';

export const ExportBackupScreen: React.FC = () => {
  const {
    transactions,
    budgets,
    goals,
    profile,
    mode,
    selectedMonth,
    fmt,
    exportCsv,
    exportJsonBackup,
    restoreJsonBackup,
    recordCloudBackup,
    goBack,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const monthStats = useMemo(() => {
    const monthTx = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const income = monthTx.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expenses = monthTx.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return {
      monthTx,
      income,
      expenses,
      net: income - expenses,
    };
  }, [selectedMonth, transactions]);

  const handlePrintPdf = () => {
    showToast(`Preparing PDF statement for ${formatMonthLabel(selectedMonth)}...`, 'info');
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleBackupNow = async () => {
    setBackingUp(true);
    try {
      await recordCloudBackup();
    } finally {
      setBackingUp(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoring(true);
    try {
      const text = await file.text();
      await restoreJsonBackup(text);
    } catch {
      showToast('Could not read the selected file.', 'error');
    } finally {
      setRestoring(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <AppShell activeNav="export">
      <div className="no-print">
        <PageHeader title="Export & Backup" onBack={goBack} />
      </div>

      <main className="no-print flex flex-col gap-6">
        {/* Export Reports */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Export Statements
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <article className="p-4 lg:p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container inline-flex items-center justify-center shrink-0">
                  <Icon name="picture_as_pdf" className="text-[22px]" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-label text-label-lg text-light-on-surface dark:text-white">
                    Export PDF Report
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Formatted summary for {formatMonthLabel(selectedMonth)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="min-h-[40px] px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-opacity shrink-0"
              >
                Export PDF
              </button>
            </article>

            <article className="p-4 lg:p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container inline-flex items-center justify-center shrink-0">
                  <Icon name="table_chart" className="text-[22px]" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-label text-label-lg text-light-on-surface dark:text-white">
                    Export CSV Spreadsheet
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Raw ledger ({transactions.length} transactions)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={exportCsv}
                className="min-h-[40px] px-4 py-2 rounded-md bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-sm hover:opacity-90 transition-opacity shrink-0"
              >
                Export CSV
              </button>
            </article>

            <article className="p-4 lg:p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex items-center justify-between gap-4 lg:col-span-2">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container inline-flex items-center justify-center shrink-0">
                  <Icon name="data_object" className="text-[22px]" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-label text-label-lg text-light-on-surface dark:text-white">
                    Download JSON Backup
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Portable snapshot including transactions, categories, budgets, and goals
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={exportJsonBackup}
                className="min-h-[40px] px-4 py-2 rounded-md bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary font-label text-label-sm hover:opacity-90 transition-opacity shrink-0"
              >
                Download JSON
              </button>
            </article>
          </div>
        </section>

        {/* Cloud Backup & Restore */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Cloud Backup &amp; Restore
          </h2>
          <div className="p-4 lg:p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container inline-flex items-center justify-center shrink-0">
                  <Icon name={mode === 'cloud' ? 'cloud_done' : 'save'} className="text-[22px]" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-label text-label-lg text-light-on-surface dark:text-white">
                    {mode === 'cloud' ? 'Firebase Cloud Sync' : 'Local Preview Storage'}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Last backup: {profile.lastBackupLabel || 'Not backed up yet'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3 rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container/60 text-center">
              <div>
                <p className="font-headline text-headline-sm tabular-nums text-light-on-surface dark:text-white">
                  {transactions.length}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Transactions
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-sm tabular-nums text-light-on-surface dark:text-white">
                  {budgets.length}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Budgets
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-sm tabular-nums text-light-on-surface dark:text-white">
                  {goals.length}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Goals
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleBackupNow}
                disabled={backingUp}
                className="min-h-[44px] px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {backingUp ? 'Saving...' : 'Backup Now'}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={restoring}
                className="min-h-[44px] px-4 py-2.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:opacity-85 transition-opacity disabled:opacity-60"
              >
                {restoring ? 'Restoring...' : 'Restore from JSON'}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Printable Statement Summary (visible only when printing / exporting PDF) */}
      <section className="hidden print:block p-6 text-black bg-white">
        <div className="flex items-start justify-between border-b border-gray-300 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">PocketPe Financial Statement</h1>
            <p className="text-sm text-gray-600">
              {profile.displayName} · {formatMonthLabel(selectedMonth)}
            </p>
          </div>
          <p className="text-xs text-gray-500">Generated on {new Date().toLocaleDateString('en-GB')}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-3 border border-gray-300 rounded">
            <p className="text-xs text-gray-600">Total Income</p>
            <p className="text-lg font-bold tabular-nums">{fmt(monthStats.income)}</p>
          </div>
          <div className="p-3 border border-gray-300 rounded">
            <p className="text-xs text-gray-600">Total Expenses</p>
            <p className="text-lg font-bold tabular-nums">{fmt(monthStats.expenses)}</p>
          </div>
          <div className="p-3 border border-gray-300 rounded">
            <p className="text-xs text-gray-600">Net Savings</p>
            <p className="text-lg font-bold tabular-nums">{fmt(monthStats.net)}</p>
          </div>
        </div>

        <h2 className="text-base font-bold mb-2">Transactions ({monthStats.monthTx.length})</h2>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-400">
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 pr-3">Title</th>
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">Method</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {monthStats.monthTx.map((tx) => (
              <tr key={tx.id} className="border-b border-gray-200">
                <td className="py-1.5 pr-3 tabular-nums">{formatDateDDMMYYYY(tx.date)}</td>
                <td className="py-1.5 pr-3">{tx.title}</td>
                <td className="py-1.5 pr-3">{tx.category}</td>
                <td className="py-1.5 pr-3">{tx.paymentMethod}</td>
                <td className="py-1.5 text-right tabular-nums">
                  {tx.type === 'expense' ? '-' : '+'}
                  {fmt(tx.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
};
