import React, { useState } from 'react';
import { Archive, X } from 'lucide-react';
import { BuildingSummary } from '../types/building';
import { formatToman } from '../utils/persian';

interface CloseCycleModalProps {
  isOpen: boolean;
  currentPeriod: string;
  summary: BuildingSummary;
  onClose: () => void;
  onConfirm: (nextPeriodLabel: string, carryUnpaid: boolean, resetExpenseAmounts: boolean) => void;
}

export const CloseCycleModal: React.FC<CloseCycleModalProps> = ({
  isOpen,
  currentPeriod,
  summary,
  onClose,
  onConfirm,
}) => {
  const [nextPeriod, setNextPeriod] = useState('دی ۱۴۰۵');
  const [carryUnpaid, setCarryUnpaid] = useState(true);
  const [resetExpenseAmounts, setResetExpenseAmounts] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(nextPeriod.trim() || 'دوره جدید', carryUnpaid, resetExpenseAmounts);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-xl border border-[#E5E7EB] dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Archive className="w-5 h-5 text-[var(--accent)]" />
            <h3 className="text-base font-bold text-[#111827] dark:text-slate-100">بستن دوره {currentPeriod}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="بستن"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl bg-[#F7F8FA] dark:bg-slate-800/70 border border-[#E5E7EB] dark:border-slate-700 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">جمع دوره:</span>
              <span className="font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                {formatToman(summary.totalPayableAllUnits, true)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">وصول شده:</span>
              <span className="font-bold text-[var(--accent)] tabular-nums">
                {formatToman(summary.totalCollected, true)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">باقی‌مانده تسویه‌نشده:</span>
              <span className="font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                {formatToman(summary.totalPending, true)}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="next-period" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              نام دوره جدید
            </label>
            <input
              id="next-period"
              type="text"
              required
              value={nextPeriod}
              onChange={(e) => setNextPeriod(e.target.value)}
              placeholder="مثلاً دی ۱۴۰۵"
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-[#111827] dark:text-slate-100">انتقال بدهی واحدهای تسویه‌نشده</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                مبلغ باقی‌مانده واحدهای بدهکار به عنوان بدهی قبلی ماه جدید ثبت شود
              </div>
            </div>
            <input
              type="checkbox"
              checked={carryUnpaid}
              onChange={(e) => setCarryUnpaid(e.target.checked)}
              className="w-5 h-5 accent-[var(--accent)] rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-[#111827] dark:text-slate-100">صفر کردن مبلغ هزینه‌ها برای ماه جدید</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                عناوین هزینه نگه داشته شوند و فقط مبالغ صفر شوند
              </div>
            </div>
            <input
              type="checkbox"
              checked={resetExpenseAmounts}
              onChange={(e) => setResetExpenseAmounts(e.target.checked)}
              className="w-5 h-5 accent-[var(--accent)] rounded"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:bg-[var(--accent-hover)]"
          >
            بایگانی و شروع دوره جدید
          </button>
        </form>
      </div>
    </div>
  );
};
