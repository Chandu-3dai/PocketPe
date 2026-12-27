import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryTone, TransactionType } from '../types';
import { AppShell, CategoryAvatar, Icon, PageHeader } from '../components/UI';

const ICON_CHOICES = ['pets', 'subscriptions', 'fitness_center', 'coffee', 'local_gas_station', 'savings', 'work', 'card_giftcard'];
const TONE_CHOICES: CategoryTone[] = ['teal', 'amber', 'purple', 'navy', 'error', 'success'];

export const CategoryManagementScreen: React.FC = () => {
  const { allCategories, addCategory, deleteCategory, goBack, showToast } = useApp();
  const [tab, setTab] = useState<TransactionType>('expense');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('pets');
  const [tone, setTone] = useState<CategoryTone>('teal');

  const expCats = useMemo(() => allCategories.filter((c) => c.type === 'expense'), [allCategories]);
  const incCats = useMemo(() => allCategories.filter((c) => c.type === 'income'), [allCategories]);
  const visible = tab === 'expense' ? expCats : incCats;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Enter a category name.', 'error');
      return;
    }
    await addCategory({ name: name.trim(), type: tab, icon, tone });
    setName('');
    setShowAdd(false);
  };

  return (
    <AppShell showBottomNav={false}>
      <PageHeader
        title="Categories"
        onBack={goBack}
        rightSlot={
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="px-3.5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm whitespace-nowrap"
          >
            {showAdd ? 'Close' : '+ Add'}
          </button>
        }
      />

      <main className="max-w-xl mx-auto flex flex-col gap-4">
        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-4"
          >
            <h2 className="font-title text-title-md">
              New Custom {tab === 'expense' ? 'Expense' : 'Income'} Category
            </h2>
            <input
              type="text"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Pet Care, Subscriptions"
              className="w-full px-3.5 py-2.5 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:border-teal focus:outline-none"
            />

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Choose icon
              </span>
              <div className="flex flex-wrap gap-2">
                {ICON_CHOICES.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    aria-label={ic}
                    className={`w-10 h-10 rounded-xl inline-flex items-center justify-center border transition-colors ${
                      icon === ic
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant/60 dark:border-dark-outline-variant/60'
                    }`}
                  >
                    <Icon name={ic} className="text-[18px]" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Color tone
              </span>
              <div className="flex flex-wrap gap-2">
                {TONE_CHOICES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`px-3 py-1.5 rounded-lg font-label text-label-sm capitalize border ${
                      tone === t
                        ? 'border-teal bg-teal/15 text-teal'
                        : 'border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-md"
            >
              Save Category
            </button>
          </form>
        )}

        {/* Tabs */}
        <div
          role="tablist"
          className="grid grid-cols-2 p-1 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'expense'}
            onClick={() => setTab('expense')}
            className={`py-2 px-3 rounded-lg font-label text-label-md transition-colors tabular-nums ${
              tab === 'expense'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Expense ({expCats.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'income'}
            onClick={() => setTab('income')}
            className={`py-2 px-3 rounded-lg font-label text-label-md transition-colors tabular-nums ${
              tab === 'income'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Income ({incCats.length})
          </button>
        </div>

        {/* Category List */}
        <ul className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 overflow-hidden">
          {visible.map((cat) => (
            <li key={cat.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CategoryAvatar icon={cat.icon} tone={cat.tone} size="sm" />
                <span className="font-label text-label-lg truncate">
                  {cat.name}
                </span>
              </div>
              {cat.isDefault ? (
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  Default
                </span>
              ) : (
                <div className="flex items-center gap-1 shrink-0">
                  <span className="font-body text-body-sm text-teal mr-1">Custom</span>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-2 rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40"
                  >
                    <Icon name="delete" className="text-[16px]" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>
    </AppShell>
  );
};
