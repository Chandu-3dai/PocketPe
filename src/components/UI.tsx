import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryTone, GoalTone, ScreenId } from '../types';

export const Icon: React.FC<{ name: string; className?: string; outline?: boolean }> = ({
  name,
  className = 'text-[20px]',
  outline = false,
}) => (
  <span
    aria-hidden="true"
    className={`material-symbols-outlined select-none ${outline ? 'outline-icon' : ''} ${className}`}
  >
    {name}
  </span>
);

export const SmartImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}> = ({ src, alt, className = '', fallbackIcon = 'account_balance_wallet' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-deep-navy via-light-primary to-teal text-white ${className}`}
      >
        <Icon name={fallbackIcon} className="text-[36px] opacity-90" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const TONE_CLASSES: Record<CategoryTone | GoalTone, { bg: string; text: string; bar: string }> = {
  amber: {
    bg: 'bg-warning-container dark:bg-amber/20',
    text: 'text-on-warning-container dark:text-amber',
    bar: 'bg-amber',
  },
  teal: {
    bg: 'bg-light-secondary-container dark:bg-dark-secondary-container',
    text: 'text-light-on-secondary-container dark:text-dark-on-secondary-container',
    bar: 'bg-teal',
  },
  navy: {
    bg: 'bg-light-primary-container dark:bg-dark-primary-container',
    text: 'text-light-on-primary-container dark:text-dark-on-primary-container',
    bar: 'bg-deep-navy dark:bg-dark-primary',
  },
  purple: {
    bg: 'bg-light-tertiary-container dark:bg-dark-tertiary-container',
    text: 'text-light-on-tertiary-container dark:text-dark-on-tertiary-container',
    bar: 'bg-purple',
  },
  error: {
    bg: 'bg-light-error-container dark:bg-dark-error-container',
    text: 'text-light-on-error-container dark:text-dark-on-error-container',
    bar: 'bg-light-error dark:bg-dark-error',
  },
  success: {
    bg: 'bg-success-container dark:bg-teal/20',
    text: 'text-on-success-container dark:text-teal',
    bar: 'bg-teal',
  },
};

export const CategoryAvatar: React.FC<{ icon: string; tone: CategoryTone | GoalTone; size?: 'sm' | 'md' | 'lg' }> = ({
  icon,
  tone,
  size = 'md',
}) => {
  const palette = TONE_CLASSES[tone] || TONE_CLASSES.navy;
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const iconSize = size === 'sm' ? 'text-[18px]' : size === 'lg' ? 'text-[28px]' : 'text-[20px]';
  return (
    <span className={`${dims} rounded-full ${palette.bg} ${palette.text} inline-flex items-center justify-center shrink-0`}>
      <Icon name={icon} className={iconSize} />
    </span>
  );
};

export const BrandLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => (
  <div className="inline-flex items-center gap-2.5 shrink-0">
    <span
      className={`${
        size === 'sm' ? 'w-7 h-7 rounded-sm' : size === 'lg' ? 'w-10 h-10 rounded-md' : 'w-8 h-8 rounded-md'
      } bg-gradient-to-br from-teal to-purple text-white inline-flex items-center justify-center shadow-md ring-1 ring-white/20`}
    >
      <Icon name="account_balance_wallet" className={size === 'sm' ? 'text-[16px]' : size === 'lg' ? 'text-[22px]' : 'text-[18px]'} />
    </span>
    <span
      className={`font-display font-extrabold tracking-tight whitespace-nowrap ${
        size === 'lg'
          ? 'text-display-lg-mobile bg-gradient-to-r from-white via-dark-primary to-teal bg-clip-text text-transparent'
          : 'text-title-md text-light-on-surface dark:text-white'
      }`}
    >
      {size === 'lg' ? 'POCKETPE' : 'PocketPe'}
    </span>
  </div>
);

export const ToastBanner: React.FC = () => {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'error'
      ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-light-error/30'
      : toast.tone === 'info'
        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary/20'
        : 'bg-success-container dark:bg-dark-secondary-container text-on-success-container dark:text-dark-on-secondary-container border-teal/30';

  return (
    <div className="no-print fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-auto">
      <div
        role="status"
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-md ${toneClass}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon
            name={toast.tone === 'error' ? 'error' : toast.tone === 'info' ? 'info' : 'check_circle'}
            className="text-[18px] shrink-0"
          />
          <span className="font-label text-label-md truncate">{toast.message}</span>
        </div>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Dismiss notification"
          className="p-1 rounded-full hover:bg-black/10 shrink-0"
        >
          <Icon name="close" className="text-[16px]" />
        </button>
      </div>
    </div>
  );
};

interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
}

const DESKTOP_PRIMARY_NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'transactions', label: 'Transactions', icon: 'receipt_long' },
  { id: 'reports', label: 'Reports', icon: 'bar_chart' },
  { id: 'budgets', label: 'Budgets', icon: 'pie_chart' },
  { id: 'goals', label: 'Savings Goals', icon: 'savings' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
];

const DESKTOP_SECONDARY_NAV: NavItem[] = [
  { id: 'categories', label: 'Categories', icon: 'category' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications' },
  { id: 'export', label: 'Export & Backup', icon: 'cloud_done' },
  { id: 'profile', label: 'Profile & Settings', icon: 'person' },
];

export const AppShell: React.FC<{
  children: React.ReactNode;
  showBottomNav?: boolean;
  activeNav?: ScreenId;
}> = ({ children, showBottomNav = true, activeNav }) => {
  const { screen, navigate, profile, unreadCount, theme, toggleTheme, mode } = useApp();
  const current = activeNav || screen;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-light-surface via-light-surface-container-low to-light-surface dark:from-dark-surface-dim dark:via-dark-surface dark:to-deep-navy text-light-on-surface dark:text-dark-on-surface flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-light-outline-variant/60 dark:border-dark-outline-variant/50 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/80 backdrop-blur-md sticky top-0 h-screen px-4 py-5 justify-between">
        <div className="flex flex-col gap-6 overflow-y-auto">
          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-lg"
            >
              <BrandLogo />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container inline-flex items-center justify-center text-light-primary dark:text-dark-primary hover:opacity-80 transition-opacity"
            >
              <Icon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} className="text-[18px]" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => navigate('add-expense', { editTxId: null })}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-deep-navy to-purple text-white font-label text-label-sm shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <Icon name="remove" className="text-[16px]" />
              <span>Expense</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('add-income', { editTxId: null })}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-teal text-deep-navy font-label text-label-sm shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <Icon name="add" className="text-[16px]" />
              <span>Income</span>
            </button>
          </div>

          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            {DESKTOP_PRIMARY_NAV.map((item) => {
              const isActive = current === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label text-label-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <Icon name={item.icon} outline={!isActive} className="text-[20px]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/50 pt-4 flex flex-col gap-1">
            {DESKTOP_SECONDARY_NAV.map((item) => {
              const isActive = current === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl font-label text-label-md transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name={item.icon} outline={!isActive} className="text-[19px]" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span className="text-label-sm font-label tabular-nums text-warning dark:text-amber">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('profile')}
          className="flex items-center gap-3 p-2.5 rounded-xl bg-light-surface-container-low/70 dark:bg-dark-surface-container/60 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors text-left"
        >
          <SmartImage
            src={profile.photoUrl || ''}
            alt={profile.displayName}
            className="w-9 h-9 rounded-full object-cover border-2 border-teal shrink-0"
            fallbackIcon="person"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
              {profile.displayName}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {mode === 'cloud' ? 'Cloud Sync' : 'Local Preview'} · {profile.currency}
            </span>
          </div>
        </button>
      </aside>

      {/* Main Content Container */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div
          className={`flex-1 w-full max-w-[460px] lg:max-w-5xl mx-auto px-4 lg:px-8 pt-4 ${
            showBottomNav ? 'pb-24 lg:pb-10' : 'pb-10'
          }`}
        >
          {children}
        </div>
      </div>

      {/* Mobile Bottom Navigation (5 items matching Stitch) */}
      {showBottomNav && (
        <nav
          aria-label="Primary navigation"
          className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60"
        >
          <div className="max-w-[460px] mx-auto px-2 py-2 grid grid-cols-5 items-center">
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-current={current === 'home' ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                current === 'home'
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Icon name="home" outline={current !== 'home'} className="text-[22px]" />
              <span className="font-label text-[11px] leading-tight">Home</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('transactions')}
              aria-current={current === 'transactions' ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                current === 'transactions'
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Icon name="receipt_long" outline={current !== 'transactions'} className="text-[22px]" />
              <span className="font-label text-[11px] leading-tight">Transactions</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('add-expense', { editTxId: null })}
              aria-label="Add transaction"
              className="flex flex-col items-center justify-center -mt-5"
            >
              <span className="w-12 h-12 rounded-full bg-gradient-to-br from-deep-navy to-purple text-white shadow-lg inline-flex items-center justify-center border-2 border-light-surface-container-lowest dark:border-dark-surface-container-lowest active:scale-95 transition-transform">
                <Icon name="add" className="text-[24px]" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('reports')}
              aria-current={current === 'reports' ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                current === 'reports'
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Icon name="bar_chart" outline={current !== 'reports'} className="text-[22px]" />
              <span className="font-label text-[11px] leading-tight">Reports</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-current={current === 'profile' ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                current === 'profile'
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              <Icon name="person" outline={current !== 'profile'} className="text-[22px]" />
              <span className="font-label text-[11px] leading-tight">Profile</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, onBack, rightSlot }) => (
  <header className="pb-4 flex items-center justify-between gap-3">
    <div className="flex items-center gap-3 min-w-0">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface ring-1 ring-light-outline-variant/60 dark:ring-white/10 hover:opacity-80 transition-opacity shrink-0"
        >
          <Icon name="arrow_back" className="text-[20px]" />
        </button>
      )}
      <h1 className="font-headline font-bold tracking-tight text-headline-sm lg:text-headline-md text-light-on-surface dark:text-white truncate">
        {title}
      </h1>
    </div>
    {rightSlot ? <div className="shrink-0">{rightSlot}</div> : onBack ? <div className="w-10 shrink-0" /> : null}
  </header>
);
