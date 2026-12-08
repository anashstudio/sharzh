import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { AllocationMethod, ExpenseCategory, ExpenseItem, Unit } from '../types/building';
import { ALLOCATION_METHOD_LABELS, CATEGORY_LABELS } from '../utils/calculator';
import { NumericInput } from './NumericInput';

interface ExpenseModalProps {
  isOpen: boolean;
  expense: ExpenseItem | null;
  presetCategory?: ExpenseCategory;
  presetTitle?: string;
  units: Unit[];
  onClose: () => void;
  onSave: (expense: ExpenseItem) => void;
  onDelete?: (id: string) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  'water',
  'electricity',
  'cleaning',
  'elevator',
  'gas',
  'maintenance',
  'reserve',
  'other',
];

const METHODS: AllocationMethod[] = [
  'equal',
  'residents',
  'area',
  'coefficient',
  'fixed_per_unit',
  'fixed_per_resident',
  'custom_units',
];

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  expense,
  presetCategory,
  presetTitle,
  units,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('other');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<AllocationMethod>('equal');
  const [includeVacant, setIncludeVacant] = useState(true);
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfirmDelete(false);
      if (expense) {
        setTitle(expense.title);
        setCategory(expense.category);
        setAmount(expense.amount);
        setMethod(expense.method);
        setIncludeVacant(expense.includeVacant);
        setSelectedUnitIds(expense.selectedUnitIds || []);
        setNote(expense.note || '');
      } else {
        const cat = presetCategory || 'other';
        setCategory(cat);
        setTitle(presetTitle || CATEGORY_LABELS[cat]);
        setAmount(0);
        setMethod(cat === 'water' ? 'residents' : 'equal');
        setIncludeVacant(cat !== 'water');
        setSelectedUnitIds(units.filter((u) => !u.isVacant).map((u) => u.id));
        setNote('');
      }
    }
  }, [isOpen, expense, presetCategory, presetTitle, units]);

  if (!isOpen) return null;

  const isFixedMethod = method === 'fixed_per_unit' || method === 'fixed_per_resident';

  const handleToggleUnit = (id: string) => {
    setSelectedUnitIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: expense ? expense.id : `e-${Date.now()}`,
      title: title.trim(),
      category,
      amount: Math.max(0, amount),
      method,
      includeVacant,
      selectedUnitIds,
      enabled: expense ? expense.enabled : true,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-[#E5E7EB] dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-4 border-b border-[#E5E7EB] dark:border-slate-800">
          <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#111827] dark:text-slate-100">
              {expense ? 'ویرایش هزینه' : 'افزودن هزینه جدید'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="بستن"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Category selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">دسته‌بندی هزینه</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (!expense && (!title || Object.values(CATEGORY_LABELS).includes(title))) {
                      setTitle(CATEGORY_LABELS[cat]);
                    }
                  }}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors truncate ${
                    category === cat
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="exp-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              عنوان هزینه
            </label>
            <input
              id="exp-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: قبض آب مشاع، نظافت راه‌پله، تعمیر آیفون..."
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
            />
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="exp-amount" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {isFixedMethod ? 'مبلغ پایه (برای هر واحد یا هر نفر)' : 'مبلغ کل هزینه'}
            </label>
            <NumericInput
              id="exp-amount"
              value={amount}
              onChange={setAmount}
              suffix="تومان"
              placeholder="0"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[100000, 500000, 1000000].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => setAmount((prev) => prev + inc)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums"
                >
                  +{(inc / 1000).toLocaleString('fa-IR')} هزار
                </button>
              ))}
            </div>
          </div>

          {/* Allocation method */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              نحوه محاسبه و تقسیم بین واحدها
            </label>
            <div className="space-y-2">
              {METHODS.map((m) => {
                const info = ALLOCATION_METHOD_LABELS[m];
                const active = method === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`w-full text-right p-3 rounded-xl border transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-semibold ${
                          active ? 'text-[var(--accent)]' : 'text-[#111827] dark:text-slate-100'
                        }`}
                      >
                        {info.label}
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          active ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{info.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vacant units option */}
          {(method === 'equal' ||
            method === 'area' ||
            method === 'coefficient' ||
            method === 'fixed_per_unit') && (
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-800/70 cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-[#111827] dark:text-slate-100">واحدهای خالی هم سهیم باشند</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  اگر غیرفعال باشد، واحدهایی که علامت «خالی» دارند سهمی از این هزینه نمی‌گیرند
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeVacant}
                onChange={(e) => setIncludeVacant(e.target.checked)}
                className="w-5 h-5 accent-[var(--accent)] rounded"
              />
            </label>
          )}

          {/* Custom units selector */}
          {method === 'custom_units' && (
            <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-700 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  انتخاب واحدهای مشمول ({selectedUnitIds.length} واحد)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedUnitIds(
                      selectedUnitIds.length === units.length ? [] : units.map((u) => u.id)
                    )
                  }
                  className="text-xs font-semibold text-[var(--accent)]"
                >
                  {selectedUnitIds.length === units.length ? 'لغو همه' : 'انتخاب همه'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {units.map((u) => {
                  const checked = selectedUnitIds.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleToggleUnit(u.id)}
                      className={`min-h-[42px] px-3 py-2 rounded-xl border text-right text-xs transition-colors ${
                        checked
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="truncate">{u.name}</div>
                      <div className="text-[11px] opacity-80 truncate">{u.residentName || 'بدون نام'}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Note */}
          <div>
            <label htmlFor="exp-note" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              توضیح کوتاه (اختیاری)
            </label>
            <input
              id="exp-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً شماره قبض یا توضیح اضافی"
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:bg-[var(--accent-hover)] active:scale-[0.99] transition-all"
            >
              {expense ? 'ذخیره تغییرات' : 'ثبت هزینه'}
            </button>
            {expense && onDelete && (
              confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(expense.id);
                    onClose();
                  }}
                  className="min-h-[48px] px-4 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                >
                  تایید حذف
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  aria-label="حذف هزینه"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
