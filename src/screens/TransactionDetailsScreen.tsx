import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateDDMMYYYY } from '../types';
import { AppShell, CategoryAvatar, Icon, PageHeader } from '../components/UI';

export const TransactionDetailsScreen: React.FC = () => {
  const {
    selectedTxId,
    transactions,
    deleteTransaction,
    navigate,
    goBack,
    fmt,
    getCategoryMeta,
  } = useApp();

  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const tx = transactions.find((t) => t.id === selectedTxId) || transactions[0] || null;

  if (!tx) {
    return (
      <AppShell showBottomNav={false}>
        <PageHeader title="Transaction Details" onBack={goBack} />
        <div className="p-8 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Transaction not found.
          </p>
        </div>
      </AppShell>
    );
  }

  const meta = getCategoryMeta(tx.category);
  const isIncome = tx.type === 'income';

  const handleDelete = async () => {
    await deleteTransaction(tx.id);
    navigate('transactions');
  };

  return (
    <AppShell showBottomNav={false}>
      <PageHeader title="Transaction Details" onBack={goBack} />

      <div className="max-w-lg mx-auto flex flex-col gap-5">
        {/* Hero Summary */}
        <section className="p-6 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col items-center text-center gap-3">
          <CategoryAvatar icon={meta.icon} tone={isIncome ? 'success' : meta.tone} size="lg" />
          <span
            className={`font-label text-label-sm ${
              isIncome
                ? 'text-light-secondary dark:text-teal'
                : 'text-light-error dark:text-dark-error'
            }`}
          >
            {isIncome ? 'Income' : 'Expense'}
          </span>
          <p className="font-display text-display-lg-mobile lg:text-display-lg tabular-nums">
            {isIncome ? `+${fmt(tx.amount, true)}` : `-${fmt(tx.amount, true)}`}
          </p>
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-white">
            {tx.title}
          </h2>
        </section>

        {/* Details Card */}
        <section className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40">
          <div className="py-3 flex items-center justify-between gap-4">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Category
            </span>
            <span className="font-label text-label-lg">{tx.category}</span>
          </div>
          <div className="py-3 flex items-center justify-between gap-4">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Date
            </span>
            <span className="font-label text-label-lg tabular-nums">
              {formatDateDDMMYYYY(tx.date)}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between gap-4">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Payment Method
            </span>
            <span className="font-label text-label-lg">{tx.paymentMethod}</span>
          </div>
          {tx.referenceId && (
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Reference ID
              </span>
              <span className="font-mono text-mono-sm">{tx.referenceId}</span>
            </div>
          )}
          <div className="pt-3 flex flex-col gap-1">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Notes
            </span>
            <p className="font-body text-body-md">
              {tx.notes || 'No additional notes recorded.'}
            </p>
          </div>
        </section>

        {/* Actions */}
        {!confirmingDelete ? (
          <footer className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(isIncome ? 'add-income' : 'add-expense', { editTxId: tx.id })
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity"
            >
              <Icon name="edit" className="text-[18px]" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-lg hover:opacity-90 transition-opacity"
            >
              <Icon name="delete" className="text-[18px]" />
              <span>Delete</span>
            </button>
          </footer>
        ) : (
          <div className="p-4 rounded-2xl bg-light-error-container/70 dark:bg-dark-error-container/60 border border-light-error/30 flex flex-col gap-3">
            <p className="font-label text-label-md text-light-on-error-container dark:text-dark-on-error-container">
              Delete "{tx.title}" permanently from your ledger?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="py-2.5 px-4 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="py-2.5 px-4 rounded-xl bg-light-error dark:bg-dark-error text-white dark:text-dark-on-error font-label text-label-md"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
