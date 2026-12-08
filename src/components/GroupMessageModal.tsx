import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Send, Share2, Users, X } from 'lucide-react';
import { BuildingSettings, UnitCalculation } from '../types/building';
import { buildGroupExpensesMessage } from '../utils/calculator';
import { formatToman } from '../utils/persian';

export interface SelectableExpenseOption {
  id: string;
  title: string;
  amount: number;
}

interface GroupMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  unitResults: UnitCalculation[];
  expenseOptions: SelectableExpenseOption[];
  settings: BuildingSettings;
}

export const GroupMessageModal: React.FC<GroupMessageModalProps> = ({
  isOpen,
  onClose,
  unitResults,
  expenseOptions,
  settings,
}) => {
  const [selectedExpenseIds, setSelectedExpenseIds] = useState<string[]>([]);
  const [layout, setLayout] = useState<'compact' | 'detailed'>('compact');
  const [includeResidentName, setIncludeResidentName] = useState(true);
  const [includePreviousBalance, setIncludePreviousBalance] = useState(false);
  const [includeCardInfo, setIncludeCardInfo] = useState(true);
  const [onlyUnpaid, setOnlyUnpaid] = useState(false);
  const [skipZeroUnits, setSkipZeroUnits] = useState(true);

  const [messageText, setMessageText] = useState('');
  const [isCustomEdited, setIsCustomEdited] = useState(false);
  const [copied, setCopied] = useState(false);

  // Initialize selected expenses when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedExpenseIds(expenseOptions.map((e) => e.id));
      setIsCustomEdited(false);
      setCopied(false);
    }
  }, [isOpen, expenseOptions]);

  const expenseTitlesById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const exp of expenseOptions) {
      map[exp.id] = exp.title;
    }
    return map;
  }, [expenseOptions]);

  const generatedMessage = useMemo(
    () =>
      buildGroupExpensesMessage(unitResults, expenseTitlesById, settings, {
        selectedExpenseIds,
        layout,
        includeResidentName,
        includePreviousBalance,
        includeCardInfo,
        onlyUnpaid,
        skipZeroUnits,
      }),
    [
      unitResults,
      expenseTitlesById,
      settings,
      selectedExpenseIds,
      layout,
      includeResidentName,
      includePreviousBalance,
      includeCardInfo,
      onlyUnpaid,
      skipZeroUnits,
    ]
  );

  useEffect(() => {
    if (!isCustomEdited) {
      setMessageText(generatedMessage);
    }
  }, [generatedMessage, isCustomEdited]);

  if (!isOpen) return null;

  const toggleExpense = (id: string) => {
    setIsCustomEdited(false);
    setSelectedExpenseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setIsCustomEdited(false);
    setSelectedExpenseIds(expenseOptions.map((e) => e.id));
  };

  const clearAll = () => {
    setIsCustomEdited(false);
    setSelectedExpenseIds([]);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(messageText);
    window.location.href = `https://wa.me/?text=${text}`;
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `گزارش شارژ گروهی ${settings.buildingName} — ${settings.periodLabel}`,
          text: messageText,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-[#E5E7EB] dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-4 border-b border-[#E5E7EB] dark:border-slate-800">
          <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#111827] dark:text-slate-100">
                  پیام یکجا برای گروه ساختمان
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  هزینه‌های دلخواه را انتخاب کنید تا سهم همه واحدها در یک پیام آماده شود
                </p>
              </div>
            </div>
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

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Expense Multi-Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                انتخاب هزینه‌ها ({selectedExpenseIds.length} مورد)
              </label>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={selectAll}
                  className="text-[var(--accent)] hover:underline"
                >
                  انتخاب همه
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-slate-500 dark:text-slate-400 hover:underline"
                >
                  پاک کردن
                </button>
              </div>
            </div>

            {expenseOptions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                هزینه‌ای برای انتخاب وجود ندارد.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {expenseOptions.map((exp) => {
                  const checked = selectedExpenseIds.includes(exp.id);
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => toggleExpense(exp.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-right flex items-center justify-between gap-2 transition-colors ${
                        checked
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[#111827] dark:text-slate-100'
                          : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{exp.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatToman(exp.amount, true)}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Layout & Filter Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                شکل چیدمان پیام
              </label>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomEdited(false);
                    setLayout('compact');
                  }}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                    layout === 'compact'
                      ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  تک‌خطی خلاصه
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomEdited(false);
                    setLayout('detailed');
                  }}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                    layout === 'detailed'
                      ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  تفکیکی خوانا
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                واحدهای داخل پیام
              </label>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomEdited(false);
                    setOnlyUnpaid(false);
                  }}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                    !onlyUnpaid
                      ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  همه واحدها
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomEdited(false);
                    setOnlyUnpaid(true);
                  }}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-lg transition-colors ${
                    onlyUnpaid
                      ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  فقط بدهکاران
                </button>
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeResidentName}
                onChange={(e) => {
                  setIsCustomEdited(false);
                  setIncludeResidentName(e.target.checked);
                }}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
              <span className="font-medium text-[#111827] dark:text-slate-200">نام ساکن کنار واحد</span>
            </label>

            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCardInfo}
                onChange={(e) => {
                  setIsCustomEdited(false);
                  setIncludeCardInfo(e.target.checked);
                }}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
              <span className="font-medium text-[#111827] dark:text-slate-200">درج شماره کارت</span>
            </label>

            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includePreviousBalance}
                onChange={(e) => {
                  setIsCustomEdited(false);
                  setIncludePreviousBalance(e.target.checked);
                }}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
              <span className="font-medium text-[#111827] dark:text-slate-200">باقی‌مانده بدهی قبلی</span>
            </label>

            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={skipZeroUnits}
                onChange={(e) => {
                  setIsCustomEdited(false);
                  setSkipZeroUnits(e.target.checked);
                }}
                className="w-4 h-4 accent-[var(--accent)] rounded"
              />
              <span className="font-medium text-[#111827] dark:text-slate-200">حذف واحدهای صفر</span>
            </label>
          </div>

          {/* Editable Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="grp-msg-preview" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                متن آماده ارسال در گروه (قابل ویرایش)
              </label>
              {isCustomEdited && (
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomEdited(false);
                    setMessageText(generatedMessage);
                  }}
                  className="text-xs text-[var(--accent)] hover:underline"
                >
                  بازنشانی متن
                </button>
              )}
            </div>
            <textarea
              id="grp-msg-preview"
              rows={9}
              value={messageText}
              onChange={(e) => {
                setIsCustomEdited(true);
                setMessageText(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs sm:text-sm leading-relaxed text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
            />
          </div>
        </div>

        {/* Sticky Send Actions */}
        <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-2xl grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'کپی شد!' : 'کپی متن'}</span>
          </button>

          <button
            type="button"
            onClick={handleWhatsApp}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#111827] dark:bg-slate-100 text-white dark:text-[#111827] text-xs sm:text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] transition-all"
          >
            <Send className="w-4 h-4" />
            <span>واتساپ</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            <Share2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>سایر پیام‌رسان‌ها</span>
          </button>
        </div>
      </div>
    </div>
  );
};
