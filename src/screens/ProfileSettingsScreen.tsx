import React, { useState } from 'react';
import { AppShell, Icon, PageHeader, SmartImage } from '../components/UI';
import { useApp } from '../context/AppContext';
import { CURRENCY_MAP, CurrencyCode, GREETINGS, ScreenId } from '../types';

const QUICK_LINKS: { id: ScreenId; label: string; desc: string; icon: string }[] = [
  { id: 'categories', label: 'Categories', desc: 'Manage expense & income tags', icon: 'category' },
  { id: 'budgets', label: 'Budgets', desc: 'Monthly spending limits', icon: 'pie_chart' },
  { id: 'goals', label: 'Savings Goals', desc: 'Track funds & milestones', icon: 'savings' },
  { id: 'calendar', label: 'Calendar', desc: 'Daily cash-flow grid', icon: 'calendar_month' },
  { id: 'notifications', label: 'Notifications', desc: 'Reminders & budget alerts', icon: 'notifications' },
  { id: 'export', label: 'Export & Backup', desc: 'PDF, CSV, JSON & cloud backup', icon: 'cloud_done' },
];

export const ProfileSettingsScreen: React.FC = () => {
  const {
    profile,
    user,
    mode,
    theme,
    toggleTheme,
    updateProfile,
    signInWithGoogle,
    signOutUser,
    loadSampleData,
    navigate,
    goBack,
    showToast,
  } = useApp();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [phone, setPhone] = useState(profile.phone || '');
  const [monthlyBudget, setMonthlyBudget] = useState(String(profile.monthlyBudget));
  const [savingProfile, setSavingProfile] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    const budgetNum = Number(monthlyBudget);
    if (!cleanName) {
      showToast('Display name cannot be empty.', 'error');
      return;
    }
    if (!Number.isFinite(budgetNum) || budgetNum < 0) {
      showToast('Enter a valid monthly budget.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        displayName: cleanName,
        phone: phone.trim(),
        monthlyBudget: budgetNum,
      });
      showToast('Profile settings saved.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    try {
      await loadSampleData();
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <AppShell activeNav="profile">
      <PageHeader title="Profile & Settings" onBack={goBack} />

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Account Card & Profile Form */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Account & Sync Card */}
          <section className="p-5 rounded-xl bg-gradient-to-br from-deep-navy via-light-primary to-dark-primary-container text-white shadow-md flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <SmartImage
                src={profile.photoUrl || ''}
                alt={profile.displayName}
                className="w-16 h-16 rounded-full object-cover border-2 border-teal shrink-0"
                fallbackIcon="person"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-headline text-headline-sm truncate">{profile.displayName}</h2>
                <p className="font-body text-body-sm text-white/80 truncate">
                  {user?.email || profile.email || profile.phone || 'Local preview account'}
                </p>
                <p className="font-label text-label-sm text-teal mt-1 flex items-center gap-1.5">
                  <Icon name={mode === 'cloud' ? 'cloud_done' : 'offline_pin'} className="text-[15px]" />
                  <span>{mode === 'cloud' ? 'Synced with Cloud' : 'Local Preview Mode'}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {mode !== 'cloud' ? (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="flex-1 min-h-[42px] px-4 py-2 rounded-md bg-white text-deep-navy font-label text-label-md hover:opacity-95 transition-opacity inline-flex items-center justify-center gap-2"
                >
                  <Icon name="login" className="text-[18px]" />
                  <span>Continue with Google</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={signOutUser}
                className="min-h-[42px] px-4 py-2 rounded-md bg-white/15 hover:bg-white/25 text-white font-label text-label-md transition-colors inline-flex items-center justify-center gap-2"
              >
                <Icon name="logout" className="text-[18px]" />
                <span>Sign Out</span>
              </button>
            </div>
          </section>

          {/* Editable Profile Details */}
          <form
            onSubmit={handleSaveProfile}
            className="p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-3.5"
          >
            <h2 className="font-title text-title-md text-light-on-surface dark:text-white">
              Personal Details
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Display Name
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={80}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Mobile Number
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={24}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Monthly Budget ({CURRENCY_MAP[profile.currency]})
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="mt-1 min-h-[44px] px-4 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {/* Preferences */}
          <section className="p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex flex-col gap-4">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-white">
              App Preferences
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Currency
                </span>
                <select
                  value={profile.currency}
                  onChange={(e) => {
                    const code = e.target.value as CurrencyCode;
                    updateProfile({ currency: code });
                    showToast(`Currency set to ${code} (${CURRENCY_MAP[code]}).`, 'info');
                  }}
                  className="w-full px-3 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-teal"
                >
                  {(Object.keys(CURRENCY_MAP) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>
                      {code} ({CURRENCY_MAP[code]})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Greeting Language
                </span>
                <select
                  value={profile.language}
                  onChange={(e) => {
                    const lang = e.target.value;
                    updateProfile({ language: lang });
                    showToast(`Greeting switched to ${GREETINGS[lang]?.label || lang}.`, 'info');
                  }}
                  className="w-full px-3 py-2.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-teal"
                >
                  {Object.entries(GREETINGS).map(([code, entry]) => (
                    <option key={code} value={code}>
                      {entry.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-label text-label-lg text-light-on-surface dark:text-white">
                    Dark Theme
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Currently using {theme === 'dark' ? 'dark' : 'light'} mode
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity"
                >
                  <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} className="text-[16px]" />
                  <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
                </button>
              </div>

              <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <span className="font-label text-label-lg text-light-on-surface dark:text-white block">
                    Fingerprint App Lock
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Biometric preference on supported devices
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={profile.fingerprintEnabled}
                  onChange={(e) => {
                    updateProfile({ fingerprintEnabled: e.target.checked });
                    showToast(
                      `Fingerprint preference ${e.target.checked ? 'enabled' : 'disabled'}.`,
                      'info'
                    );
                  }}
                  className="w-5 h-5 rounded accent-teal cursor-pointer shrink-0"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Quick Links & Sample Data */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Manage Workspace
            </h2>
            <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 overflow-hidden">
              {QUICK_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/50 transition-colors min-h-[60px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container inline-flex items-center justify-center shrink-0">
                      <Icon name={item.icon} className="text-[20px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-light-on-surface dark:text-white truncate">
                        {item.label}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <Icon
                    name="chevron_right"
                    className="text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                  />
                </button>
              ))}
            </div>
          </section>

          <section className="p-5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-white">
                Sample Ledger Data
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Populate example transactions, budgets, and goals to explore charts and reports.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadSample}
              disabled={loadingSample}
              className="min-h-[42px] px-4 py-2 rounded-md bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-sm hover:opacity-90 transition-opacity shrink-0 disabled:opacity-60"
            >
              {loadingSample ? 'Loading...' : 'Load Sample Data'}
            </button>
          </section>
        </div>
      </main>
    </AppShell>
  );
};
