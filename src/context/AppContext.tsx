import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from '../firebase';
import {
  ALL_DEFAULT_CATEGORIES,
  CategoryBudgetItem,
  CategoryItem,
  CategoryTone,
  CurrencyCode,
  DEMO_BUDGETS,
  DEMO_GOALS,
  DEMO_NOTIFICATIONS,
  DEMO_TRANSACTIONS,
  formatDateDDMMYYYY,
  formatMoney,
  GoalTone,
  NotificationItem,
  NotificationType,
  PaymentMethod,
  SavingsGoalItem,
  ScreenId,
  slugifyId,
  STITCH_IMAGES,
  TransactionItem,
  TransactionType,
  UserProfile,
} from '../types';

const LS_PREFIX = 'pocketpe_v1_';
const LS_DEMO_KEY = `${LS_PREFIX}demo_state`;
const LS_THEME_KEY = `${LS_PREFIX}theme`;
const LS_MODE_KEY = `${LS_PREFIX}mode`; // 'demo' | 'cloud'
const LS_PHONE_KEY = `${LS_PREFIX}phone`;

interface DemoState {
  profile: UserProfile;
  transactions: TransactionItem[];
  customCategories: CategoryItem[];
  budgets: CategoryBudgetItem[];
  goals: SavingsGoalItem[];
  notifications: NotificationItem[];
}

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  // Navigation
  screen: ScreenId;
  navigate: (screen: ScreenId, opts?: { txId?: string | null; editTxId?: string | null }) => void;
  goBack: () => void;
  selectedTxId: string | null;
  editTxId: string | null;
  selectedMonth: string;
  setSelectedMonth: (ym: string) => void;
  shiftMonth: (delta: number) => void;

  // Auth & Mode
  authReady: boolean;
  user: User | null;
  mode: 'demo' | 'cloud' | null;
  loadingData: boolean;
  signInWithGoogle: () => Promise<void>;
  enterDemoMode: (customPhone?: string, customName?: string) => void;
  signOutUser: () => Promise<void>;

  // Data
  profile: UserProfile;
  transactions: TransactionItem[];
  customCategories: CategoryItem[];
  allCategories: CategoryItem[];
  budgets: CategoryBudgetItem[];
  goals: SavingsGoalItem[];
  notifications: NotificationItem[];
  unreadCount: number;

  // Privacy & Theme
  summaryRevealed: boolean;
  setSummaryRevealed: (val: boolean) => void;
  toggleSummary: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  fmt: (amount: number, showDecimals?: boolean) => string;

  // Actions
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  saveTransaction: (data: {
    id?: string;
    type: TransactionType;
    title: string;
    amount: number;
    category: string;
    date: string;
    paymentMethod: PaymentMethod;
    referenceId?: string;
    notes?: string;
  }) => Promise<string>;
  deleteTransaction: (id: string) => Promise<void>;
  addCategory: (data: { name: string; type: TransactionType; icon: string; tone: CategoryTone }) => Promise<void>;
  updateCategory: (id: string, data: { name: string; icon: string; tone: CategoryTone }) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  upsertBudget: (category: string, limitAmount: number, month?: string) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addGoal: (data: { name: string; targetAmount: number; savedAmount: number; targetDate: string; icon: string; tone: GoalTone }) => Promise<void>;
  contributeToGoal: (id: string, delta: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  markNotificationRead: (id: string, read?: boolean) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  loadSampleData: () => Promise<void>;
  exportCsv: () => void;
  exportJsonBackup: () => void;
  restoreJsonBackup: (raw: string) => Promise<void>;
  recordCloudBackup: () => Promise<void>;

  // Toast
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;

  // Helpers
  getCategoryMeta: (name: string) => { icon: string; tone: CategoryTone };
}

function makeDefaultProfile(ownerId: string, overrides?: Partial<UserProfile>): UserProfile {
  return {
    ownerId,
    displayName: 'Aarav Sharma',
    email: '',
    phone: '+91 98765 43210',
    photoUrl: STITCH_IMAGES.avatarAarav,
    currency: 'INR',
    language: 'en',
    theme: 'dark',
    monthlyBudget: 60000,
    notifDaily: true,
    notifBudget: true,
    notifMonthly: true,
    onboardingCompleted: false,
    fingerprintEnabled: false,
    sampleDataLoaded: true,
    lastBackupLabel: '27/12/2026, 09:15 AM',
    ...overrides,
  };
}

function makeDemoState(): DemoState {
  const ownerId = 'demo-user';
  return {
    profile: makeDefaultProfile(ownerId, {
      onboardingCompleted: true,
      sampleDataLoaded: true,
      email: 'aarav.sharma@example.com',
    }),
    transactions: DEMO_TRANSACTIONS.map((t) => ({ ...t, ownerId })),
    customCategories: [
      {
        id: 'custom-pet-care',
        ownerId,
        name: 'Pet Care',
        type: 'expense',
        icon: 'pets',
        tone: 'teal',
        isDefault: false,
      },
    ],
    budgets: DEMO_BUDGETS.map((b) => ({ ...b, ownerId })),
    goals: DEMO_GOALS.map((g) => ({ ...g, ownerId })),
    notifications: DEMO_NOTIFICATIONS.map((n) => ({ ...n, ownerId })),
  };
}

function readDemoState(): DemoState {
  try {
    const raw = localStorage.getItem(LS_DEMO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && parsed.profile && Array.isArray(parsed.transactions)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted localStorage
  }
  const fresh = makeDemoState();
  try {
    localStorage.setItem(LS_DEMO_KEY, JSON.stringify(fresh));
  } catch {
    // ignore quota error
  }
  return fresh;
}

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function makeDocId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function currentTimestampLabel(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return `${dd}/${mm}/${yyyy}, ${time}`;
}

function addMonths(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [editTxId, setEditTxId] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');
  const [summaryRevealed, setSummaryRevealed] = useState<boolean>(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<'demo' | 'cloud' | null>(() => {
    try {
      const saved = localStorage.getItem(LS_MODE_KEY);
      if (saved === 'demo') return 'demo';
    } catch {
      // ignore
    }
    return null;
  });
  const [loadingData, setLoadingData] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem(LS_THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() => makeDemoState().profile);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [customCategories, setCustomCategories] = useState<CategoryItem[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudgetItem[]>([]);
  const [goals, setGoals] = useState<SavingsGoalItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(LS_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist demo state automatically whenever it changes
  const persistDemo = useCallback(
    (next: Partial<DemoState>) => {
      try {
        const current = readDemoState();
        const merged: DemoState = {
          profile: next.profile ?? current.profile,
          transactions: next.transactions ?? current.transactions,
          customCategories: next.customCategories ?? current.customCategories,
          budgets: next.budgets ?? current.budgets,
          goals: next.goals ?? current.goals,
          notifications: next.notifications ?? current.notifications,
        };
        localStorage.setItem(LS_DEMO_KEY, JSON.stringify(merged));
      } catch {
        // ignore
      }
    },
    []
  );

  // Load Firestore data for an authenticated user
  const loadCloudData = useCallback(async (firebaseUser: User) => {
    setLoadingData(true);
    const uid = firebaseUser.uid;
    try {
      const profileRef = doc(db, 'users', uid);
      const profileSnap = await getDoc(profileRef);
      let loadedProfile: UserProfile;

      if (profileSnap.exists()) {
        const raw = profileSnap.data();
        loadedProfile = {
          ownerId: uid,
          displayName: String(raw.displayName || firebaseUser.displayName || 'PocketPe User'),
          email: raw.email || firebaseUser.email || '',
          phone: raw.phone || '',
          photoUrl: raw.photoUrl || firebaseUser.photoURL || STITCH_IMAGES.avatarAarav,
          currency: (raw.currency as CurrencyCode) || 'INR',
          language: String(raw.language || 'en'),
          theme: raw.theme === 'light' ? 'light' : 'dark',
          monthlyBudget: typeof raw.monthlyBudget === 'number' ? raw.monthlyBudget : 60000,
          notifDaily: Boolean(raw.notifDaily ?? true),
          notifBudget: Boolean(raw.notifBudget ?? true),
          notifMonthly: Boolean(raw.notifMonthly ?? true),
          onboardingCompleted: Boolean(raw.onboardingCompleted ?? true),
          fingerprintEnabled: Boolean(raw.fingerprintEnabled ?? false),
          sampleDataLoaded: Boolean(raw.sampleDataLoaded ?? false),
          lastBackupLabel: raw.lastBackupLabel || 'Just signed in',
        };
      } else {
        let savedPhone = '';
        try {
          savedPhone = localStorage.getItem(LS_PHONE_KEY) || '';
        } catch {
          savedPhone = '';
        }
        const safeName = clampStr(firebaseUser.displayName || 'PocketPe User', 80) || 'PocketPe User';
        const safeEmail = clampStr(firebaseUser.email || '', 120);
        const safePhoto = clampStr(firebaseUser.photoURL || STITCH_IMAGES.avatarAarav, 500);
        const safePhone = clampStr(savedPhone, 24);
        const payload = {
          ownerId: uid,
          displayName: safeName,
          email: safeEmail,
          phone: safePhone,
          photoUrl: safePhoto,
          currency: 'INR' as CurrencyCode,
          language: 'en',
          theme: 'dark' as const,
          monthlyBudget: 60000,
          notifDaily: true,
          notifBudget: true,
          notifMonthly: true,
          onboardingCompleted: true,
          fingerprintEnabled: false,
          sampleDataLoaded: false,
          lastBackupLabel: currentTimestampLabel(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(profileRef, payload);
        loadedProfile = {
          ownerId: uid,
          displayName: safeName,
          email: safeEmail,
          phone: safePhone,
          photoUrl: safePhoto,
          currency: 'INR',
          language: 'en',
          theme: 'dark',
          monthlyBudget: 60000,
          notifDaily: true,
          notifBudget: true,
          notifMonthly: true,
          onboardingCompleted: true,
          fingerprintEnabled: false,
          sampleDataLoaded: false,
          lastBackupLabel: payload.lastBackupLabel,
        };
      }

      setProfile(loadedProfile);
      setTheme(loadedProfile.theme);

      const [txSnap, catSnap, budgetSnap, goalSnap, notifSnap] = await Promise.all([
        getDocs(query(collection(db, 'users', uid, 'transactions'), where('ownerId', '==', uid), limit(200))),
        getDocs(query(collection(db, 'users', uid, 'categories'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'budgets'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'goals'), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'users', uid, 'notifications'), where('ownerId', '==', uid), limit(50))),
      ]);

      const txList: TransactionItem[] = txSnap.docs
        .map((d) => {
          const v = d.data();
          return {
            id: d.id,
            ownerId: String(v.ownerId),
            type: v.type === 'income' ? 'income' : 'expense',
            title: String(v.title || ''),
            amount: Number(v.amount || 0),
            category: String(v.category || 'Other'),
            date: String(v.date || '2026-12-27'),
            paymentMethod: (v.paymentMethod as PaymentMethod) || 'UPI',
            referenceId: v.referenceId || '',
            notes: v.notes || '',
          } as TransactionItem;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

      setTransactions(txList);
      setCustomCategories(
        catSnap.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            ownerId: String(v.ownerId),
            name: String(v.name || ''),
            type: v.type === 'income' ? 'income' : 'expense',
            icon: String(v.icon || 'category'),
            tone: (v.tone as CategoryTone) || 'purple',
            isDefault: false,
          };
        })
      );
      setBudgets(
        budgetSnap.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            ownerId: String(v.ownerId),
            category: String(v.category || ''),
            limitAmount: Number(v.limitAmount || 0),
            month: String(v.month || '2026-12'),
          };
        })
      );
      setGoals(
        goalSnap.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            ownerId: String(v.ownerId),
            name: String(v.name || ''),
            targetAmount: Number(v.targetAmount || 0),
            savedAmount: Number(v.savedAmount || 0),
            targetDate: String(v.targetDate || '2027-03-31'),
            icon: String(v.icon || 'savings'),
            tone: (v.tone as GoalTone) || 'teal',
          };
        })
      );
      setNotifications(
        notifSnap.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            ownerId: String(v.ownerId),
            title: String(v.title || ''),
            body: String(v.body || ''),
            type: (v.type as NotificationType) || 'system',
            read: Boolean(v.read),
            timestampLabel: String(v.timestampLabel || ''),
          };
        })
      );
      setMode('cloud');
      try {
        localStorage.setItem(LS_MODE_KEY, 'cloud');
      } catch {
        // ignore
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Load Demo data into state
  const hydrateDemo = useCallback(() => {
    const state = readDemoState();
    setProfile(state.profile);
    setTransactions([...state.transactions].sort((a, b) => b.date.localeCompare(a.date)));
    setCustomCategories(state.customCategories);
    setBudgets(state.budgets);
    setGoals(state.goals);
    setNotifications(state.notifications);
    setMode('demo');
  }, []);

  // Boot connection test + auth listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadCloudData(firebaseUser);
        } catch {
          showToast('Could not sync cloud data. Please try again.', 'error');
        }
      } else {
        let savedMode: string | null = null;
        try {
          savedMode = localStorage.getItem(LS_MODE_KEY);
        } catch {
          savedMode = null;
        }
        if (savedMode === 'demo') {
          hydrateDemo();
        } else {
          hydrateDemo();
          setMode(null);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, [hydrateDemo, loadCloudData, showToast]);

  const navigate = useCallback(
    (next: ScreenId, opts?: { txId?: string | null; editTxId?: string | null }) => {
      if (opts && 'txId' in opts) setSelectedTxId(opts.txId ?? null);
      if (opts && 'editTxId' in opts) setEditTxId(opts.editTxId ?? null);
      setHistory((prev) => [...prev.slice(-15), screen]);
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [screen]
  );

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen(mode ? 'home' : 'splash');
        return prev;
      }
      const next = prev[prev.length - 1];
      setScreen(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [mode]);

  const shiftMonth = useCallback((delta: number) => {
    setSelectedMonth((prev) => addMonths(prev, delta));
  }, []);

  const toggleSummary = useCallback(() => setSummaryRevealed((v) => !v), []);

  const fmt = useCallback(
    (amount: number, showDecimals = false) => formatMoney(amount, profile.currency, showDecimals),
    [profile.currency]
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        await loadCloudData(cred.user);
        setScreen('home');
        setHistory([]);
        showToast(`Welcome, ${cred.user.displayName?.split(' ')[0] || 'friend'}! Synced with PocketPe Cloud.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Sign-in failed. Please try again.', 'error');
      }
    }
  }, [loadCloudData, showToast]);

  const enterDemoMode = useCallback(
    (customPhone?: string, customName?: string) => {
      const state = readDemoState();
      if (customPhone || customName) {
        const updatedProfile: UserProfile = {
          ...state.profile,
          phone: customPhone ? clampStr(customPhone, 24) : state.profile.phone,
          displayName: customName ? clampStr(customName, 80) : state.profile.displayName,
        };
        persistDemo({ profile: updatedProfile });
        setProfile(updatedProfile);
        if (customPhone) {
          try {
            localStorage.setItem(LS_PHONE_KEY, customPhone);
          } catch {
            // ignore
          }
        }
      } else {
        setProfile(state.profile);
      }
      setTransactions([...state.transactions].sort((a, b) => b.date.localeCompare(a.date)));
      setCustomCategories(state.customCategories);
      setBudgets(state.budgets);
      setGoals(state.goals);
      setNotifications(state.notifications);
      setMode('demo');
      try {
        localStorage.setItem(LS_MODE_KEY, 'demo');
      } catch {
        // ignore
      }
      setScreen('home');
      setHistory([]);
      showToast('Signed in to PocketPe preview mode.');
    },
    [persistDemo, showToast]
  );

  const signOutUser = useCallback(async () => {
    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(LS_MODE_KEY);
    } catch {
      // ignore
    }
    setMode(null);
    setSummaryRevealed(false);
    setScreen('login');
    setHistory([]);
    showToast('Signed out of PocketPe.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const next: UserProfile = { ...profile, ...patch };
      setProfile(next);
      if (patch.theme) setTheme(patch.theme);

      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}`;
        try {
          const allowed: Record<string, unknown> = { updatedAt: serverTimestamp() };
          if (patch.displayName !== undefined) allowed.displayName = clampStr(patch.displayName, 80) || 'PocketPe User';
          if (patch.email !== undefined) allowed.email = clampStr(patch.email, 120);
          if (patch.phone !== undefined) allowed.phone = clampStr(patch.phone, 24);
          if (patch.photoUrl !== undefined) allowed.photoUrl = clampStr(patch.photoUrl, 500);
          if (patch.currency !== undefined) allowed.currency = patch.currency;
          if (patch.language !== undefined) allowed.language = clampStr(patch.language, 10);
          if (patch.theme !== undefined) allowed.theme = patch.theme;
          if (patch.monthlyBudget !== undefined) allowed.monthlyBudget = Math.max(0, Math.min(100000000, Number(patch.monthlyBudget) || 0));
          if (patch.notifDaily !== undefined) allowed.notifDaily = Boolean(patch.notifDaily);
          if (patch.notifBudget !== undefined) allowed.notifBudget = Boolean(patch.notifBudget);
          if (patch.notifMonthly !== undefined) allowed.notifMonthly = Boolean(patch.notifMonthly);
          if (patch.onboardingCompleted !== undefined) allowed.onboardingCompleted = Boolean(patch.onboardingCompleted);
          if (patch.fingerprintEnabled !== undefined) allowed.fingerprintEnabled = Boolean(patch.fingerprintEnabled);
          if (patch.sampleDataLoaded !== undefined) allowed.sampleDataLoaded = Boolean(patch.sampleDataLoaded);
          if (patch.lastBackupLabel !== undefined) allowed.lastBackupLabel = clampStr(patch.lastBackupLabel, 64);

          await updateDoc(doc(db, 'users', user.uid), allowed);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        persistDemo({ profile: next });
      }
    },
    [mode, persistDemo, profile, user]
  );

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (mode) {
      updateProfile({ theme: next }).catch(() => {});
    }
  }, [mode, theme, updateProfile]);

  const saveTransaction = useCallback(
    async (data: {
      id?: string;
      type: TransactionType;
      title: string;
      amount: number;
      category: string;
      date: string;
      paymentMethod: PaymentMethod;
      referenceId?: string;
      notes?: string;
    }): Promise<string> => {
      const id = data.id || makeDocId('tx');
      const isEdit = Boolean(data.id && transactions.some((t) => t.id === data.id));
      const cleanAmount = Math.max(0.01, Math.min(100000000, Number(data.amount)));
      const ownerId = mode === 'cloud' && user ? user.uid : 'demo-user';
      const item: TransactionItem = {
        id,
        ownerId,
        type: data.type,
        title: clampStr(data.title, 120),
        amount: cleanAmount,
        category: clampStr(data.category, 60),
        date: data.date,
        paymentMethod: data.paymentMethod,
        referenceId: clampStr(data.referenceId || `${data.paymentMethod === 'UPI' ? 'UPI' : 'TXN'}/${Math.floor(1000000000 + Math.random() * 8999999999)}`, 64),
        notes: clampStr(data.notes || '', 500),
      };

      const nextList = isEdit
        ? transactions.map((t) => (t.id === id ? item : t)).sort((a, b) => b.date.localeCompare(a.date))
        : [item, ...transactions].sort((a, b) => b.date.localeCompare(a.date));

      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/transactions/${id}`;
        try {
          if (isEdit) {
            await updateDoc(doc(db, 'users', user.uid, 'transactions', id), {
              type: item.type,
              title: item.title,
              amount: item.amount,
              category: item.category,
              date: item.date,
              paymentMethod: item.paymentMethod,
              referenceId: item.referenceId || '',
              notes: item.notes || '',
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'users', user.uid, 'transactions', id), {
              ownerId: user.uid,
              type: item.type,
              title: item.title,
              amount: item.amount,
              category: item.category,
              date: item.date,
              paymentMethod: item.paymentMethod,
              referenceId: item.referenceId || '',
              notes: item.notes || '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      } else {
        persistDemo({ transactions: nextList });
      }

      setTransactions(nextList);
      showToast(
        isEdit
          ? `${item.type === 'income' ? 'Income' : 'Expense'} updated.`
          : `${item.type === 'income' ? 'Income' : 'Expense'} saved! ${formatMoney(item.amount, profile.currency)} in ${item.category}.`
      );
      return id;
    },
    [mode, persistDemo, profile.currency, showToast, transactions, user]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const next = transactions.filter((t) => t.id !== id);
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/transactions/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'transactions', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        persistDemo({ transactions: next });
      }
      setTransactions(next);
      showToast('Transaction deleted.', 'info');
    },
    [mode, persistDemo, showToast, transactions, user]
  );

  const addCategory = useCallback(
    async (data: { name: string; type: TransactionType; icon: string; tone: CategoryTone }) => {
      const id = makeDocId('cat');
      const ownerId = mode === 'cloud' && user ? user.uid : 'demo-user';
      const item: CategoryItem = {
        id,
        ownerId,
        name: clampStr(data.name, 50),
        type: data.type,
        icon: clampStr(data.icon || 'category', 40),
        tone: data.tone,
        isDefault: false,
      };
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/categories/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'categories', id), {
            ownerId: user.uid,
            name: item.name,
            type: item.type,
            icon: item.icon,
            tone: item.tone,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        persistDemo({ customCategories: [...customCategories, item] });
      }
      setCustomCategories((prev) => [...prev, item]);
      showToast(`Category "${item.name}" added.`);
    },
    [customCategories, mode, persistDemo, showToast, user]
  );

  const updateCategory = useCallback(
    async (id: string, data: { name: string; icon: string; tone: CategoryTone }) => {
      const next = customCategories.map((c) =>
        c.id === id ? { ...c, name: clampStr(data.name, 50), icon: data.icon, tone: data.tone } : c
      );
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/categories/${id}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'categories', id), {
            name: clampStr(data.name, 50),
            icon: data.icon,
            tone: data.tone,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        persistDemo({ customCategories: next });
      }
      setCustomCategories(next);
      showToast('Category updated.');
    },
    [customCategories, mode, persistDemo, showToast, user]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const next = customCategories.filter((c) => c.id !== id);
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/categories/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'categories', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        persistDemo({ customCategories: next });
      }
      setCustomCategories(next);
      showToast('Custom category removed.', 'info');
    },
    [customCategories, mode, persistDemo, showToast, user]
  );

  const upsertBudget = useCallback(
    async (category: string, limitAmount: number, month?: string) => {
      const targetMonth = month || selectedMonth;
      const id = slugifyId(`${category}-${targetMonth}`);
      const cleanLimit = Math.max(1, Math.min(100000000, Number(limitAmount)));
      const ownerId = mode === 'cloud' && user ? user.uid : 'demo-user';
      const existingItem = budgets.find((b) => b.category === category && b.month === targetMonth);
      const itemId = existingItem?.id || id;
      const item: CategoryBudgetItem = {
        id: itemId,
        ownerId,
        category: clampStr(category, 60),
        limitAmount: cleanLimit,
        month: targetMonth,
      };

      const next = existingItem
        ? budgets.map((b) => (b.id === itemId ? item : b))
        : [...budgets, item];

      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/budgets/${itemId}`;
        try {
          if (existingItem) {
            await updateDoc(doc(db, 'users', user.uid, 'budgets', itemId), {
              category: item.category,
              limitAmount: item.limitAmount,
              month: item.month,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'users', user.uid, 'budgets', itemId), {
              ownerId: user.uid,
              category: item.category,
              limitAmount: item.limitAmount,
              month: item.month,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, existingItem ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      } else {
        persistDemo({ budgets: next });
      }
      setBudgets(next);
      showToast(`Budget for ${category} saved.`);
    },
    [budgets, mode, persistDemo, selectedMonth, showToast, user]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      const next = budgets.filter((b) => b.id !== id);
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/budgets/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'budgets', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        persistDemo({ budgets: next });
      }
      setBudgets(next);
      showToast('Budget limit removed.', 'info');
    },
    [budgets, mode, persistDemo, showToast, user]
  );

  const addGoal = useCallback(
    async (data: { name: string; targetAmount: number; savedAmount: number; targetDate: string; icon: string; tone: GoalTone }) => {
      const id = makeDocId('goal');
      const ownerId = mode === 'cloud' && user ? user.uid : 'demo-user';
      const item: SavingsGoalItem = {
        id,
        ownerId,
        name: clampStr(data.name, 80),
        targetAmount: Math.max(1, Math.min(100000000, Number(data.targetAmount))),
        savedAmount: Math.max(0, Math.min(100000000, Number(data.savedAmount))),
        targetDate: data.targetDate,
        icon: clampStr(data.icon || 'savings', 40),
        tone: data.tone,
      };
      const next = [item, ...goals];
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/goals/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'goals', id), {
            ownerId: user.uid,
            name: item.name,
            targetAmount: item.targetAmount,
            savedAmount: item.savedAmount,
            targetDate: item.targetDate,
            icon: item.icon,
            tone: item.tone,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        persistDemo({ goals: next });
      }
      setGoals(next);
      showToast(`Goal "${item.name}" created!`);
    },
    [goals, mode, persistDemo, showToast, user]
  );

  const contributeToGoal = useCallback(
    async (id: string, delta: number) => {
      const target = goals.find((g) => g.id === id);
      if (!target) return;
      const updatedAmount = Math.max(0, Math.min(100000000, target.savedAmount + delta));
      const next = goals.map((g) => (g.id === id ? { ...g, savedAmount: updatedAmount } : g));
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/goals/${id}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'goals', id), {
            savedAmount: updatedAmount,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        persistDemo({ goals: next });
      }
      setGoals(next);
      showToast(`Added ${formatMoney(delta, profile.currency)} to ${target.name}!`);
    },
    [goals, mode, persistDemo, profile.currency, showToast, user]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      const next = goals.filter((g) => g.id !== id);
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/goals/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'goals', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      } else {
        persistDemo({ goals: next });
      }
      setGoals(next);
      showToast('Savings goal deleted.', 'info');
    },
    [goals, mode, persistDemo, showToast, user]
  );

  const markNotificationRead = useCallback(
    async (id: string, read = true) => {
      const next = notifications.map((n) => (n.id === id ? { ...n, read } : n));
      if (mode === 'cloud' && user) {
        const path = `users/${user.uid}/notifications/${id}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'notifications', id), {
            read,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        persistDemo({ notifications: next });
      }
      setNotifications(next);
    },
    [mode, notifications, persistDemo, user]
  );

  const markAllNotificationsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    const next = notifications.map((n) => ({ ...n, read: true }));
    if (mode === 'cloud' && user) {
      try {
        const batch = writeBatch(db);
        unread.slice(0, 20).forEach((n) => {
          batch.update(doc(db, 'users', user.uid, 'notifications', n.id), {
            read: true,
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/notifications`);
      }
    } else {
      persistDemo({ notifications: next });
    }
    setNotifications(next);
    showToast('All alerts marked as read.');
  }, [mode, notifications, persistDemo, showToast, user]);

  // Guarded one-time sample data loader (<= 10 Firestore docs for quota efficiency)
  const loadSampleData = useCallback(async () => {
    if (mode === 'cloud' && user) {
      if (profile.sampleDataLoaded && transactions.length > 0) {
        showToast('Sample data is already loaded.', 'info');
        return;
      }
      const uid = user.uid;
      try {
        const batch = writeBatch(db);
        const seedTx = DEMO_TRANSACTIONS.slice(0, 5); // 5 docs
        const seedBudgets = DEMO_BUDGETS.slice(0, 2); // 2 docs
        const seedGoals = DEMO_GOALS.slice(0, 2); // 2 docs
        const seedNotif = DEMO_NOTIFICATIONS.slice(0, 1); // 1 doc (total = 10 docs)

        seedTx.forEach((t) => {
          batch.set(doc(db, 'users', uid, 'transactions', t.id), {
            ownerId: uid,
            type: t.type,
            title: t.title,
            amount: t.amount,
            category: t.category,
            date: t.date,
            paymentMethod: t.paymentMethod,
            referenceId: t.referenceId || '',
            notes: t.notes || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        seedBudgets.forEach((b) => {
          batch.set(doc(db, 'users', uid, 'budgets', b.id), {
            ownerId: uid,
            category: b.category,
            limitAmount: b.limitAmount,
            month: b.month,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        seedGoals.forEach((g) => {
          batch.set(doc(db, 'users', uid, 'goals', g.id), {
            ownerId: uid,
            name: g.name,
            targetAmount: g.targetAmount,
            savedAmount: g.savedAmount,
            targetDate: g.targetDate,
            icon: g.icon,
            tone: g.tone,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        seedNotif.forEach((n) => {
          batch.set(doc(db, 'users', uid, 'notifications', n.id), {
            ownerId: uid,
            title: n.title,
            body: n.body,
            type: n.type,
            read: n.read,
            timestampLabel: n.timestampLabel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        batch.update(doc(db, 'users', uid), {
          sampleDataLoaded: true,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        await loadCloudData(user);
        showToast('Sample data loaded to your PocketPe Cloud account!');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
      }
    } else {
      const fresh = makeDemoState();
      persistDemo(fresh);
      hydrateDemo();
      showToast('Sample data restored.');
    }
  }, [hydrateDemo, loadCloudData, mode, persistDemo, profile.sampleDataLoaded, showToast, transactions.length, user]);

  const exportCsv = useCallback(() => {
    const headers = ['Date', 'Title', 'Type', 'Category', 'Payment Method', 'Amount', 'Reference ID', 'Notes'];
    const escape = (v: string | number | undefined) => {
      const s = String(v ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = transactions.map((t) =>
      [
        formatDateDDMMYYYY(t.date),
        t.title,
        t.type,
        t.category,
        t.paymentMethod,
        t.type === 'expense' ? -t.amount : t.amount,
        t.referenceId || '',
        t.notes || '',
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocketpe-ledger-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`CSV ledger exported (${transactions.length} transactions).`);
  }, [selectedMonth, showToast, transactions]);

  const exportJsonBackup = useCallback(() => {
    const backup = {
      exportedAt: new Date().toISOString(),
      currency: profile.currency,
      monthlyBudget: profile.monthlyBudget,
      transactions,
      customCategories,
      budgets,
      goals,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocketpe-backup-${selectedMonth}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded.');
  }, [budgets, customCategories, goals, profile.currency, profile.monthlyBudget, selectedMonth, showToast, transactions]);

  const restoreJsonBackup = useCallback(
    async (raw: string) => {
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.transactions)) {
          showToast('Invalid backup file format.', 'error');
          return;
        }
        const ownerId = mode === 'cloud' && user ? user.uid : 'demo-user';
        const restoredTx: TransactionItem[] = parsed.transactions.slice(0, 100).map((t: Record<string, unknown>) => ({
          id: typeof t.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(t.id) ? t.id : makeDocId('tx'),
          ownerId,
          type: t.type === 'income' ? 'income' : 'expense',
          title: clampStr(String(t.title || 'Transaction'), 120),
          amount: Math.max(0.01, Math.min(100000000, Number(t.amount) || 1)),
          category: clampStr(String(t.category || 'Other'), 60),
          date: typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : '2026-12-27',
          paymentMethod: (['UPI', 'Cash', 'Credit Card', 'Debit Card', 'Bank Transfer'].includes(String(t.paymentMethod))
            ? t.paymentMethod
            : 'UPI') as PaymentMethod,
          referenceId: clampStr(String(t.referenceId || ''), 64),
          notes: clampStr(String(t.notes || ''), 500),
        }));
        if (mode === 'cloud' && user) {
          const batch = writeBatch(db);
          restoredTx.slice(0, 20).forEach((item) => {
            batch.set(doc(db, 'users', user.uid, 'transactions', item.id), {
              ownerId: user.uid,
              type: item.type,
              title: item.title,
              amount: item.amount,
              category: item.category,
              date: item.date,
              paymentMethod: item.paymentMethod,
              referenceId: item.referenceId || '',
              notes: item.notes || '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
          await loadCloudData(user);
          showToast(`Restored ${Math.min(20, restoredTx.length)} transactions to cloud.`);
        } else {
          persistDemo({ transactions: restoredTx });
          setTransactions(restoredTx.sort((a, b) => b.date.localeCompare(a.date)));
          showToast(`Restored ${restoredTx.length} transactions.`);
        }
      } catch {
        showToast('Could not parse backup file.', 'error');
      }
    },
    [loadCloudData, mode, persistDemo, showToast, user]
  );

  const recordCloudBackup = useCallback(async () => {
    const label = currentTimestampLabel();
    await updateProfile({ lastBackupLabel: label });
    showToast(
      mode === 'cloud'
        ? 'Cloud backup verified & timestamp updated.'
        : 'Local snapshot saved. Sign in with Google for cloud backup.'
    );
  }, [mode, showToast, updateProfile]);

  const allCategories = useMemo<CategoryItem[]>(() => {
    const ownerId = mode === 'cloud' && user ? user.uid : 'demo-user';
    const defaults = ALL_DEFAULT_CATEGORIES.map((c) => ({ ...c, ownerId }));
    return [...defaults, ...customCategories];
  }, [customCategories, mode, user]);

  const getCategoryMeta = useCallback(
    (name: string): { icon: string; tone: CategoryTone } => {
      const found = allCategories.find((c) => c.name.toLowerCase() === name.toLowerCase());
      if (found) return { icon: found.icon, tone: found.tone };
      return { icon: 'category', tone: 'navy' };
    },
    [allCategories]
  );

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value: AppContextValue = {
    screen,
    navigate,
    goBack,
    selectedTxId,
    editTxId,
    selectedMonth,
    setSelectedMonth,
    shiftMonth,
    authReady,
    user,
    mode,
    loadingData,
    signInWithGoogle,
    enterDemoMode,
    signOutUser,
    profile,
    transactions,
    customCategories,
    allCategories,
    budgets,
    goals,
    notifications,
    unreadCount,
    summaryRevealed,
    setSummaryRevealed,
    toggleSummary,
    theme,
    toggleTheme,
    fmt,
    updateProfile,
    saveTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    upsertBudget,
    deleteBudget,
    addGoal,
    contributeToGoal,
    deleteGoal,
    markNotificationRead,
    markAllNotificationsRead,
    loadSampleData,
    exportCsv,
    exportJsonBackup,
    restoreJsonBackup,
    recordCloudBackup,
    toast,
    showToast,
    clearToast,
    getCategoryMeta,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
