import React, { useState } from 'react';
import { AppShell, CategoryAvatar, Icon, PageHeader, TONE_CLASSES } from '../components/UI';
import { useApp } from '../context/AppContext';
import { formatDateDDMMYYYY, GoalTone, parseDDMMYYYYToISO } from '../types';

const GOAL_ICONS = [
  { icon: 'shield', label: 'Safety' },
  { icon: 'flight_takeoff', label: 'Travel' },
  { icon: 'laptop_mac', label: 'Tech' },
  { icon: 'directions_bike', label: 'Vehicle' },
  { icon: 'home', label: 'Home' },
  { icon: 'school', label: 'Education' },
  { icon: 'savings', label: 'Savings' },
  { icon: 'favorite', label: 'Family' },
];

const GOAL_TONES: { tone: GoalTone; label: string; dot: string }[] = [
  { tone: 'teal', label: 'Teal', dot: 'bg-teal' },
  { tone: 'amber', label: 'Amber', dot: 'bg-amber' },
  { tone: 'purple', label: 'Purple', dot: 'bg-purple' },
  { tone: 'navy', label: 'Navy', dot: 'bg-deep-navy dark:bg-dark-primary' },
];

const PERCENT_TEXT: Record<GoalTone, string> = {
  teal: 'text-light-secondary dark:text-dark-secondary',
  amber: 'text-warning dark:text-amber',
  purple: 'text-light-tertiary dark:text-dark-tertiary',
  navy: 'text-light-primary dark:text-dark-primary',
};

export const SavingsGoalsScreen: React.FC = () => {
  const { goals, addGoal, contributeToGoal, deleteGoal, goBack, fmt, showToast } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [targetDate, setTargetDate] = useState('31/03/2027');
  const [selectedIcon, setSelectedIcon] = useState('savings');
  const [selectedTone, setSelectedTone] = useState<GoalTone>('teal');
  const [submitting, setSubmitting] = useState(false);

  const [customAddId, setCustomAddId] = useState<string | null>(null);
  const [customAddValue, setCustomAddValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalSaved = goals.reduce((acc, g) => acc + g.savedAmount, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const targetNum = Number(targetAmount);
    const savedNum = savedAmount ? Number(savedAmount) : 0;
    const isoDate = parseDDMMYYYYToISO(targetDate);

    if (!cleanName) {
      showToast('Please enter a goal name.', 'error');
      return;
    }
    if (!Number.isFinite(targetNum) || targetNum <= 0) {
      showToast('Enter a valid target amount.', 'error');
      return;
    }
    if (!Number.isFinite(savedNum) || savedNum < 0) {
      showToast('Saved amount cannot be negative.', 'error');
      return;
    }
    if (!isoDate) {
      showToast('Use DD/MM/YYYY format for the target date.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await addGoal({
        name: cleanName,
        targetAmount: targetNum,
        savedAmount: savedNum,
        targetDate: isoDate,
        icon: selectedIcon,
        tone: selectedTone,
      });
      setName('');
      setTargetAmount('');
      setSavedAmount('');
      setTargetDate('31/03/2027');
      setSelectedIcon('savings');
      setSelectedTone('teal');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCustomContribute = async (goalId: string) => {
    const val = Number(customAddValue);
    if (!Number.isFinite(val) || val <= 0) {
      showToast('Enter a valid contribution amount.', 'error');
      return;
    }
    await contributeToGoal(goalId, val);
    setCustomAddId(null);
    setCustomAddValue('');
  };

  return (
    <AppShell activeNav="goals">
      <PageHeader
        title="Savings Goals"
        onBack={goBack}
        rightSlot={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {showForm ? 'Close' : '+ New Goal'}
          </button>
        }
      />

      <main className="flex flex-col gap-5">
        {/* Summary Banner */}
        <section className="p-5 rounded-xl bg-gradient-to-br from-deep-navy via-light-primary to-dark-primary-container text-white shadow-md flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-label text-label-md text-white/75">Total Saved Across Goals</p>
              <p className="font-display text-display-lg-mobile lg:text-display-lg tabular-nums mt-0.5">
                {fmt(totalSaved)}
              </p>
            </div>
            <div className="text-right">
              <p className="font-label text-label-md text-white/75">Progress</p>
              <p className="font-headline text-headline-md text-teal tabular-nums">{overallPct}%</p>
            </div>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal to-purple transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-body-sm font-body text-white/80 tabular-nums">
            <span>
              {goals.length} active {goals.length === 1 ? 'goal' : 'goals'}
            </span>
            <span>Target: {fmt(totalTarget)}</span>
          </div>
        </section>

        {/* Create Savings Goal Form */}
        {showForm && (
          <form
            onSubmit={handleCreateGoal}
            className="p-4 lg:p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-3.5"
          >
            <h2 className="font-title text-title-md text-light-on-surface dark:text-white">
              Create Savings Goal
            </h2>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Goal name (e.g., Bike Downpayment)"
              required
              maxLength={80}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-teal"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="number"
                min="1"
                step="any"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="Target amount"
                required
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal"
              />
              <input
                type="number"
                min="0"
                step="any"
                value={savedAmount}
                onChange={(e) => setSavedAmount(e.target.value)}
                placeholder="Saved so far (optional)"
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal"
              />
              <input
                type="text"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                placeholder="DD/MM/YYYY"
                required
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Icon
              </span>
              <div className="flex flex-wrap gap-2">
                {GOAL_ICONS.map((entry) => {
                  const active = selectedIcon === entry.icon;
                  return (
                    <button
                      key={entry.icon}
                      type="button"
                      onClick={() => setSelectedIcon(entry.icon)}
                      aria-label={entry.label}
                      className={`w-10 h-10 rounded-full inline-flex items-center justify-center transition-colors ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:opacity-80'
                      }`}
                    >
                      <Icon name={entry.icon} className="text-[20px]" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Accent Color
              </span>
              <div className="flex flex-wrap gap-2">
                {GOAL_TONES.map((entry) => {
                  const active = selectedTone === entry.tone;
                  return (
                    <button
                      key={entry.tone}
                      type="button"
                      onClick={() => setSelectedTone(entry.tone)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border font-label text-label-sm transition-colors ${
                        active
                          ? 'border-teal bg-light-secondary-container/60 dark:bg-dark-secondary-container/60 text-light-on-surface dark:text-white'
                          : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${entry.dot}`} />
                      <span>{entry.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[42px] px-4 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] px-5 py-2 rounded-md bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-md disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save Goal'}
              </button>
            </div>
          </form>
        )}

        {/* Goals List */}
        {goals.length === 0 ? (
          <div className="p-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-center flex flex-col items-center gap-3">
            <span className="w-14 h-14 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container inline-flex items-center justify-center">
              <Icon name="savings" className="text-[28px]" />
            </span>
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-white">
                No savings goals yet
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Create a goal to start tracking your emergency fund, trips, or big purchases.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
            >
              + Create First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {goals.map((goal) => {
              const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) : 0;
              const toneStyle = TONE_CLASSES[goal.tone] || TONE_CLASSES.teal;
              const quickAddAmount = goal.targetAmount <= 60000 ? 2000 : 5000;
              const completed = goal.savedAmount >= goal.targetAmount;
              const isCustomOpen = customAddId === goal.id;
              const isConfirmDelete = confirmDeleteId === goal.id;

              return (
                <article
                  key={goal.id}
                  className="p-4 lg:p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-3"
                >
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryAvatar icon={goal.icon} tone={goal.tone} />
                      <div className="min-w-0">
                        <h2 className="font-title text-title-md text-light-on-surface dark:text-white truncate">
                          {goal.name}
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          Target date: {formatDateDDMMYYYY(goal.targetDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-label text-label-md tabular-nums ${PERCENT_TEXT[goal.tone]}`}>
                        {pct}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(isConfirmDelete ? null : goal.id)}
                        aria-label={`Delete ${goal.name}`}
                        className="w-8 h-8 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-error-container/60 dark:hover:bg-dark-error-container/60 hover:text-light-error dark:hover:text-dark-error transition-colors"
                      >
                        <Icon name="delete" className="text-[18px]" outline />
                      </button>
                    </div>
                  </header>

                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${toneStyle.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {fmt(goal.savedAmount)} / {fmt(goal.targetAmount)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomAddId(isCustomOpen ? null : goal.id);
                          setCustomAddValue('');
                        }}
                        className="min-h-[36px] px-2.5 py-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:opacity-85 transition-opacity"
                      >
                        Custom
                      </button>
                      <button
                        type="button"
                        onClick={() => contributeToGoal(goal.id, quickAddAmount)}
                        className="min-h-[36px] px-3 py-1 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-opacity tabular-nums"
                      >
                        + Add {fmt(quickAddAmount)}
                      </button>
                    </div>
                  </div>

                  {completed && (
                    <p className="font-label text-label-sm text-on-success-container dark:text-teal flex items-center gap-1.5">
                      <Icon name="check_circle" className="text-[16px]" />
                      <span>Goal reached! Great discipline.</span>
                    </p>
                  )}

                  {isCustomOpen && (
                    <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
                      <input
                        type="number"
                        min="1"
                        step="any"
                        value={customAddValue}
                        onChange={(e) => setCustomAddValue(e.target.value)}
                        placeholder="Enter amount"
                        className="flex-1 min-w-0 px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-teal"
                      />
                      <button
                        type="button"
                        onClick={() => handleCustomContribute(goal.id)}
                        className="min-h-[40px] px-4 py-2 rounded-md bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-sm"
                      >
                        Add
                      </button>
                    </div>
                  )}

                  {isConfirmDelete && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-error/30">
                      <span className="font-body text-body-sm text-light-error dark:text-dark-error">
                        Delete this goal?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-sm"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGoal(goal.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-3 py-1 rounded-md bg-light-error text-white font-label text-label-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </AppShell>
  );
};
