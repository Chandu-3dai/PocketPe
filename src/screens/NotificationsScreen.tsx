import React from 'react';
import { AppShell, Icon, PageHeader } from '../components/UI';
import { useApp } from '../context/AppContext';
import { NotificationType } from '../types';

const NOTIF_STYLE: Record<NotificationType, { icon: string; bg: string; text: string }> = {
  budget: {
    icon: 'warning',
    bg: 'bg-warning-container dark:bg-amber/20',
    text: 'text-on-warning-container dark:text-amber',
  },
  reminder: {
    icon: 'notifications_active',
    bg: 'bg-light-primary-container dark:bg-dark-primary-container',
    text: 'text-light-on-primary-container dark:text-dark-on-primary-container',
  },
  report: {
    icon: 'bar_chart',
    bg: 'bg-light-secondary-container dark:bg-dark-secondary-container',
    text: 'text-light-on-secondary-container dark:text-dark-on-secondary-container',
  },
  goal: {
    icon: 'savings',
    bg: 'bg-light-tertiary-container dark:bg-dark-tertiary-container',
    text: 'text-light-on-tertiary-container dark:text-dark-on-tertiary-container',
  },
  system: {
    icon: 'info',
    bg: 'bg-light-surface-container-low dark:bg-dark-surface-container',
    text: 'text-light-on-surface dark:text-dark-on-surface',
  },
};

export const NotificationsScreen: React.FC = () => {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    profile,
    updateProfile,
    goBack,
    showToast,
  } = useApp();

  const handleTogglePref = async (
    key: 'notifDaily' | 'notifBudget' | 'notifMonthly',
    value: boolean,
    label: string
  ) => {
    await updateProfile({ [key]: value });
    showToast(`${label} ${value ? 'enabled' : 'paused'}.`, 'info');
  };

  return (
    <AppShell activeNav="notifications">
      <PageHeader
        title="Notifications"
        onBack={goBack}
        rightSlot={
          unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="min-h-[38px] px-3 py-1.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-sm hover:opacity-85 transition-opacity whitespace-nowrap"
            >
              Mark all read
            </button>
          ) : null
        }
      />

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Notification Preferences */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Preferences
          </h2>
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40">
            <label className="px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer min-h-[64px]">
              <div>
                <span className="font-label text-label-lg text-light-on-surface dark:text-white block">
                  Daily Expense Reminders
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Gentle ping at 9:00 PM IST
                </span>
              </div>
              <input
                type="checkbox"
                checked={profile.notifDaily}
                onChange={(e) => handleTogglePref('notifDaily', e.target.checked, 'Daily reminders')}
                className="w-5 h-5 rounded accent-teal cursor-pointer shrink-0"
              />
            </label>

            <label className="px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer min-h-[64px]">
              <div>
                <span className="font-label text-label-lg text-light-on-surface dark:text-white block">
                  Budget Alerts
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Warn at 80% and 100% of limit
                </span>
              </div>
              <input
                type="checkbox"
                checked={profile.notifBudget}
                onChange={(e) => handleTogglePref('notifBudget', e.target.checked, 'Budget alerts')}
                className="w-5 h-5 rounded accent-teal cursor-pointer shrink-0"
              />
            </label>

            <label className="px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer min-h-[64px]">
              <div>
                <span className="font-label text-label-lg text-light-on-surface dark:text-white block">
                  Monthly Reports
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Summary on the 1st of every month
                </span>
              </div>
              <input
                type="checkbox"
                checked={profile.notifMonthly}
                onChange={(e) => handleTogglePref('notifMonthly', e.target.checked, 'Monthly reports')}
                className="w-5 h-5 rounded accent-teal cursor-pointer shrink-0"
              />
            </label>
          </div>
        </section>

        {/* Recent Alerts */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Recent Alerts
            </h2>
            {unreadCount > 0 && (
              <span className="font-label text-label-sm text-warning dark:text-amber tabular-nums">
                {unreadCount} unread
              </span>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/50 dark:border-dark-outline-variant/50 text-center flex flex-col items-center gap-2">
              <span className="w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container inline-flex items-center justify-center">
                <Icon name="notifications_off" className="text-[24px]" />
              </span>
              <p className="font-title text-title-md text-light-on-surface dark:text-white">
                You are all caught up
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                New budget alerts and monthly report reminders will appear here.
              </p>
            </div>
          ) : (
            <ul className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm border border-light-outline-variant/50 dark:border-dark-outline-variant/50 divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40 overflow-hidden">
              {notifications.map((item) => {
                const style = NOTIF_STYLE[item.type] || NOTIF_STYLE.system;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id, !item.read)}
                      className={`w-full text-left px-4 py-3.5 flex items-start gap-3.5 transition-colors hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/40 ${
                        !item.read
                          ? 'bg-light-primary-container/25 dark:bg-dark-primary-container/20'
                          : ''
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full ${style.bg} ${style.text} inline-flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        <Icon name={style.icon} className="text-[18px]" />
                      </span>
                      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-lg text-light-on-surface dark:text-white truncate">
                            {item.title}
                          </span>
                          {!item.read && (
                            <span
                              aria-label="Unread"
                              className="w-2 h-2 rounded-full bg-teal shrink-0"
                            />
                          )}
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.body}
                        </p>
                        <span className="font-body text-body-sm text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80 tabular-nums mt-0.5">
                          {item.timestampLabel}
                        </span>
                      </div>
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
