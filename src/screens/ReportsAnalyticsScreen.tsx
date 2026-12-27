import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CURRENCY_MAP, formatMonthLabel, getMonthKey } from '../types';
import { AppShell, Icon } from '../components/UI';

const DONUT_COLORS = ['#14B8A6', '#8B5CF6', '#F59E0B', '#3B82F6', '#EF4444', '#172554'];

export const ReportsAnalyticsScreen: React.FC = () => {
  const { transactions, selectedMonth, profile, navigate, fmt } = useApp();
  const [period, setPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Monthly');

  const reportData = useMemo(() => {
    const yearPrefix = selectedMonth.slice(0, 4);
    const inMonth = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const inYear = transactions.filter((t) => t.date.startsWith(yearPrefix));

    const scoped = period === 'Yearly' ? inYear : inMonth;
    const totalInc = scoped.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const totalExp = scoped.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    const net = totalInc - totalExp;

    // Bar chart series
    let bars: { label: string; income: number; expense: number }[] = [];
    if (period === 'Weekly') {
      bars = [
        { label: 'Wk 1', income: 0, expense: 0 },
        { label: 'Wk 2', income: 0, expense: 0 },
        { label: 'Wk 3', income: 0, expense: 0 },
        { label: 'Wk 4', income: 0, expense: 0 },
      ];
      inMonth.forEach((t) => {
        const d = Number(t.date.slice(8, 10)) || 1;
        const b = d <= 7 ? 0 : d <= 14 ? 1 : d <= 21 ? 2 : 3;
        if (t.type === 'income') bars[b].income += t.amount;
        else bars[b].expense += t.amount;
      });
    } else if (period === 'Monthly') {
      // Show 4 recent months ending at selectedMonth
      const [y, m] = selectedMonth.split('-').map(Number);
      for (let i = 3; i >= 0; i--) {
        const d = new Date(y, m - 1 - i, 1);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-US', { month: 'short' });
        const subset = transactions.filter((t) => getMonthKey(t.date) === ym);
        bars.push({
          label,
          income: subset.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0),
          expense: subset.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0),
        });
      }
    } else {
      // Yearly quarters
      const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
      bars = quarters.map((q) => ({ label: q, income: 0, expense: 0 }));
      inYear.forEach((t) => {
        const m = Number(t.date.slice(5, 7)) || 1;
        const qIdx = Math.floor((m - 1) / 3);
        if (t.type === 'income') bars[qIdx].income += t.amount;
        else bars[qIdx].expense += t.amount;
      });
    }

    // Category expense breakdown
    const catMap = new Map<string, number>();
    scoped
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        catMap.set(t.category, (catMap.get(t.category) || 0) + t.amount);
      });
    const sortedCats = Array.from(catMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const totalCatExp = Math.max(1, sortedCats.reduce((acc, [, v]) => acc + v, 0));
    const breakdown = sortedCats.map(([name, amount], idx) => ({
      name,
      amount,
      pct: Math.round((amount / totalCatExp) * 100),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));

    // Daily spending trend points for selectedMonth
    const dayMap = new Map<number, number>();
    inMonth
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const day = Number(t.date.slice(8, 10)) || 1;
        dayMap.set(day, (dayMap.get(day) || 0) + t.amount);
      });
    const dailyKeys = Array.from(dayMap.keys()).sort((a, b) => a - b);
    const dailyPoints =
      dailyKeys.length > 0
        ? dailyKeys.map((d) => ({ day: d, amount: dayMap.get(d) || 0 }))
        : [
            { day: 1, amount: 0 },
            { day: 15, amount: 0 },
            { day: 27, amount: 0 },
          ];
    const avgDaily = Math.round(
      inMonth.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0) / 31
    );

    return { totalInc, totalExp, net, bars, breakdown, dailyPoints, avgDaily };
  }, [period, selectedMonth, transactions]);

  const maxBar = Math.max(1, ...reportData.bars.flatMap((b) => [b.income, b.expense]));
  const circumference = 2 * Math.PI * 44; // ~276.46

  // Build SVG polyline coordinates for daily trend
  const maxDaily = Math.max(1, ...reportData.dailyPoints.map((p) => p.amount));
  const polylinePoints = reportData.dailyPoints
    .map((p, idx) => {
      const x =
        reportData.dailyPoints.length === 1
          ? 160
          : 16 + (idx / (reportData.dailyPoints.length - 1)) * 288;
      const y = 78 - Math.round((p.amount / maxDaily) * 60);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <AppShell activeNav="reports">
      <header className="pb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-headline font-bold tracking-tight text-headline-md text-light-on-surface dark:text-white">
            Reports & Analytics
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {formatMonthLabel(selectedMonth)} · {profile.currency}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('export')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap hover:opacity-90 transition-opacity"
        >
          <Icon name="picture_as_pdf" className="text-[16px]" />
          <span>Export PDF</span>
        </button>
      </header>

      <main className="flex flex-col gap-5">
        {/* Period Tabs */}
        <div
          role="tablist"
          aria-label="Report period"
          className="grid grid-cols-3 p-1 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container max-w-md"
        >
          {(['Weekly', 'Monthly', 'Yearly'] as const).map((tab) => {
            const active = period === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(tab)}
                className={`py-2 px-3 rounded-lg font-label text-label-md transition-colors ${
                  active
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:opacity-80'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Income
            </span>
            <span className="font-headline text-headline-sm text-light-secondary dark:text-teal tabular-nums">
              {fmt(reportData.totalInc)}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Expense
            </span>
            <span className="font-headline text-headline-sm text-light-error dark:text-dark-error tabular-nums">
              {fmt(reportData.totalExp)}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Net Saved
            </span>
            <span className="font-headline text-headline-sm tabular-nums">
              {reportData.net >= 0 ? `+${fmt(reportData.net)}` : fmt(reportData.net)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Income vs Expense Bar Chart */}
          <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-md">Income vs Expense</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {period} comparison ({CURRENCY_MAP[profile.currency]})
                </p>
              </div>
              <span
                className={`font-label text-label-md tabular-nums ${
                  reportData.net >= 0
                    ? 'text-light-secondary dark:text-teal'
                    : 'text-light-error dark:text-dark-error'
                }`}
              >
                Net {reportData.net >= 0 ? `+${fmt(reportData.net)}` : fmt(reportData.net)}
              </span>
            </header>

            <svg viewBox="0 0 320 124" className="w-full h-36" role="img" aria-label="Income vs Expense bar chart">
              <line x1="0" y1="96" x2="320" y2="96" stroke="currentColor" className="text-light-outline-variant dark:text-dark-outline-variant" strokeWidth="1" />
              {reportData.bars.map((bar, idx) => {
                const x = 24 + idx * 76;
                const incH = Math.max(bar.income > 0 ? 6 : 2, Math.round((bar.income / maxBar) * 78));
                const expH = Math.max(bar.expense > 0 ? 6 : 2, Math.round((bar.expense / maxBar) * 78));
                return (
                  <g key={bar.label}>
                    <rect x={x} y={96 - incH} width="18" height={incH} rx="4" className="fill-teal">
                      <title>{`${bar.label} Income: ${fmt(bar.income)}`}</title>
                    </rect>
                    <rect x={x + 22} y={96 - expH} width="18" height={expH} rx="4" className="fill-purple">
                      <title>{`${bar.label} Expense: ${fmt(bar.expense)}`}</title>
                    </rect>
                    <text
                      x={x + 20}
                      y="114"
                      textAnchor="middle"
                      className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant text-[10px]"
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </article>

          {/* Category Expense Donut Chart */}
          <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-4">
            <h2 className="font-title text-title-md">Category Breakdown</h2>
            {reportData.breakdown.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
                No expenses recorded for this period yet.
              </p>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <svg viewBox="0 0 120 120" className="w-32 h-32 shrink-0 -rotate-90" role="img" aria-label="Category expense donut chart">
                  <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="18" className="text-light-surface-container-low dark:text-dark-surface-container" />
                  {(() => {
                    let offset = 0;
                    return reportData.breakdown.map((item) => {
                      const seg = (item.pct / 100) * circumference;
                      const currentOffset = offset;
                      offset += seg;
                      return (
                        <circle
                          key={item.name}
                          cx="60"
                          cy="60"
                          r="44"
                          fill="none"
                          stroke={item.color}
                          strokeWidth="18"
                          strokeDasharray={`${seg} ${circumference}`}
                          strokeDashoffset={-currentOffset}
                        >
                          <title>{`${item.name}: ${fmt(item.amount)} (${item.pct}%)`}</title>
                        </circle>
                      );
                    });
                  })()}
                </svg>
                <div className="flex flex-col gap-2 flex-1 w-full">
                  {reportData.breakdown.map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-2 text-body-sm">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="font-label tabular-nums shrink-0">
                        {item.pct}% · {fmt(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>

        {/* Daily Spending Line Chart */}
        <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-3">
          <header className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-md">Daily Spending Trend</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Avg {fmt(reportData.avgDaily)} / day in {formatMonthLabel(selectedMonth)}
              </p>
            </div>
            <span className="font-label text-label-sm text-light-secondary dark:text-teal tabular-nums">
              {reportData.dailyPoints.length} active days
            </span>
          </header>
          <svg viewBox="0 0 320 92" className="w-full h-28" role="img" aria-label="Daily spending line chart">
            <line x1="16" y1="78" x2="304" y2="78" stroke="currentColor" className="text-light-outline-variant/50 dark:text-dark-outline-variant/50" strokeWidth="1" />
            <polyline
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
            {reportData.dailyPoints.map((p, idx) => {
              const x =
                reportData.dailyPoints.length === 1
                  ? 160
                  : 16 + (idx / (reportData.dailyPoints.length - 1)) * 288;
              const y = 78 - Math.round((p.amount / maxDaily) * 60);
              return (
                <circle
                  key={p.day}
                  cx={x}
                  cy={y}
                  r="4"
                  className={p.amount === maxDaily && p.amount > 0 ? 'fill-amber' : 'fill-teal'}
                >
                  <title>{`Day ${p.day}: ${fmt(p.amount)}`}</title>
                </circle>
              );
            })}
          </svg>
        </article>
      </main>
    </AppShell>
  );
};
