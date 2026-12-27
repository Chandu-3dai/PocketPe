import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastBanner } from './components/UI';
import { AppProvider, useApp } from './context/AppContext';
import { AddTransactionScreen } from './screens/AddTransactionScreen';
import { LoginScreen, RegistrationScreen } from './screens/AuthScreens';
import { BudgetManagementScreen } from './screens/BudgetManagementScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { CategoryManagementScreen } from './screens/CategoryManagementScreen';
import { ExportBackupScreen } from './screens/ExportBackupScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileSettingsScreen } from './screens/ProfileSettingsScreen';
import { ReportsAnalyticsScreen } from './screens/ReportsAnalyticsScreen';
import { SavingsGoalsScreen } from './screens/SavingsGoalsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { TransactionDetailsScreen } from './screens/TransactionDetailsScreen';
import { TransactionsScreen } from './screens/TransactionsScreen';

const AppRouter: React.FC = () => {
  const { screen, editTxId } = useApp();

  switch (screen) {
    case 'splash':
      return <SplashScreen />;
    case 'onboarding':
      return <OnboardingScreen />;
    case 'login':
      return <LoginScreen />;
    case 'register':
      return <RegistrationScreen />;
    case 'home':
      return <HomeDashboardScreen />;
    case 'transactions':
      return <TransactionsScreen />;
    case 'add-expense':
      return <AddTransactionScreen key={`expense-${editTxId || 'new'}`} defaultType="expense" />;
    case 'add-income':
      return <AddTransactionScreen key={`income-${editTxId || 'new'}`} defaultType="income" />;
    case 'transaction-details':
      return <TransactionDetailsScreen />;
    case 'reports':
      return <ReportsAnalyticsScreen />;
    case 'categories':
      return <CategoryManagementScreen />;
    case 'budgets':
      return <BudgetManagementScreen />;
    case 'calendar':
      return <CalendarScreen />;
    case 'goals':
      return <SavingsGoalsScreen />;
    case 'export':
      return <ExportBackupScreen />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'profile':
      return <ProfileSettingsScreen />;
    default:
      return <HomeDashboardScreen />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
        <ToastBanner />
      </AppProvider>
    </ErrorBoundary>
  );
}
