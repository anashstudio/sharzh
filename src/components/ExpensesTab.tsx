import React from 'react';
import {
  Droplets,
  Flame,
  Pencil,
  PiggyBank,
  Plus,
  Receipt,
  Sparkles,
  Users,
  Wrench,
  Zap,
  ArrowUpDown,
} from 'lucide-react';
import { ExpenseCategory, ExpenseItem, UiDensity, Unit } from '../types/building';
import { ALLOCATION_METHOD_LABELS, getExpenseEffectiveTotal } from '../utils/calculator';
import { formatPersianNumber, formatToman } from '../utils/persian';

interface ExpensesTabProps {
  expenses: ExpenseItem[];
  units: Unit[];
  density: UiDensity;
  onAddPreset: (category: ExpenseCategory, title: string) => void;
  onEditExpense: (expense: ExpenseItem) => void;
  onToggleExpense: (id: string) => void;
  onOpenGroupMessage: () => void;
}

const PRESETS: { category: ExpenseCategory; title: string; icon: React.ReactNode }[] = [
  { category: 'water', title: 'قبض آب', icon: <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" /> },
  { category: 'electricity', title: 'قبض برق', icon: <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" /> },
  { category: 'cleaning', title: 'نظافت ساختمان', icon: <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> },
  { category: 'elevator', title: 'آسانسور', icon: <ArrowUpDown className="w-4 h-4 text-slate-700 dark:text-slate-300" /> },
  { category: 'gas', title: 'قبض گاز', icon: <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400" /> },
  { category: 'maintenance', title: 'تعمیرات', icon: <Wrench className="w-4 h-4 text-slate-700 dark:text-slate-300" /> },
  { category: 'reserve', title: 'صندوق ذخیره', icon: <PiggyBank className="w-4 h-4 text-[var(--accent)]" /> },
  { category: 'other', title: 'هزینه دلخواه', icon: <Receipt className="w-4 h-4 text-slate-600 dark:text-slate-300" /> },
];

function getCategoryIcon(category: ExpenseCategory) {
  switch (category) {
    case 'water':
      return <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
    case 'electricity':
      return <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
    case 'cleaning':
      return <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
    case 'elevator':
      return <ArrowUpDown className="w-4 h-4 text-slate-700 dark:text-slate-300" />;
    case 'gas':
      return <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400" />;
    case 'maintenance':
      return <Wrench className="w-4 h-4 text-slate-700 dark:text-slate-300" />;
    case 'reserve':
      return <PiggyBank className="w-4 h-4 text-[var(--accent)]" />;
    default:
      return <Receipt className="w-4 h-4 text-slate-600 dark:text-slate-300" />;
  }
}

export const ExpensesTab: React.FC<ExpensesTabProps> = ({
  expenses,
  units,
  density,
  onAddPreset,
  onEditExpense,
  onToggleExpense,
  onOpenGroupMessage,
}) => {
  const activeTotal = expenses.reduce((sum, exp) => sum + getExpenseEffectiveTotal(exp, units), 0);
  const activeCount = expenses.filter((e) => e.enabled).length;
  const isCompact = density === 'compact';

  return (
    <div className={isCompact ? 'space-y-3.5' : 'space-y-5'}>
      {/* Summary Header + Quick Add */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              جمع هزینه‌های فعال ({formatPersianNumber(activeCount)} ردیف)
            </p>
            <h2 className="text-2xl font-extrabold text-[#111827] dark:text-slate-100 tabular-nums mt-0.5">
              {formatToman(activeTotal, true)}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenGroupMessage}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-slate-100 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center gap-1.5"
            >
              <Users className="w-4 h-4 text-[var(--accent)]" />
              <span>پیام گروه ساختمان</span>
            </button>
            <button
              type="button"
              onClick={() => onAddPreset('other', '')}
              className="min-h-[44px] px-4 rounded-xl bg-[var(--accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>هزینه جدید</span>
            </button>
          </div>
        </div>

        {/* Quick-add preset grid */}
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">افزودن سریع ردیف هزینه:</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.category}
                type="button"
                onClick={() => onAddPreset(preset.category, preset.title)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-[#111827] dark:text-slate-100 flex items-center gap-2 transition-colors"
              >
                {preset.icon}
                <span className="truncate">{preset.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Expense List */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100">ردیف‌های هزینه و روش محاسبه</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">لمس برای ویرایش</span>
        </div>

        {expenses.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-[#111827] dark:text-slate-100">هنوز هزینه‌ای ثبت نشده است</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              از دکمه‌های بالا قبض آب، برق، نظافت یا هر هزینه دلخواه دیگری را اضافه کنید.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
            {expenses.map((expense) => {
              const effectiveTotal = getExpenseEffectiveTotal(expense, units);
              const methodInfo = ALLOCATION_METHOD_LABELS[expense.method];
              const isFixed =
                expense.method === 'fixed_per_unit' || expense.method === 'fixed_per_resident';

              return (
                <div
                  key={expense.id}
                  className={`px-4 sm:px-5 flex items-center justify-between gap-3 transition-opacity ${
                    isCompact ? 'py-2.5' : 'py-3.5'
                  } ${
                    expense.enabled ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/60 dark:bg-slate-900/50 opacity-60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onEditExpense(expense)}
                    className="flex-1 min-w-0 flex items-start gap-3 text-right"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F7F8FA] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      {getCategoryIcon(expense.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#111827] dark:text-slate-100 truncate">
                        {expense.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {methodInfo.label}
                        {expense.method === 'custom_units' &&
                          ` (${formatPersianNumber(expense.selectedUnitIds.length)} واحد)`}
                        {!expense.includeVacant &&
                          expense.method !== 'residents' &&
                          expense.method !== 'fixed_per_resident' &&
                          expense.method !== 'custom_units' &&
                          ' · بدون واحد خالی'}
                      </div>
                      {expense.note && (
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {expense.note}
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-left ml-1">
                      <div className="text-sm font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                        {formatToman(effectiveTotal, true)}
                      </div>
                      {isFixed && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          پایه: {formatToman(expense.amount)}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditExpense(expense)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      aria-label={`ویرایش ${expense.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={expense.enabled}
                      onClick={() => onToggleExpense(expense.id)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${
                        expense.enabled ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      aria-label={expense.enabled ? 'غیرفعال کردن هزینه' : 'فعال کردن هزینه'}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                          expense.enabled ? '-translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
