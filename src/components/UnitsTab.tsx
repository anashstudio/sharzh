import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Send, Users } from 'lucide-react';
import { BuildingSummary, UiDensity, Unit, UnitCalculation } from '../types/building';
import { formatPersianNumber, formatToman } from '../utils/persian';

interface UnitsTabProps {
  unitResults: UnitCalculation[];
  summary: BuildingSummary;
  density: UiDensity;
  onAddUnit: () => void;
  onEditUnit: (unit: Unit) => void;
  onTogglePaid: (unitId: string) => void;
  onOpenBillModal: (calc: UnitCalculation) => void;
}

export const UnitsTab: React.FC<UnitsTabProps> = ({
  unitResults,
  summary,
  density,
  onAddUnit,
  onEditUnit,
  onTogglePaid,
  onOpenBillModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const isCompact = density === 'compact';

  const filtered = useMemo(() => {
    if (filter === 'unpaid') return unitResults.filter((r) => !r.unit.paid);
    if (filter === 'paid') return unitResults.filter((r) => r.unit.paid);
    return unitResults;
  }, [unitResults, filter]);

  return (
    <div className={isCompact ? 'space-y-3' : 'space-y-4'}>
      {/* Header & Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#111827] dark:text-slate-100">واحدهای مجتمع</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {formatPersianNumber(unitResults.length)} واحد · {formatPersianNumber(summary.totalResidents)} نفر ساکن ·{' '}
            {formatPersianNumber(summary.totalArea)} متر مربع
          </p>
        </div>

        <button
          type="button"
          onClick={onAddUnit}
          className="min-h-[44px] px-4 rounded-xl bg-[var(--accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن واحد</span>
        </button>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl max-w-md">
        {(
          [
            { id: 'all', label: `همه (${formatPersianNumber(unitResults.length)})` },
            { id: 'unpaid', label: `در انتظار (${formatPersianNumber(summary.unpaidCount)})` },
            { id: 'paid', label: `تسویه شده (${formatPersianNumber(summary.paidCount)})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`flex-1 min-h-[38px] px-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Units Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-2">
          <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-[#111827] dark:text-slate-100">واحدی در این بخش یافت نشد</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">فیلتر را تغییر دهید یا واحد جدید اضافه کنید.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((calc) => {
            const { unit, roundedCurrentCharge, previousBalance, totalPayable } = calc;

            return (
              <article
                key={unit.id}
                className={`rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 flex flex-col justify-between ${
                  isCompact ? 'p-3.5 gap-2.5' : 'p-4 gap-3.5'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#111827] dark:text-slate-100 truncate">
                        {unit.name}
                      </h3>
                      {unit.isVacant && (
                        <span className="text-xs text-slate-400 dark:text-slate-500">· واحد خالی</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                      {unit.residentName || 'نام ساکن ثبت نشده'}
                      {unit.phone ? ` · ${unit.phone}` : ''}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {unit.floor ? `${unit.floor} · ` : ''}
                      {formatPersianNumber(unit.residents)} نفر · {formatPersianNumber(unit.area)} متر · ضریب{' '}
                      {unit.coefficient.toLocaleString('fa-IR')}
                    </p>
                  </div>

                  <div className="text-left shrink-0">
                    <div className="text-base font-extrabold text-[#111827] dark:text-slate-100 tabular-nums">
                      {totalPayable <= 0 ? '۰ تومان' : formatToman(totalPayable, true)}
                    </div>
                    <div
                      className={`text-[11px] font-semibold mt-0.5 ${
                        unit.paid ? 'text-[var(--accent)]' : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {unit.paid ? 'تسویه شده' : 'در انتظار پرداخت'}
                    </div>
                  </div>
                </div>

                {/* Breakdown summary line */}
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums">
                    شارژ دوره: {formatToman(roundedCurrentCharge, true)}
                  </span>
                  {previousBalance !== 0 && (
                    <span
                      className={`tabular-nums font-medium ${
                        previousBalance > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-[var(--accent)]'
                      }`}
                    >
                      {previousBalance > 0
                        ? `بدهی قبلی: +${formatToman(previousBalance, true)}`
                        : `بستانکاری: −${formatToman(Math.abs(previousBalance), true)}`}
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenBillModal(calc)}
                    className="flex-1 min-h-[44px] px-3 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ارسال قبض و کارت</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onTogglePaid(unit.id)}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      unit.paid
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{unit.paid ? 'پرداخت شد' : 'ثبت پرداخت'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditUnit(unit)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                    aria-label={`ویرایش ${unit.name}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
