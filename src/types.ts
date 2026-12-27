export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'register'
  | 'home'
  | 'transactions'
  | 'add-expense'
  | 'add-income'
  | 'transaction-details'
  | 'reports'
  | 'categories'
  | 'budgets'
  | 'calendar'
  | 'goals'
  | 'export'
  | 'notifications'
  | 'profile';

export type TransactionType = 'expense' | 'income';

export type PaymentMethod =
  | 'UPI'
  | 'Cash'
  | 'Credit Card'
  | 'Debit Card'
  | 'Bank Transfer';

export type CurrencyCode =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AED'
  | 'SGD'
  | 'JPY'
  | 'AUD'
  | 'CAD'
  | 'CHF';

export type CategoryTone = 'amber' | 'teal' | 'navy' | 'purple' | 'error' | 'success';
export type GoalTone = 'teal' | 'amber' | 'purple' | 'navy';
export type NotificationType = 'budget' | 'reminder' | 'report' | 'goal' | 'system';

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email?: string;
  phone?: string;
  photoUrl?: string;
  currency: CurrencyCode;
  language: string;
  theme: 'dark' | 'light';
  monthlyBudget: number;
  notifDaily: boolean;
  notifBudget: boolean;
  notifMonthly: boolean;
  onboardingCompleted: boolean;
  fingerprintEnabled: boolean;
  sampleDataLoaded: boolean;
  lastBackupLabel?: string;
}

export interface TransactionItem {
  id: string;
  ownerId: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  referenceId?: string;
  notes?: string;
}

export interface CategoryItem {
  id: string;
  ownerId: string;
  name: string;
  type: TransactionType;
  icon: string;
  tone: CategoryTone;
  isDefault?: boolean;
}

export interface CategoryBudgetItem {
  id: string;
  ownerId: string;
  category: string;
  limitAmount: number;
  month: string; // YYYY-MM
}

export interface SavingsGoalItem {
  id: string;
  ownerId: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // YYYY-MM-DD
  icon: string;
  tone: GoalTone;
}

export interface NotificationItem {
  id: string;
  ownerId: string;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  timestampLabel: string;
}

export const STITCH_IMAGES = {
  splashWallet:
    'https://lh3.googleusercontent.com/aida/ALJJyrBHI5LjjYPiW0X1AYkvbMFjilBB_q1v-rt1tCirJXucCjSPNIDUL9bObe7bMWHHfXRr4oAwgnhUm5AlVwOOONbeNPCfxJ8iBCuqHMAFCDUU9lhflWC3h1ZknBx9cY_2V9miGB_rHsS-8wfJ1QCcTBo16ZMGEtq-nvXqrBjaAi3_3nSZ2Po2nJRu1Q1J7g1PImfYsfmICa_eLw0VCLl5g0NxZjzXHuaDzau8p2rscUVeZO0A3A11',
  onboardingTrack:
    'https://lh3.googleusercontent.com/aida/ALJJyrBXxFeNk5vSA-tZzXeaES4HIPP_yElak_l11kV3eOhWyNpKH7zzQnIU0IQzxrYkR-IV9jljuGDTSSU6P_kFsuHD23bqEZ-Ps6JKE1xi8g_h_4BXkVt5AV7f86QJEJzw4wDySo_15YfBGXYsHhicZbu-Aa2zVLNzpuwB2Km67oL9U6mgOZGiQMtObaiI0rvlBicUKDA2EPuzIcoIrE_Fmf0MSQAYWwftggwn6kZB9vGlD5ssV6CQjN4_tJc',
  onboardingUnderstand:
    'https://lh3.googleusercontent.com/aida/ALJJyrCK7_sDS6FFt0XgpfcRQxxW_xh6GQORuor__h1hmyJF6ZK55QdKXg9Z7fY56x0Vw7NbSuNf9rJVyyEf1bau3YaGSKtGKhb5neIxaPEhJBs60WRsjoXZMG8UOoMpklUnjx4RzJNl_1I6YO2eN6y8VtJHxEamUGr_KTwoY_92Y3z-lwhLTwg0CRfXL6251SxBLQt-wBRahO-OwRdtTBg5BX2uWWScGjOLBcwaVC2xvdscA44NLOu3QWaBcIMcwQ9i',
  onboardingHabits:
    'https://lh3.googleusercontent.com/aida/ALJJyrCpFfOdDz7_s478it1dVDn7PlOmr5V4Q6aogFAVsJmQLGw91zyxTX0Amd-aCu01AFQgmLDPz84AOCCHVMvZVRSU3IN1QTIbUtmBeNtA0G2zRWG6ZIV1OVyWLBhCW72VFepSmJUKDpkrcOK0m7hBfzdD9lFT3dSKdv70fGOM62rc6wWEig1cFyKbszaS2iQ9eX2xk09n6NO_OQaA1tfl8Uw117b35kCUiNgZrUhcLLTlrMpWEP9qYXUiapQa',
  avatarAarav:
    'https://lh3.googleusercontent.com/aida/ALJJyrCBPq_DUCza4_sjQA3fTxZExSx4uqiuy6yw8ZDGZrEfjE4rVkcrDtkxMCVwuX50ejzobyc9obHE5NZg00YR_5JKMJoBvvRAsEdd8SSVv5JgHulgw5_B0J4SRFAiTJ4N_23YK9LDkWKG9VLb2BB4u_bl9Eq2jr95IjoU-_bWTGmk-TEiaeUHeiasuyfNWRFtoiv8-blmU73x3DcJSrZoANxYK-21m5ix-BTsQZvIMP8Gdbj49o5U',
};

export const CURRENCY_MAP: Record<CurrencyCode, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'د.إ',
  SGD: 'S$',
  JPY: '¥',
  AUD: 'A$',
  CAD: 'C$',
  CHF: 'Fr',
};

export const GREETINGS: Record<string, { label: string; greeting: string }> = {
  en: { label: 'English', greeting: 'Namaste,' },
  hi: { label: 'हिन्दी (Hindi)', greeting: 'नमस्ते,' },
  ta: { label: 'தமிழ் (Tamil)', greeting: 'வணக்கம்,' },
  te: { label: 'తెలుగు (Telugu)', greeting: 'నమస్కారం,' },
  kn: { label: 'ಕನ್ನಡ (Kannada)', greeting: 'ನಮಸ್ಕಾರ,' },
  ml: { label: 'മലയാളം (Malayalam)', greeting: 'നമസ്കാരം,' },
  bn: { label: 'বাংলা (Bengali)', greeting: 'নমস্কার,' },
  mr: { label: 'मराठी (Marathi)', greeting: 'नमस्कार,' },
  gu: { label: 'ગુજરાતી (Gujarati)', greeting: 'નમસ્તે,' },
  pa: { label: 'ਪੰਜਾਬੀ (Punjabi)', greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ,' },
  or: { label: 'ଓଡ଼ିଆ (Odia)', greeting: 'ନମସ୍କାର,' },
  es: { label: 'Español', greeting: 'Hola,' },
  fr: { label: 'Français', greeting: 'Bonjour,' },
  de: { label: 'Deutsch', greeting: 'Hallo,' },
  ar: { label: 'العربية', greeting: 'مرحبا,' },
  ja: { label: '日本語', greeting: 'こんにちは,' },
  zh: { label: '中文', greeting: '你好,' },
  pt: { label: 'Português', greeting: 'Olá,' },
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Cash',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
];

export const DEFAULT_EXPENSE_CATEGORIES: Omit<CategoryItem, 'ownerId'>[] = [
  { id: 'exp-food', name: 'Food & Dining', type: 'expense', icon: 'restaurant', tone: 'amber', isDefault: true },
  { id: 'exp-groceries', name: 'Groceries', type: 'expense', icon: 'shopping_basket', tone: 'teal', isDefault: true },
  { id: 'exp-transport', name: 'Transportation', type: 'expense', icon: 'directions_car', tone: 'navy', isDefault: true },
  { id: 'exp-shopping', name: 'Shopping', type: 'expense', icon: 'shopping_bag', tone: 'purple', isDefault: true },
  { id: 'exp-entertainment', name: 'Entertainment', type: 'expense', icon: 'movie', tone: 'error', isDefault: true },
  { id: 'exp-healthcare', name: 'Healthcare', type: 'expense', icon: 'medical_services', tone: 'teal', isDefault: true },
  { id: 'exp-education', name: 'Education', type: 'expense', icon: 'school', tone: 'navy', isDefault: true },
  { id: 'exp-bills', name: 'Bills', type: 'expense', icon: 'bolt', tone: 'purple', isDefault: true },
  { id: 'exp-rent', name: 'Rent', type: 'expense', icon: 'home', tone: 'amber', isDefault: true },
  { id: 'exp-travel', name: 'Travel', type: 'expense', icon: 'flight', tone: 'teal', isDefault: true },
  { id: 'exp-personal', name: 'Personal Care', type: 'expense', icon: 'spa', tone: 'error', isDefault: true },
  { id: 'exp-other', name: 'Other', type: 'expense', icon: 'category', tone: 'navy', isDefault: true },
];

export const DEFAULT_INCOME_CATEGORIES: Omit<CategoryItem, 'ownerId'>[] = [
  { id: 'inc-salary', name: 'Salary', type: 'income', icon: 'payments', tone: 'success', isDefault: true },
  { id: 'inc-business', name: 'Business', type: 'income', icon: 'storefront', tone: 'navy', isDefault: true },
  { id: 'inc-freelance', name: 'Freelance', type: 'income', icon: 'laptop_mac', tone: 'purple', isDefault: true },
  { id: 'inc-investments', name: 'Investments', type: 'income', icon: 'trending_up', tone: 'amber', isDefault: true },
  { id: 'inc-interest', name: 'Interest', type: 'income', icon: 'account_balance', tone: 'teal', isDefault: true },
  { id: 'inc-gifts', name: 'Gifts', type: 'income', icon: 'redeem', tone: 'error', isDefault: true },
  { id: 'inc-other', name: 'Other', type: 'income', icon: 'add_card', tone: 'success', isDefault: true },
];

export const ALL_DEFAULT_CATEGORIES = [
  ...DEFAULT_EXPENSE_CATEGORIES,
  ...DEFAULT_INCOME_CATEGORIES,
];

export const DEMO_TRANSACTIONS: Omit<TransactionItem, 'ownerId'>[] = [
  {
    id: 'tx-swiggy-dinner',
    type: 'expense',
    title: 'Swiggy Dinner',
    amount: 640,
    category: 'Food & Dining',
    date: '2026-12-26',
    paymentMethod: 'UPI',
    referenceId: 'UPI/4361882910',
    notes: 'Paneer tikka bowl and masala chai ordered with flatmates.',
  },
  {
    id: 'tx-metro-today',
    type: 'expense',
    title: 'Namma Metro Recharge',
    amount: 600,
    category: 'Transportation',
    date: '2026-12-27',
    paymentMethod: 'UPI',
    referenceId: 'UPI/4362901124',
    notes: 'Commute smart card top-up via PhonePe UPI.',
  },
  {
    id: 'tx-bigbasket-order',
    type: 'expense',
    title: 'BigBasket Order',
    amount: 1890,
    category: 'Groceries',
    date: '2026-12-25',
    paymentMethod: 'UPI',
    referenceId: 'UPI/4359028831',
    notes: 'Weekly vegetables, milk, pantry staples, and coffee beans.',
  },
  {
    id: 'tx-ui-retainer',
    type: 'income',
    title: 'UI Design Retainer',
    amount: 20000,
    category: 'Freelance',
    date: '2026-12-24',
    paymentMethod: 'Bank Transfer',
    referenceId: 'IMPS/9928374122',
    notes: 'Monthly product design retainer — Studio Kora.',
  },
  {
    id: 'tx-bescom-bill',
    type: 'expense',
    title: 'BESCOM Electricity',
    amount: 2140,
    category: 'Bills',
    date: '2026-12-21',
    paymentMethod: 'UPI',
    referenceId: 'UPI/4352110940',
    notes: 'December home electricity bill payment.',
  },
  {
    id: 'tx-myntra-shopping',
    type: 'expense',
    title: 'Winter Jacket & Sneakers',
    amount: 5250,
    category: 'Shopping',
    date: '2026-12-18',
    paymentMethod: 'Credit Card',
    referenceId: 'CC/7712098841',
    notes: 'Year-end wardrobe refresh.',
  },
  {
    id: 'tx-dining-weekend',
    type: 'expense',
    title: 'Indiranagar Brunch & Cafe',
    amount: 6400,
    category: 'Food & Dining',
    date: '2026-12-14',
    paymentMethod: 'Credit Card',
    referenceId: 'CC/7711904412',
    notes: 'Family lunch & weekend specialty coffee.',
  },
  {
    id: 'tx-dmart-groceries',
    type: 'expense',
    title: 'D-Mart Monthly Stock',
    amount: 3910,
    category: 'Groceries',
    date: '2026-12-11',
    paymentMethod: 'Debit Card',
    referenceId: 'DC/8829104432',
    notes: 'Bulk household essentials and groceries.',
  },
  {
    id: 'tx-home-rent',
    type: 'expense',
    title: 'December Apartment Rent',
    amount: 18000,
    category: 'Rent',
    date: '2026-12-10',
    paymentMethod: 'Bank Transfer',
    referenceId: 'NEFT/2026121088',
    notes: 'Monthly rent paid to landlord.',
  },
  {
    id: 'tx-dec-salary',
    type: 'income',
    title: 'December Salary — TechNova India',
    amount: 85000,
    category: 'Salary',
    date: '2026-12-01',
    paymentMethod: 'Bank Transfer',
    referenceId: 'NEFT/2026120101',
    notes: 'Monthly salary credited to HDFC Bank.',
  },
  {
    id: 'tx-nov-salary',
    type: 'income',
    title: 'November Salary — TechNova India',
    amount: 85000,
    category: 'Salary',
    date: '2026-11-01',
    paymentMethod: 'Bank Transfer',
    referenceId: 'NEFT/2026110101',
    notes: 'Monthly salary credited.',
  },
  {
    id: 'tx-nov-rent',
    type: 'expense',
    title: 'November Apartment Rent',
    amount: 18000,
    category: 'Rent',
    date: '2026-11-05',
    paymentMethod: 'Bank Transfer',
    referenceId: 'NEFT/2026110509',
    notes: 'Monthly rent paid.',
  },
  {
    id: 'tx-nov-food',
    type: 'expense',
    title: 'Restaurants & Delivery',
    amount: 8800,
    category: 'Food & Dining',
    date: '2026-11-18',
    paymentMethod: 'UPI',
    referenceId: 'UPI/4290021122',
    notes: 'Consolidated dining spends for November.',
  },
  {
    id: 'tx-oct-salary',
    type: 'income',
    title: 'October Salary — TechNova India',
    amount: 85000,
    category: 'Salary',
    date: '2026-10-01',
    paymentMethod: 'Bank Transfer',
    referenceId: 'NEFT/2026100101',
    notes: 'Monthly salary credited.',
  },
  {
    id: 'tx-oct-rent',
    type: 'expense',
    title: 'October Apartment Rent',
    amount: 18000,
    category: 'Rent',
    date: '2026-10-06',
    paymentMethod: 'Bank Transfer',
    referenceId: 'NEFT/2026100604',
    notes: 'Monthly rent paid.',
  },
  {
    id: 'tx-oct-festive',
    type: 'expense',
    title: 'Diwali Gifts & Decor',
    amount: 12400,
    category: 'Shopping',
    date: '2026-10-22',
    paymentMethod: 'Credit Card',
    referenceId: 'CC/7601293844',
    notes: 'Festive shopping for family.',
  },
];

export const DEMO_BUDGETS: Omit<CategoryBudgetItem, 'ownerId'>[] = [
  { id: 'food-dining', category: 'Food & Dining', limitAmount: 8000, month: '2026-12' },
  { id: 'shopping', category: 'Shopping', limitAmount: 5000, month: '2026-12' },
  { id: 'groceries', category: 'Groceries', limitAmount: 10000, month: '2026-12' },
  { id: 'rent', category: 'Rent', limitAmount: 18000, month: '2026-12' },
  { id: 'bills', category: 'Bills', limitAmount: 4000, month: '2026-12' },
];

export const DEMO_GOALS: Omit<SavingsGoalItem, 'ownerId'>[] = [
  {
    id: 'goal-emergency',
    name: 'Emergency Fund',
    targetAmount: 200000,
    savedAmount: 135000,
    targetDate: '2027-03-31',
    icon: 'shield',
    tone: 'teal',
  },
  {
    id: 'goal-goa',
    name: 'Goa Family Trip',
    targetAmount: 45000,
    savedAmount: 36000,
    targetDate: '2027-02-15',
    icon: 'flight_takeoff',
    tone: 'amber',
  },
  {
    id: 'goal-macbook',
    name: 'MacBook Upgrade',
    targetAmount: 120000,
    savedAmount: 42000,
    targetDate: '2027-08-01',
    icon: 'laptop_mac',
    tone: 'purple',
  },
];

export const DEMO_NOTIFICATIONS: Omit<NotificationItem, 'ownerId'>[] = [
  {
    id: 'notif-food-warn',
    title: 'Food & Dining at 88%',
    body: 'You have ₹960 left for December 2026.',
    type: 'budget',
    read: false,
    timestampLabel: '26/12/2026 · 08:45 PM',
  },
  {
    id: 'notif-daily-streak',
    title: "Log today's expenses",
    body: 'Keep your 14-day tracking streak going!',
    type: 'reminder',
    read: false,
    timestampLabel: '25/12/2026 · 09:00 PM',
  },
  {
    id: 'notif-nov-report',
    title: 'November Report Ready',
    body: 'You saved ₹58,200 last month. Tap to view.',
    type: 'report',
    read: true,
    timestampLabel: '01/12/2026 · 09:00 AM',
  },
];

export function formatMoney(amount: number, currency: CurrencyCode, showDecimals = false): string {
  const symbol = CURRENCY_MAP[currency] || '₹';
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString(locale, {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return `${amount < 0 ? '-' : ''}${symbol}${formatted}`;
}

export function formatDateDDMMYYYY(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function parseDDMMYYYYToISO(input: string): string | null {
  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const d = match[1].padStart(2, '0');
  const m = match[2].padStart(2, '0');
  const y = match[3];
  const day = Number(d);
  const month = Number(m);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return `${y}-${m}-${d}`;
}

export function formatMonthLabel(ym: string): string {
  if (!/^\d{4}-\d{2}$/.test(ym)) return ym;
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function slugifyId(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || `item-${Date.now()}`;
}

export function getMonthKey(dateIso: string): string {
  return dateIso.slice(0, 7);
}
