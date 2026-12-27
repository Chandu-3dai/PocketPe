import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatMonthLabel, getMonthKey } from '../types';
import { AppShell, CategoryAvatar, Icon, PageHeader } from '../components/UI';

export const BudgetManagementScreen: React.FC = () => {
  const {
    profile,
    transactions,
    budgets,
    allCategories,
    selectedMonth,
    updateProfile,
    upsertBudget,
    deleteBudget,
    goBack,
    fmt,
    getCategoryMeta,
    showToast,
  } = useApp();

  const [editingOverall, setEditingOverall] = useState(false);
  const [overallInput, setOverallInput] = useState(String(profile.monthlyBudget));
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCat, setNewCat] = useState('Food & Dining');
  const [newLimit, setNewLimit] = useState('8000');

  const expenseCategories = useMemo(
    () => allCategories.filter((c) => c.type === 'expense').map((c) => c.name),
    [allCategories]
  );

  const monthStats = useMemo(() => {
    const inMonth = transactions.filter(
      (t) => t.type === 'expense' && getMonthKey(t.date) === selectedMonth
    );
    const totalSpent = inMonth.reduce((acc, t) => acc + t.amount, 0);
    const byCat = new Map<string, number>();
    inMonth.forEach((t) => byCat.set(t.category, (byCat.get(t.category) || 0) + t.amount));
    const activeBudgets = budgets
      .filter((b) => b.month === selectedMonth)
      .map((b) => {
        const spent = byCat.get(b.category) || 0;
        const pct = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
        return { ...b, spent, pct, remaining: b.limitAmount - spent };
      })
      .sort((a, b) => b.pct - a.pct);
    return { totalSpent, activeBudgets };
  }, [budgets, selectedMonth, transactions]);

  const totalBudget = Math.max(1, profile.monthlyBudget || 60000);
  const overallPct = Math.round((monthStats.totalSpent / totalBudget) * 100);
  const overallLeft = totalBudget - monthStats.totalSpent;

  const saveOverall = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(overallInput);
    if (!Number.isFinite(num) || num <= 0) {
      showToast('Enter a valid monthly budget amount.', 'error');
      return;
    }
    await updateProfile({ monthlyBudget: num });
    setEditingOverall(false);
    showToast('Monthly budget limit updated.');
  };

  const saveCategoryBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(newLimit);
    if (!Number.isFinite(num) || num <= 0) {
      showToast('Enter a valid category limit.', 'error');
      return;
    }
    await upsertBudget(newCat, num, selectedMonth);
    setShowAddCat(false);
  };

  return (
    <AppShell showBottomNav={false}>
      <PageHeader
        title="Budgets"
        onBack={goBack}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setOverallInput(String(profile.monthlyBudget));
              setEditingOverall((v) => !v);
            }}
            className="px-3.5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap"
          >
            {editingOverall ? 'Close' : 'Edit Limit'}
          </button>
        }
      />

      <main className="max-w-2xl mx-auto flex flex-col gap-5">
        {editingOverall && (
          <form
            onSubmit={saveOverall}
            className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
          >
            <label className="flex flex-col gap-1.5 flex-1">
              <span className="font-label text-label-sm">Monthly Overall Budget</span>
              <input
                type="number"
                min="1"
                required
                value={overallInput}
                onChange={(e) => setOverallInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums"
              />
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal text-deep-navy font-label text-label-md whitespace-nowrap"
            >
              Save Limit
            </button>
          </form>
        )}

        {/* Overall Budget Card */}
        <section className="p-5 lg:p-6 rounded-2xl bg-gradient-to-br from-deep-navy to-light-primary text-white shadow-md flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-white/80">
              {formatMonthLabel(selectedMonth)} Budget
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-label text-[11px] ${
                overallPct > 100
                  ? 'bg-light-error text-white'
                  : overallPct >= 85
                    ? 'bg-amber text-deep-navy'
                    : 'bg-teal text-deep-navy'
              }`}
            >
              {overallPct > 100 ? 'Exceeded' : overallPct >= 85 ? 'Near Limit' : 'On Track'}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-display-lg-mobile tabular-nums">
              {overallLeft >= 0 ? `${fmt(overallLeft)} left` : `${fmt(Math.abs(overallLeft))} over`}
            </span>
            <span className="font-body text-body-sm text-white/80 tabular-nums">
              of {fmt(totalBudget)}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                overallPct > 100 ? 'bg-dark-error' : overallPct >= 85 ? 'bg-amber' : 'bg-teal'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, overallPct))}%` }}
            />
          </div>
          <span className="font-body text-body-sm text-white/80 tabular-nums">
            {fmt(monthStats.totalSpent)} spent ({overallPct}%)
          </span>
        </section>

        {/* Category Budgets Header */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md">Category Budgets</h2>
            <button
              type="button"
              onClick={() => setShowAddCat((v) => !v)}
              className="font-label text-label-md text-light-secondary dark:text-teal hover:underline"
            >
              {showAddCat ? 'Cancel' : '+ Set Category Limit'}
            </button>
          </div>

          {showAddCat && (
            <form
              onSubmit={saveCategoryBudget}
              className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md"
                >
                  {expenseCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  required
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  placeholder="Monthly limit"
                  className="px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-md"
              >
                Save Category Budget
              </button>
            </form>
          )}

          {monthStats.activeBudgets.length === 0 ? (
            <div className="p-6 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No category budgets configured for {formatMonthLabel(selectedMonth)}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {monthStats.activeBudgets.map((b) => {
                const meta = getCategoryMeta(b.category);
                const isOver = b.pct > 100;
                const isWarn = !isOver && b.pct >= 80;
                return (
                  <article
                    key={b.id}
                    className={`p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border flex flex-col gap-3 ${
                      isOver
                        ? 'border-light-error/45 dark:border-dark-error/45'
                        : 'border-light-outline-variant/50 dark:border-dark-outline-variant/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryAvatar
                          icon={meta.icon}
                          tone={isOver ? 'error' : isWarn ? 'amber' : 'teal'}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <h3 className="font-label text-label-lg truncate">{b.category}</h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {fmt(b.spent)} / {fmt(b.limitAmount)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 font-label text-label-sm tabular-nums ${
                            isOver
                              ? 'text-light-error dark:text-dark-error'
                              : isWarn
                                ? 'text-warning dark:text-amber'
                                : 'text-light-secondary dark:text-teal'
                          }`}
                        >
                          {(isOver || isWarn) && (
                            <Icon name={isOver ? 'error' : 'warning'} className="text-[14px]" />
                          )}
                          {b.pct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteBudget(b.id)}
                          aria-label={`Remove ${b.category} budget`}
                          className="p-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error"
                        >
                          <Icon name="close" className="text-[16px]" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isOver
                            ? 'bg-light-error dark:bg-dark-error'
                            : isWarn
                              ? 'bg-amber'
                              : 'bg-teal'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, b.pct))}%` }}
                      />
                    </div>

                    <span
                      className={`font-body text-body-sm tabular-nums ${
                        isOver
                          ? 'text-light-error dark:text-dark-error'
                          : isWarn
                            ? 'text-warning dark:text-amber'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {isOver
                        ? `Exceeded by ${fmt(Math.abs(b.remaining))}`
                        : isWarn
                          ? `${fmt(b.remaining)} remaining · Nearing limit`
                          : `${fmt(b.remaining)} remaining`}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
};
