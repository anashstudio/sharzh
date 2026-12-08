import React, { useState } from 'react';
import {
  Archive,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Plus,
  Send,
  Settings2,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ArchivedCycle,
  ArchivedUnitSnapshot,
  BuildingSettings,
  BuildingSummary,
  UnitCalculation,
} from '../types/building';
import { ALLOCATION_METHOD_LABELS } from '../utils/calculator';
import {
  detectIranBank,
  formatCardCompact,
  formatCardNumber,
  formatPersianNumber,
  formatToman,
} from '../utils/persian';

interface OverviewTabProps {
  settings: BuildingSettings;
  summary: BuildingSummary;
  unitResults: UnitCalculation[];
  archives: ArchivedCycle[];
  selectedPeriodId: string; // 'current' or archive.id
  onSelectPeriod: (periodId: string) => void;
  onOpenSendQueue: () => void;
  onOpenGroupMessage: () => void;
  onOpenBillModal: (calc: UnitCalculation, overridePeriodLabel?: string) => void;
  onTogglePaid: (unitId: string) => void;
  onToggleArchiveUnitPaid: (archiveId: string, unitId: string) => void;
  onDeleteArchive: (archiveId: string) => void;
  onAddExpense: () => void;
  onGoToSettings: () => void;
  onOpenCloseCycle: () => void;
}

function snapshotToUnitCalculation(snap: ArchivedUnitSnapshot): UnitCalculation {
  return {
    unit: {
      id: snap.unitId,
      name: snap.unitName,
      floor: snap.floor || '',
      residentName: snap.residentName,
      phone: snap.phone || '',
      residents: snap.residents,
      area: snap.area,
      coefficient: 1,
      isVacant: Boolean(snap.isVacant),
      previousBalance: snap.previousBalance,
      paid: snap.paid,
      messageSent: Boolean(snap.messageSent),
    },
    shares: snap.shares || [],
    currentMonthCharge: snap.currentMonthCharge,
    roundedCurrentCharge: snap.roundedCurrentCharge,
    previousBalance: snap.previousBalance,
    totalPayable: snap.totalPayable,
  };
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  settings,
  summary,
  unitResults,
  archives,
  selectedPeriodId,
  onSelectPeriod,
  onOpenSendQueue,
  onOpenGroupMessage,
  onOpenBillModal,
  onTogglePaid,
  onToggleArchiveUnitPaid,
  onDeleteArchive,
  onAddExpense,
  onGoToSettings,
  onOpenCloseCycle,
}) => {
  const [copiedCard, setCopiedCard] = useState(false);
  const [showArchiveExpenses, setShowArchiveExpenses] = useState(false);
  const [confirmDeleteArchiveId, setConfirmDeleteArchiveId] = useState<string | null>(null);

  const selectedArchive =
    selectedPeriodId === 'current'
      ? null
      : archives.find((a) => a.id === selectedPeriodId) || null;

  const isViewingArchive = Boolean(selectedArchive);

  const bankName = detectIranBank(settings.cardNumber);
  const isCompact = settings.density === 'compact';

  const displayTotal = selectedArchive ? selectedArchive.totalAmount : summary.totalPayableAllUnits;
  const displayCollected = selectedArchive ? selectedArchive.collectedAmount : summary.totalCollected;
  const displayPending = Math.max(0, displayTotal - displayCollected);
  const displayPaidCount = selectedArchive ? selectedArchive.paidCount : summary.paidCount;
  const displayTotalUnits = selectedArchive ? selectedArchive.unitsCount : unitResults.length;

  const collectionPercent =
    displayTotal > 0 ? Math.min(100, Math.round((displayCollected / displayTotal) * 100)) : 0;

  const cardSurfaceClass =
    settings.cardStyle === 'accent'
      ? 'bg-[var(--accent)] text-white'
      : settings.cardStyle === 'light'
      ? 'bg-[#F7F8FA] dark:bg-slate-800 text-[#111827] dark:text-slate-100 border border-[#E5E7EB] dark:border-slate-700'
      : 'bg-[#111827] dark:bg-slate-950 text-white border border-transparent dark:border-slate-800';

  const cardMutedClass =
    settings.cardStyle === 'light'
      ? 'text-slate-500 dark:text-slate-400'
      : 'text-white/75';

  const handleCopyCard = async () => {
    const compact = formatCardCompact(settings.cardNumber);
    if (!compact) return;
    try {
      await navigator.clipboard.writeText(compact);
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className={isCompact ? 'space-y-3.5' : 'space-y-5'}>
      {/* Multi-Month Switcher Bar */}
      <section aria-label="انتخاب دوره ماهانه" className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            onSelectPeriod('current');
            setConfirmDeleteArchiveId(null);
          }}
          className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
            !isViewingArchive
              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
              : 'border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{settings.periodLabel} (جاری)</span>
        </button>

        {archives.map((arc) => {
          const active = selectedPeriodId === arc.id;
          return (
            <button
              key={arc.id}
              type="button"
              onClick={() => {
                onSelectPeriod(arc.id);
                setShowArchiveExpenses(false);
                setConfirmDeleteArchiveId(null);
              }}
              className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {arc.periodLabel}
            </button>
          );
        })}
      </section>

      {/* Top Grid: Summary + Bank Card on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Main Financial Summary */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {settings.buildingName} ·{' '}
                  {selectedArchive
                    ? `بایگانی دوره ${selectedArchive.periodLabel}`
                    : `دوره جاری: ${settings.periodLabel}`}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-slate-100 tabular-nums mt-1">
                  {formatToman(displayTotal, true)}
                </h2>
              </div>

              {selectedArchive ? (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectPeriod('current')}
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    بازگشت به دوره جاری
                  </button>
                  {confirmDeleteArchiveId === selectedArchive.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteArchive(selectedArchive.id);
                        setConfirmDeleteArchiveId(null);
                      }}
                      className="min-h-[40px] px-3 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 whitespace-nowrap"
                    >
                      تایید حذف
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteArchiveId(selectedArchive.id)}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                      aria-label="حذف سابقه این ماه"
                      title="حذف سابقه این ماه"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCloseCycle}
                  className="min-h-[40px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Archive className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>بستن و ذخیره ماه</span>
                </button>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>پیشرفت وصولی ({formatPersianNumber(collectionPercent)}٪)</span>
                <span className="tabular-nums">
                  {formatPersianNumber(displayPaidCount)} از {formatPersianNumber(displayTotalUnits)} واحد تسویه
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${collectionPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-slate-800 grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">وصول شده</div>
              <div className="text-base font-bold text-[var(--accent)] tabular-nums mt-0.5">
                {formatToman(displayCollected, true)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">باقی‌مانده</div>
              <div className="text-base font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-0.5">
                {formatToman(displayPending, true)}
              </div>
            </div>
          </div>
        </section>

        {/* Bank Card Strip & Quick Actions */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div className={`rounded-xl p-4 space-y-3 transition-colors ${cardSurfaceClass}`}>
            <div className={`flex items-center justify-between text-xs ${cardMutedClass}`}>
              <span className="inline-flex items-center gap-1.5">
                <CreditCard
                  className={`w-4 h-4 ${
                    settings.cardStyle === 'light' ? 'text-[var(--accent)]' : 'text-emerald-300'
                  }`}
                />
                <span>{bankName || 'شماره کارت دریافت شارژ'}</span>
              </span>
              <button
                type="button"
                onClick={onGoToSettings}
                className="text-xs opacity-85 hover:opacity-100 inline-flex items-center gap-1"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>ویرایش</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span dir="ltr" className="text-base sm:text-lg font-bold tracking-wider tabular-nums">
                {settings.cardNumber ? formatCardNumber(settings.cardNumber) : 'ثبت نشده'}
              </span>
              {settings.cardNumber && (
                <button
                  type="button"
                  onClick={handleCopyCard}
                  className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 shrink-0 ${
                    settings.cardStyle === 'light'
                      ? 'bg-white dark:bg-slate-700 border border-[#E5E7EB] dark:border-slate-600 text-[#111827] dark:text-slate-100'
                      : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  {copiedCard ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCard ? 'کپی شد' : 'کپی'}</span>
                </button>
              )}
            </div>

            <div className={`text-xs truncate ${cardMutedClass}`}>
              {settings.cardOwner ? `به نام: ${settings.cardOwner}` : 'نام صاحب کارت را در تنظیمات وارد کنید'}
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenSendQueue}
                className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] text-white text-xs sm:text-sm font-semibold hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all"
              >
                <Send className="w-4 h-4" />
                <span>ارسال تک‌واحدها</span>
              </button>
              <button
                type="button"
                onClick={onOpenGroupMessage}
                className="min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[#111827] dark:bg-slate-100 text-white dark:text-[#111827] text-xs sm:text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] transition-all"
              >
                <Users className="w-4 h-4" />
                <span>پیام گروه ساختمان</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onAddExpense}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-slate-100 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4 text-[var(--accent)]" />
              <span>ثبت هزینه جدید</span>
            </button>
          </div>
        </section>
      </div>

      {/* Building / Period Quick Metrics (Unboxed Metadata) */}
      {!selectedArchive ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span>{formatPersianNumber(unitResults.length)} واحد</span>
          <span aria-hidden="true">·</span>
          <span>{formatPersianNumber(summary.activeUnitsCount)} واحد ساکن</span>
          <span aria-hidden="true">·</span>
          <span>{formatPersianNumber(summary.totalResidents)} نفر جمعیت</span>
          <span aria-hidden="true">·</span>
          <span>{formatPersianNumber(summary.totalArea)} متر مربع</span>
          <span aria-hidden="true">·</span>
          <span>جمع هزینه‌های دوره: {formatToman(summary.totalExpensesAmount, true)}</span>
        </div>
      ) : (
        <div className="space-y-3">
          {selectedArchive.expensesSnapshot && selectedArchive.expensesSnapshot.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowArchiveExpenses((prev) => !prev)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-right hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100">
                    ریز هزینه‌های ثبت‌شده در {selectedArchive.periodLabel}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatPersianNumber(selectedArchive.expensesSnapshot.length)} ردیف هزینه
                  </p>
                </div>
                {showArchiveExpenses ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {showArchiveExpenses && (
                <div className="border-t border-[#E5E7EB] dark:border-slate-800 divide-y divide-[#E5E7EB] dark:divide-slate-800">
                  {selectedArchive.expensesSnapshot.map((exp) => (
                    <div key={exp.id} className="px-5 py-3 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <div className="font-semibold text-[#111827] dark:text-slate-100">{exp.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {ALLOCATION_METHOD_LABELS[exp.method]?.label}
                        </div>
                      </div>
                      <div className="font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                        {formatToman(exp.amount, true)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Quick Unit Billing List (Current Month OR Selected Archive Month) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100">
            {selectedArchive
              ? `سوابق شارژ واحدها — ${selectedArchive.periodLabel}`
              : 'وضعیت شارژ واحدها'}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">برای مشاهده ریز قبض و ارسال بزنید</span>
        </div>

        {selectedArchive ? (
          selectedArchive.unitSnapshots.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              جزئیات واحدی برای این دوره ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
              {selectedArchive.unitSnapshots.map((snap) => {
                const calc = snapshotToUnitCalculation(snap);
                return (
                  <div
                    key={snap.unitId}
                    className={`px-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors ${
                      isCompact ? 'py-2.5' : 'py-3.5'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenBillModal(calc, selectedArchive.periodLabel)}
                      className="flex-1 min-w-0 text-right"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#111827] dark:text-slate-100 truncate">
                          {snap.unitName}
                        </span>
                        {snap.isVacant && (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">· خالی</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {snap.residentName || 'بدون نام'}
                        {snap.residents > 0 ? ` · ${formatPersianNumber(snap.residents)} نفر` : ''}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-left ml-1">
                        <div className="text-sm font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                          {snap.totalPayable <= 0 ? '۰ تومان' : formatToman(snap.totalPayable, true)}
                        </div>
                        <div
                          className={`text-[11px] font-medium ${
                            snap.paid ? 'text-[var(--accent)]' : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {snap.paid ? 'پرداخت شده' : 'در انتظار پرداخت'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleArchiveUnitPaid(selectedArchive.id, snap.unitId)}
                        className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors ${
                          snap.paid
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                        aria-label={snap.paid ? 'لغو وضعیت پرداخت' : 'ثبت پرداخت'}
                        title={snap.paid ? 'پرداخت شده' : 'ثبت پرداخت'}
                      >
                        <Check className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenBillModal(calc, selectedArchive.periodLabel)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                        aria-label={`ارسال قبض ${snap.unitName}`}
                        title="مشاهده و ارسال قبض"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : unitResults.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            هنوز واحدی ثبت نشده است. از بخش واحدها، واحدهای ساختمان را اضافه کنید.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
            {unitResults.map((calc) => {
              const { unit, totalPayable } = calc;
              return (
                <div
                  key={unit.id}
                  className={`px-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors ${
                    isCompact ? 'py-2.5' : 'py-3.5'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenBillModal(calc)}
                    className="flex-1 min-w-0 text-right"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#111827] dark:text-slate-100 truncate">
                        {unit.name}
                      </span>
                      {unit.isVacant && (
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">· خالی</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {unit.residentName || 'بدون نام'}
                      {` · ${formatPersianNumber(unit.residents)} نفر`}
                      {unit.messageSent ? ' · پیام ارسال شده' : ''}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-left ml-1">
                      <div className="text-sm font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                        {totalPayable <= 0 ? '۰ تومان' : formatToman(totalPayable, true)}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          unit.paid ? 'text-[var(--accent)]' : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {unit.paid ? 'پرداخت شده' : 'در انتظار پرداخت'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePaid(unit.id)}
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors ${
                        unit.paid
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                      aria-label={unit.paid ? 'لغو وضعیت پرداخت' : 'ثبت پرداخت'}
                      title={unit.paid ? 'پرداخت شده' : 'ثبت پرداخت'}
                    >
                      <Check className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenBillModal(calc)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                      aria-label={`ارسال قبض ${unit.name}`}
                      title="مشاهده و ارسال قبض"
                    >
                      <Send className="w-4 h-4" />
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
