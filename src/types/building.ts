export type AllocationMethod =
  | 'equal'
  | 'residents'
  | 'area'
  | 'coefficient'
  | 'fixed_per_unit'
  | 'fixed_per_resident'
  | 'custom_units';

export type ExpenseCategory =
  | 'water'
  | 'electricity'
  | 'gas'
  | 'cleaning'
  | 'elevator'
  | 'maintenance'
  | 'reserve'
  | 'other';

export interface Unit {
  id: string;
  name: string;          // مثلاً "واحد ۱"
  floor: string;         // مثلاً "همکف" یا "طبقه ۱"
  residentName: string;  // نام ساکن / مالک
  phone: string;         // شماره موبایل
  residents: number;     // تعداد نفرات ساکن
  area: number;          // متراژ (متر مربع)
  coefficient: number;   // ضریب سهم (پیش‌فرض 1)
  isVacant: boolean;     // آیا واحد خالی است؟
  previousBalance: number; // بدهی قبلی (+) یا بستانکاری (-) به تومان
  paid: boolean;         // وضعیت تسویه دوره جاری
  messageSent: boolean;  // آیا پیام صورت‌حساب دوره جاری ارسال شده؟
  note?: string;         // یادداشت کوتاه واحد
}

export interface ExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number; // مبلغ کل (در روش‌های درصدی/مساوی) یا مبلغ پایه (در روش ثابت به ازای واحد/نفر)
  method: AllocationMethod;
  includeVacant: boolean; // در روش‌هایی غیر از نفری، واحد خالی هم سهیم باشد؟
  selectedUnitIds: string[]; // فقط برای روش custom_units
  enabled: boolean;
  note?: string;
}

export type RoundingStep = 0 | 1000 | 5000 | 10000 | 50000;

export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentThemeId = 'emerald' | 'ocean' | 'indigo' | 'plum' | 'crimson' | 'amber';
export type BankCardStyle = 'charcoal' | 'accent' | 'light';
export type UiDensity = 'comfortable' | 'compact';
export type NumeralStyle = 'fa' | 'en';
export type AppIconId = 'building' | 'home' | 'landmark' | 'layers' | 'key' | 'shield';

export interface BuildingSettings {
  appName: string;
  appIconId: AppIconId;
  appCustomIconUrl?: string;
  creatorName: string;
  creatorContact: string;
  buildingName: string;
  periodLabel: string; // مثلاً "آذر ۱۴۰۵"
  cardNumber: string;  // ۱۶ رقم کارت بانکی
  cardOwner: string;   // نام صاحب کارت
  shebaNumber: string; // شماره شبا (اختیاری)
  roundingStep: RoundingStep;
  includeBreakdownInMessage: boolean;
  customGreeting: string;
  customFooter: string;
  themeMode: ThemeMode;
  accentColor: AccentThemeId;
  cardStyle: BankCardStyle;
  density: UiDensity;
  numeralStyle: NumeralStyle;
}

export interface UnitExpenseShare {
  expenseId: string;
  title: string;
  category: ExpenseCategory;
  method: AllocationMethod;
  amount: number;
}

export interface UnitCalculation {
  unit: Unit;
  shares: UnitExpenseShare[];
  currentMonthCharge: number; // جمع هزینه‌های این ماه قبل از رند و بدهی قبلی
  roundedCurrentCharge: number;
  previousBalance: number;
  totalPayable: number; // مبلغ نهایی قابل پرداخت (حداقل ۰ برای پیام، مگر بستانکار باشد)
}

export interface BuildingSummary {
  totalExpensesAmount: number; // جمع کل هزینه‌های فعال محاسبه‌شده
  totalPreviousBalance: number;
  totalPayableAllUnits: number;
  totalCollected: number;
  totalPending: number;
  paidCount: number;
  unpaidCount: number;
  totalResidents: number;
  totalArea: number;
  activeUnitsCount: number;
}

export interface ArchivedUnitSnapshot {
  unitId: string;
  unitName: string;
  floor?: string;
  residentName: string;
  phone?: string;
  residents: number;
  area: number;
  isVacant?: boolean;
  shares: UnitExpenseShare[];
  currentMonthCharge: number;
  roundedCurrentCharge: number;
  previousBalance: number;
  totalPayable: number;
  paid: boolean;
  messageSent?: boolean;
}

export interface ArchivedExpenseSnapshot {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  method: AllocationMethod;
}

export interface ArchivedCycle {
  id: string;
  periodLabel: string;
  archivedAt: string;
  totalAmount: number;
  collectedAmount: number;
  totalExpensesAmount?: number;
  unitsCount: number;
  paidCount: number;
  expensesSnapshot?: ArchivedExpenseSnapshot[];
  unitSnapshots: ArchivedUnitSnapshot[];
}

export interface AppState {
  settings: BuildingSettings;
  units: Unit[];
  expenses: ExpenseItem[];
  archives: ArchivedCycle[];
}
