import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CURRENCY_MAP,
  formatDateDDMMYYYY,
  parseDDMMYYYYToISO,
  PAYMENT_METHODS,
  PaymentMethod,
  TransactionType,
} from '../types';
import { AppShell, Icon, PageHeader } from '../components/UI';

export const AddTransactionScreen: React.FC<{ defaultType: TransactionType }> = ({
  defaultType,
}) => {
  const {
    allCategories,
    editTxId,
    transactions,
    profile,
    saveTransaction,
    navigate,
    goBack,
    showToast,
  } = useApp();

  const editing = useMemo(
    () => (editTxId ? transactions.find((t) => t.id === editTxId) || null : null),
    [editTxId, transactions]
  );

  const txType: TransactionType = editing ? editing.type : defaultType;
  const isIncome = txType === 'income';

  const categoryOptions = useMemo(
    () => allCategories.filter((c) => c.type === txType).map((c) => c.name),
    [allCategories, txType]
  );

  const [amount, setAmount] = useState<string>(editing ? String(editing.amount) : isIncome ? '' : '');
  const [title, setTitle] = useState<string>(editing ? editing.title : '');
  const [category, setCategory] = useState<string>(
    editing ? editing.category : isIncome ? categoryOptions[0] || 'Salary' : categoryOptions[0] || 'Food & Dining'
  );
  const [dateInput, setDateInput] = useState<string>(
    editing ? formatDateDDMMYYYY(editing.date) : '27/12/2026'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    editing ? editing.paymentMethod : isIncome ? 'Bank Transfer' : 'UPI'
  );
  const [referenceId, setReferenceId] = useState<string>(editing?.referenceId || '');
  const [notes, setNotes] = useState<string>(editing?.notes || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      showToast('Please enter a valid positive amount.', 'error');
      return;
    }
    const isoDate = parseDDMMYYYYToISO(dateInput);
    if (!isoDate) {
      showToast('Use DD/MM/YYYY date format (e.g., 27/12/2026).', 'error');
      return;
    }
    if (!title.trim()) {
      showToast('Please add a title.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await saveTransaction({
        id: editing?.id,
        type: txType,
        title: title.trim(),
        amount: numAmount,
        category,
        date: isoDate,
        paymentMethod,
        referenceId: referenceId.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      navigate(editing ? 'transaction-details' : 'home', editing ? { txId: editing.id, editTxId: null } : { editTxId: null });
    } catch {
      showToast('Could not save transaction. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell showBottomNav={false}>
      <PageHeader
        title={editing ? `Edit ${isIncome ? 'Income' : 'Expense'}` : isIncome ? 'Add Income' : 'Add Expense'}
        onBack={goBack}
        rightSlot={
          !editing ? (
            <button
              type="button"
              onClick={() => navigate(isIncome ? 'add-expense' : 'add-income', { editTxId: null })}
              className={`px-3 py-1.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                isIncome
                  ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                  : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
              }`}
            >
              {isIncome ? '- Expense' : '+ Income'}
            </button>
          ) : null
        }
      />

      <form onSubmit={handleSubmit} className="max-w-xl mx-auto flex flex-col gap-5">
        {/* Amount Hero Card */}
        <section
          className={`p-5 rounded-2xl text-white shadow-md flex flex-col gap-1.5 ${
            isIncome
              ? 'bg-gradient-to-br from-deep-navy to-light-secondary'
              : 'bg-gradient-to-br from-deep-navy to-light-tertiary'
          }`}
        >
          <span className="font-label text-label-md text-white/80">
            {isIncome ? 'Income Amount' : 'Expense Amount'}
          </span>
          <div className="flex items-center gap-2">
            <span className={`font-display text-display-lg-mobile ${isIncome ? 'text-teal' : 'text-amber'}`}>
              {CURRENCY_MAP[profile.currency]}
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              inputMode="decimal"
              className="w-full bg-transparent border-0 p-0 font-display text-display-lg-mobile lg:text-display-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-0 tabular-nums"
            />
          </div>
        </section>

        {/* Form Fields */}
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-5 rounded-2xl shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">
              {isIncome ? 'Income source' : 'Expense title'}
            </span>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isIncome ? 'e.g., Salary, Client Retainer, Dividend' : 'e.g., Swiggy, Metro, D-Mart'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-teal focus:ring-2 focus:ring-teal/25 focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-teal focus:ring-2 focus:ring-teal/25 focus:outline-none"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Date (DD/MM/YYYY)</span>
              <div className="relative flex items-center">
                <Icon
                  name="calendar_today"
                  className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant text-[18px]"
                />
                <input
                  type="text"
                  required
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums focus:border-teal focus:ring-2 focus:ring-teal/25 focus:outline-none"
                />
              </div>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md">Payment method</span>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm;
                return (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    className={`px-3.5 py-2 rounded-full font-label text-label-sm transition-colors ${
                      active
                        ? isIncome
                          ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
                          : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:opacity-80'
                    }`}
                  >
                    {pm}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Reference ID (optional)</span>
            <input
              type="text"
              maxLength={64}
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="e.g., UPI/4361882910"
              className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm focus:border-teal focus:ring-2 focus:ring-teal/25 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md">Notes (optional)</span>
            <textarea
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isIncome ? 'Add NEFT/IMPS ref or remarks...' : 'Add receipt ref, UPI ID, or remarks...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-teal focus:ring-2 focus:ring-teal/25 focus:outline-none"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-label text-label-lg shadow-sm hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-60 ${
            isIncome
              ? 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
              : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
          }`}
        >
          <Icon name="check_circle" className="text-[18px]" />
          <span>
            {submitting
              ? 'Saving...'
              : editing
                ? 'Update Transaction'
                : isIncome
                  ? 'Save Income'
                  : 'Save Expense'}
          </span>
        </button>
      </form>
    </AppShell>
  );
};
