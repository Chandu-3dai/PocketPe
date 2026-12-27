import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  CURRENCY_MAP,
  formatDateDDMMYYYY,
  formatMonthLabel,
  getMonthKey,
  GREETINGS,
} from '../types';
import { AppShell, CategoryAvatar, Icon, SmartImage } from '../components/UI';

export const HomeDashboardScreen: React.FC = () => {
  const {
    profile,
    transactions,
    budgets,
    selectedMonth,
    shiftMonth,
    summaryRevealed,
    setSummaryRevealed,
    toggleSummary,
    theme,
    toggleTheme,
    unreadCount,
    navigate,
    fmt,
    getCategoryMeta,
    loadSampleData,
    loadingData,
  } = useApp();

  const greetingText = GREETINGS[profile.language]?.greeting || 'Namaste,';

  const monthStats = useMemo(() => {
    const inMonth = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const income = inMonth
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = inMonth
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expense;
    const savedPct = income > 0 ? Math.round((balance / income) * 1000) / 10 : 0;

    // Latest date in selected month or 2026-12-27 as "today" for realistic dashboard summary
    const todayDate = selectedMonth === '2026-12' ? '2026-12-27' : `${selectedMonth}-01`;
    const todaySpend = inMonth
      .filter((t) => t.type === 'expense' && t.date === todayDate)
      .reduce((acc, t) => acc + t.amount, 0);

    // Weekly buckets (Wk 1: 1-7, Wk 2: 8-14, Wk 3: 15-21, Wk 4: 22-31)
    const weeks = [0, 1, 2, 3].map((idx) => ({
      label: `Wk ${idx + 1}`,
      income: 0,
      expense: 0,
    }));
    inMonth.forEach((t) => {
      const day = Number(t.date.slice(8, 10)) || 1;
      const bucket = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      if (t.type === 'income') weeks[bucket].income += t.amount;
      else weeks[bucket].expense += t.amount;
    });

    // Highest category budget utilization warning
    const catSpend = new Map<string, number>();
    inMonth
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        catSpend.set(t.category, (catSpend.get(t.category) || 0) + t.amount);
      });

    let topWarning: { category: string; pct: number } | null = null;
    for (const b of budgets) {
      if (b.month !== selectedMonth) continue;
      const spent = catSpend.get(b.category) || 0;
      const pct = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
      if (pct >= 75 && (!topWarning || pct > topWarning.pct)) {
        topWarning = { category: b.category, pct };
      }
    }

    const recent = [...inMonth].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

    return {
      income,
      expense,
      balance,
      savedPct,
      todaySpend,
      weeks,
      topWarning,
      recent,
      totalCount: inMonth.length,
    };
  }, [budgets, selectedMonth, transactions]);

  const budgetLimit = Math.max(1, profile.monthlyBudget || 60000);
  const budgetPct = Math.round((monthStats.expense / budgetLimit) * 100);
  const budgetRemaining = budgetLimit - monthStats.expense;

  const maxWeekVal = Math.max(
    1,
    ...monthStats.weeks.flatMap((w) => [w.income, w.expense])
  );

  return (
    <AppShell activeNav="home">
      {/* Top Header */}
      <header className="pb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('profile')}
          className="flex items-center gap-3 text-left min-w-0"
        >
          <SmartImage
            src={profile.photoUrl || ''}
            alt={profile.displayName}
            className="w-10 h-10 rounded-full object-cover border-2 border-teal shadow-sm shrink-0"
            fallbackIcon="person"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {greetingText}
            </span>
            <span className="font-headline font-bold tracking-tight text-title-md text-transparent bg-gradient-to-r from-deep-navy via-light-primary to-teal dark:from-white dark:via-dark-primary dark:to-teal bg-clip-text truncate">
              {profile.displayName}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="lg:hidden w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm inline-flex items-center justify-center text-light-primary dark:text-dark-primary ring-1 ring-light-outline-variant/60 dark:ring-white/10"
          >
            <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} className="text-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => navigate('notifications')}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm inline-flex items-center justify-center text-light-secondary dark:text-teal ring-1 ring-light-outline-variant/60 dark:ring-white/10"
          >
            <Icon name="notifications" className="text-[20px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber text-deep-navy font-label text-[10px] inline-flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="flex flex-col gap-5">
        {/* Month Selector + Calendar shortcut */}
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-2 py-1 rounded-full border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <Icon name="chevron_left" className="text-[18px]" />
            </button>
            <span className="font-label text-label-md px-2 whitespace-nowrap">
              {formatMonthLabel(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              <Icon name="chevron_right" className="text-[18px]" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('calendar')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Icon name="calendar_month" className="text-[16px]" />
            <span>Calendar</span>
          </button>
        </div>

        {/* First-time Cloud Empty Banner */}
        {!loadingData && transactions.length === 0 && (
          <section className="rounded-2xl p-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-title-md">Your cloud ledger is empty</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Add your first expense or load sample Indian finance records to explore charts and budgets right away.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate('add-expense', { editTxId: null })}
                className="px-4 py-2 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap"
              >
                Add Expense
              </button>
              <button
                type="button"
                onClick={loadSampleData}
                className="px-4 py-2 rounded-xl bg-teal text-deep-navy font-label text-label-sm whitespace-nowrap"
              >
                Load Sample Data
              </button>
            </div>
          </section>
        )}

        {/* Top Row: Balance Summary + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Privacy-First Financial Summary Card */}
          <section className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-deep-navy via-light-primary to-light-tertiary text-white p-5 lg:p-6 shadow-md flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-label text-label-md text-white/80">Monthly Balance</span>
                <span className="px-2 py-0.5 rounded-full bg-teal text-deep-navy font-label text-[11px] tabular-nums">
                  {profile.currency} {CURRENCY_MAP[profile.currency]}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleSummary}
                aria-label="Reveal or hide financial totals"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 inline-flex items-center justify-center text-white transition-colors"
              >
                <Icon name={summaryRevealed ? 'visibility' : 'visibility_off'} className="text-[20px]" />
              </button>
            </div>

            {!summaryRevealed ? (
              <div className="flex flex-col gap-4 py-1">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col items-start gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSummaryRevealed(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white active:scale-[0.98] transition-all"
                    >
                      <Icon name="account_balance_wallet" className="text-[16px]" />
                      <span className="font-label text-label-md">View Balance</span>
                    </button>
                    <span className="font-body text-body-sm text-white/75">
                      Totals hidden for privacy
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSummaryRevealed(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal text-deep-navy shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
                  >
                    <Icon name="visibility" className="text-[16px]" />
                    <span className="font-label text-label-md">View Summary</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15">
                  {(['Today', 'Income', 'Expense'] as const).map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setSummaryRevealed(true)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-label-sm font-label transition-colors"
                    >
                      <Icon name="visibility" className="text-[14px]" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 py-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-display text-display-lg-mobile lg:text-display-lg text-white tabular-nums">
                    {fmt(monthStats.balance)}
                  </span>
                  <span className="font-label text-label-sm text-teal tabular-nums">
                    {monthStats.savedPct >= 0 ? `+${monthStats.savedPct}% saved` : `${monthStats.savedPct}% deficit`}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15">
                  <div className="flex flex-col">
                    <span className="font-body text-body-sm text-white/75">Today Spend</span>
                    <span className="font-label text-label-lg text-amber tabular-nums">
                      {fmt(monthStats.todaySpend)}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-body text-body-sm text-white/75">Income</span>
                    <span className="font-label text-label-lg text-teal tabular-nums">
                      {fmt(monthStats.income)}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-body text-body-sm text-white/75">Expense</span>
                    <span className="font-label text-label-lg text-white tabular-nums">
                      {fmt(monthStats.expense)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Quick Actions */}
          <section className="lg:col-span-5 flex flex-col justify-between gap-3">
            <h2 className="font-headline text-title-md">Quick Actions</h2>
            <div className="grid grid-cols-4 lg:grid-cols-2 gap-2.5 flex-1">
              <button
                type="button"
                onClick={() => navigate('add-expense', { editTxId: null })}
                className="p-3 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col items-center justify-center gap-1.5 hover:border-light-primary/40 dark:hover:border-teal/40 transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container inline-flex items-center justify-center">
                  <Icon name="arrow_upward" className="text-[20px]" />
                </span>
                <span className="font-label text-label-sm">Expense</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('add-income', { editTxId: null })}
                className="p-3 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col items-center justify-center gap-1.5 hover:border-teal/40 transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container inline-flex items-center justify-center">
                  <Icon name="arrow_downward" className="text-[20px]" />
                </span>
                <span className="font-label text-label-sm">Income</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('budgets')}
                className="p-3 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col items-center justify-center gap-1.5 hover:border-purple/40 transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container inline-flex items-center justify-center">
                  <Icon name="pie_chart" className="text-[20px]" />
                </span>
                <span className="font-label text-label-sm">Budgets</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('goals')}
                className="p-3 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col items-center justify-center gap-1.5 hover:border-amber/40 transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-warning-container dark:bg-amber/20 text-on-warning-container dark:text-amber inline-flex items-center justify-center">
                  <Icon name="savings" className="text-[20px]" />
                </span>
                <span className="font-label text-label-sm">Goals</span>
              </button>
            </div>
          </section>
        </div>

        {/* Middle Row: Budget Progress + Monthly Overview Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Budget Progress */}
          <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col justify-between gap-4">
            <header className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-title text-title-md">Budget Progress</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {fmt(monthStats.expense)} of {fmt(budgetLimit)} monthly limit
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('budgets')}
                className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline tabular-nums whitespace-nowrap"
              >
                {budgetPct}% used
              </button>
            </header>

            <div className="w-full h-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetPct > 100
                    ? 'bg-light-error dark:bg-dark-error'
                    : budgetPct >= 85
                      ? 'bg-amber'
                      : 'bg-gradient-to-r from-teal to-purple'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, budgetPct))}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm">
              <span className="font-body text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {budgetRemaining >= 0
                  ? `Remaining: ${fmt(budgetRemaining)}`
                  : `Over by: ${fmt(Math.abs(budgetRemaining))}`}
              </span>
              {monthStats.topWarning ? (
                <button
                  type="button"
                  onClick={() => navigate('budgets')}
                  className="font-label text-label-sm text-warning dark:text-amber hover:underline"
                >
                  {monthStats.topWarning.category} at {monthStats.topWarning.pct}%
                </button>
              ) : (
                <span className="font-label text-label-sm text-light-secondary dark:text-teal">
                  On track
                </span>
              )}
            </div>
          </article>

          {/* Monthly Overview Bar Chart */}
          <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-md">Monthly Overview</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Weekly cashflow ({formatMonthLabel(selectedMonth)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('reports')}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
              >
                Full Report
              </button>
            </header>

            <svg viewBox="0 0 320 112" className="w-full h-32" role="img" aria-label="Weekly income and expense bar chart">
              <line x1="0" y1="88" x2="320" y2="88" stroke="currentColor" className="text-light-outline-variant dark:text-dark-outline-variant" strokeWidth="1" />
              {monthStats.weeks.map((w, idx) => {
                const xBase = 24 + idx * 76;
                const incH = Math.max(w.income > 0 ? 6 : 2, Math.round((w.income / maxWeekVal) * 72));
                const expH = Math.max(w.expense > 0 ? 6 : 2, Math.round((w.expense / maxWeekVal) * 72));
                return (
                  <g key={w.label}>
                    <rect
                      x={xBase}
                      y={88 - incH}
                      width="18"
                      height={incH}
                      rx="4"
                      className="fill-teal transition-all duration-300"
                    >
                      <title>{`${w.label} Income: ${fmt(w.income)}`}</title>
                    </rect>
                    <rect
                      x={xBase + 22}
                      y={88 - expH}
                      width="18"
                      height={expH}
                      rx="4"
                      className="fill-purple transition-all duration-300"
                    >
                      <title>{`${w.label} Expense: ${fmt(w.expense)}`}</title>
                    </rect>
                    <text
                      x={xBase + 20}
                      y="105"
                      textAnchor="middle"
                      className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[10px]"
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-teal" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-purple" />
                Expense
              </span>
            </div>
          </article>
        </div>

        {/* Recent Transactions */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md">Recent Transactions</h2>
            <button
              type="button"
              onClick={() => navigate('transactions')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
            >
              See all
            </button>
          </div>

          {monthStats.recent.length === 0 ? (
            <div className="p-6 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No transactions logged in {formatMonthLabel(selectedMonth)}.
              </p>
            </div>
          ) : (
            <ul className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 overflow-hidden">
              {monthStats.recent.map((tx) => {
                const meta = getCategoryMeta(tx.category);
                return (
                  <li key={tx.id}>
                    <button
                      type="button"
                      onClick={() => navigate('transaction-details', { txId: tx.id })}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container transition-colors text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryAvatar icon={meta.icon} tone={tx.type === 'income' ? 'success' : meta.tone} />
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-label-lg truncate">{tx.title}</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {tx.category} · {tx.paymentMethod} · {formatDateDDMMYYYY(tx.date)}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`font-label text-label-lg tabular-nums shrink-0 whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-light-secondary dark:text-teal'
                            : 'text-light-error dark:text-dark-error'
                        }`}
                      >
                        {tx.type === 'income' ? `+${fmt(tx.amount)}` : `-${fmt(tx.amount)}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </AppShell>
  );
};
