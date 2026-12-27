import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDateDDMMYYYY, formatMonthLabel, getMonthKey } from '../types';
import { AppShell, CategoryAvatar, Icon, PageHeader } from '../components/UI';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarScreen: React.FC = () => {
  const {
    transactions,
    selectedMonth,
    shiftMonth,
    navigate,
    goBack,
    fmt,
    getCategoryMeta,
  } = useApp();

  const [selectedDay, setSelectedDay] = useState<number>(26);

  const calendarData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    // Monday-first offset: Sun=0 -> 6, Mon=1 -> 0
    const startOffset = (firstDay.getDay() + 6) % 7;

    const byDay = new Map<number, { income: number; expense: number; items: typeof transactions }>();
    transactions
      .filter((t) => getMonthKey(t.date) === selectedMonth)
      .forEach((t) => {
        const d = Number(t.date.slice(8, 10));
        const curr = byDay.get(d) || { income: 0, expense: 0, items: [] };
        if (t.type === 'income') curr.income += t.amount;
        else curr.expense += t.amount;
        curr.items.push(t);
        byDay.set(d, curr);
      });

    return { year, month, daysInMonth, startOffset, byDay };
  }, [selectedMonth, transactions]);

  const activeDay = Math.min(selectedDay, calendarData.daysInMonth);
  const selectedIso = `${selectedMonth}-${String(activeDay).padStart(2, '0')}`;
  const daySummary = calendarData.byDay.get(activeDay) || { income: 0, expense: 0, items: [] };

  return (
    <AppShell showBottomNav={false}>
      <PageHeader
        title={formatMonthLabel(selectedMonth)}
        onBack={goBack}
        rightSlot={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center border border-light-outline-variant/50 dark:border-white/10"
            >
              <Icon name="chevron_left" className="text-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center border border-light-outline-variant/50 dark:border-white/10"
            >
              <Icon name="chevron_right" className="text-[18px]" />
            </button>
          </div>
        }
      />

      <main className="max-w-2xl mx-auto flex flex-col gap-5">
        {/* Calendar Grid */}
        <section className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-4">
          <div className="grid grid-cols-7 text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {WEEKDAYS.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-body text-body-md tabular-nums">
            {Array.from({ length: calendarData.startOffset }).map((_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from({ length: calendarData.daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const entry = calendarData.byDay.get(day);
              const isSelected = day === activeDay;
              const hasInc = Boolean(entry && entry.income > 0);
              const hasExp = Boolean(entry && entry.expense > 0);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                    isSelected
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label'
                      : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <span>{day}</span>
                  <span className="flex gap-1 h-1.5">
                    {hasInc && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-teal' : 'bg-teal'}`}
                      />
                    )}
                    {hasExp && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber' : 'bg-purple'}`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-teal" />
              Income
            </span>
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="w-2 h-2 rounded-full bg-purple" />
              Expense
            </span>
          </div>
        </section>

        {/* Daily Summary */}
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-title-md">
            {formatDateDDMMYYYY(selectedIso)} Summary
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Daily Income
              </span>
              <span className="font-headline text-headline-sm text-light-secondary dark:text-teal tabular-nums">
                {daySummary.income > 0 ? `+${fmt(daySummary.income)}` : fmt(0)}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Daily Expense
              </span>
              <span className="font-headline text-headline-sm text-light-error dark:text-dark-error tabular-nums">
                {daySummary.expense > 0 ? `-${fmt(daySummary.expense)}` : fmt(0)}
              </span>
            </div>
          </div>

          {daySummary.items.length > 0 && (
            <ul className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 overflow-hidden">
              {daySummary.items.map((tx) => {
                const meta = getCategoryMeta(tx.category);
                return (
                  <li key={tx.id}>
                    <button
                      type="button"
                      onClick={() => navigate('transaction-details', { txId: tx.id })}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryAvatar icon={meta.icon} tone={tx.type === 'income' ? 'success' : meta.tone} size="sm" />
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-label-md truncate">{tx.title}</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {tx.category} · {tx.paymentMethod}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`font-label text-label-md tabular-nums shrink-0 ${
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
