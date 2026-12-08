import React, { useEffect, useState } from 'react';
import { Check, Copy, MessageSquare, Send, Share2, X } from 'lucide-react';
import { BuildingSettings, UnitCalculation } from '../types/building';
import { buildUnitBillMessage } from '../utils/calculator';
import { formatCardNumber, formatToman, normalizeIranPhone } from '../utils/persian';

interface BillSendModalProps {
  calc: UnitCalculation | null;
  settings: BuildingSettings;
  onClose: () => void;
  onMarkSent: (unitId: string) => void;
  onTogglePaid: (unitId: string) => void;
}

export const BillSendModal: React.FC<BillSendModalProps> = ({
  calc,
  settings,
  onClose,
  onMarkSent,
  onTogglePaid,
}) => {
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (calc) {
      setMessageText(buildUnitBillMessage(calc, settings));
      setCopied(false);
    }
  }, [calc, settings]);

  if (!calc) return null;

  const { unit, shares, roundedCurrentCharge, previousBalance, totalPayable } = calc;
  const phone = normalizeIranPhone(unit.phone);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      onMarkSent(unit.id);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleSMS = () => {
    onMarkSent(unit.id);
    const body = encodeURIComponent(messageText);
    const target = phone.sms ? `sms:${phone.sms}?body=${body}` : `sms:?body=${body}`;
    window.location.href = target;
  };

  const handleWhatsApp = () => {
    onMarkSent(unit.id);
    const text = encodeURIComponent(messageText);
    const url = phone.whatsapp
      ? `https://wa.me/${phone.whatsapp}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.location.href = url;
  };

  const handleNativeShare = async () => {
    onMarkSent(unit.id);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `صورت‌حساب ${unit.name} — ${settings.periodLabel}`,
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
        className="w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-[#E5E7EB] dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-4 border-b border-[#E5E7EB] dark:border-slate-800">
          <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#111827] dark:text-slate-100">
                قبض شارژ {unit.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {unit.residentName || 'ساکن'}
                {unit.phone ? ` · ${phone.display}` : ''}
              </p>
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

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Itemized breakdown */}
          <div className="rounded-xl bg-[#F7F8FA] dark:bg-slate-800/60 p-4 space-y-2.5 border border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>ریز محاسبه دوره {settings.periodLabel}</span>
              <span>سهم واحد</span>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-700">
              {shares.length === 0 ? (
                <p className="py-2 text-xs text-slate-500 dark:text-slate-400">هیچ هزینه‌ای برای این واحد محاسبه نشده است.</p>
              ) : (
                shares.map((s) => (
                  <div key={s.expenseId} className="py-2 flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{s.title}</span>
                    <span className="font-medium text-[#111827] dark:text-slate-100 tabular-nums">
                      {formatToman(Math.round(s.amount), true)}
                    </span>
                  </div>
                ))
              )}
              {previousBalance !== 0 && (
                <div className="py-2 flex items-center justify-between text-sm">
                  <span className="text-slate-700 dark:text-slate-300">
                    {previousBalance > 0 ? 'مانده بدهی قبلی' : 'بستانکاری قبلی'}
                  </span>
                  <span
                    className={`font-medium tabular-nums ${
                      previousBalance > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-[var(--accent)]'
                    }`}
                  >
                    {previousBalance > 0
                      ? `+${formatToman(previousBalance, true)}`
                      : `−${formatToman(Math.abs(previousBalance), true)}`}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span className="text-sm font-bold text-[#111827] dark:text-slate-100">مبلغ قابل پرداخت</span>
              <span className="text-lg font-extrabold text-[var(--accent)] tabular-nums">
                {totalPayable <= 0 ? 'تسویه (۰ تومان)' : formatToman(totalPayable, true)}
              </span>
            </div>
            {settings.roundingStep > 0 && Math.abs(roundedCurrentCharge - calc.currentMonthCharge) >= 1 && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                جمع دقیق هزینه‌های این ماه ({formatToman(Math.round(calc.currentMonthCharge), true)}) به نزدیک‌ترین{' '}
                {formatToman(settings.roundingStep, true)} رند شده است.
              </p>
            )}
          </div>

          {/* Active Card Info */}
          {settings.cardNumber && (
            <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] dark:border-slate-800 px-4 py-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400">شماره کارت ارسالی:</span>
              <span dir="ltr" className="font-semibold text-[#111827] dark:text-slate-100 tabular-nums">
                {formatCardNumber(settings.cardNumber)}
              </span>
            </div>
          )}

          {/* Editable message preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="bill-msg-preview" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                متن پیام (قابل ویرایش پیش از ارسال)
              </label>
              <button
                type="button"
                onClick={() => setMessageText(buildUnitBillMessage(calc, settings))}
                className="text-xs text-[var(--accent)] hover:underline"
              >
                بازنشانی متن
              </button>
            </div>
            <textarea
              id="bill-msg-preview"
              rows={8}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-xs sm:text-sm leading-relaxed text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]"
            />
          </div>
        </div>

        {/* Sticky action bar */}
        <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-2xl space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleSMS}
              className="min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all"
            >
              <MessageSquare className="w-4 h-4" />
              <span>ارسال پیامک</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#111827] dark:bg-slate-100 text-white dark:text-[#111827] text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] transition-all"
            >
              <Send className="w-4 h-4" />
              <span>ارسال واتساپ</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleNativeShare}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Share2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>ایتا / تلگرام</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              {copied ? <Check className="w-4 h-4 text-[var(--accent)]" /> : <Copy className="w-4 h-4 text-slate-600 dark:text-slate-300" />}
              <span>{copied ? 'کپی شد' : 'کپی متن'}</span>
            </button>
            <button
              type="button"
              onClick={() => onTogglePaid(unit.id)}
              className={`min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                unit.paid
                  ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{unit.paid ? 'تسویه شد' : 'ثبت پرداخت'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
