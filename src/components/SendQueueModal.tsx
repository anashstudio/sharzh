import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, MessageSquare, Send, Share2, X } from 'lucide-react';
import { BuildingSettings, UnitCalculation } from '../types/building';
import { buildUnitBillMessage } from '../utils/calculator';
import { formatToman, normalizeIranPhone } from '../utils/persian';

interface SendQueueModalProps {
  isOpen: boolean;
  onClose: () => void;
  unitResults: UnitCalculation[];
  settings: BuildingSettings;
  onMarkSent: (unitId: string) => void;
}

export const SendQueueModal: React.FC<SendQueueModalProps> = ({
  isOpen,
  onClose,
  unitResults,
  settings,
  onMarkSent,
}) => {
  const [filterMode, setFilterMode] = useState<'unsent' | 'unpaid' | 'all'>('unpaid');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const queue = useMemo(() => {
    const payable = unitResults.filter((r) => r.totalPayable > 0);
    if (filterMode === 'unsent') return payable.filter((r) => !r.unit.messageSent);
    if (filterMode === 'unpaid') return payable.filter((r) => !r.unit.paid);
    return payable;
  }, [unitResults, filterMode]);

  if (!isOpen) return null;

  const safeIndex = Math.min(currentIndex, Math.max(0, queue.length - 1));
  const current = queue[safeIndex];
  const messageText = current ? buildUnitBillMessage(current, settings) : '';
  const phone = current ? normalizeIranPhone(current.unit.phone) : { sms: '', whatsapp: '', display: '' };

  const advanceNext = () => {
    if (safeIndex < queue.length - 1) {
      setCurrentIndex(safeIndex + 1);
    }
  };

  const handleSMS = () => {
    if (!current) return;
    onMarkSent(current.unit.id);
    const body = encodeURIComponent(messageText);
    window.location.href = phone.sms ? `sms:${phone.sms}?body=${body}` : `sms:?body=${body}`;
  };

  const handleWhatsApp = () => {
    if (!current) return;
    onMarkSent(current.unit.id);
    const text = encodeURIComponent(messageText);
    window.location.href = phone.whatsapp
      ? `https://wa.me/${phone.whatsapp}?text=${text}`
      : `https://wa.me/?text=${text}`;
  };

  const handleShare = async () => {
    if (!current) return;
    onMarkSent(current.unit.id);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `قبض ${current.unit.name}`,
          text: messageText,
        });
      } catch {
        // Ignore cancel
      }
    }
  };

  const handleCopyAndNext = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(messageText);
      setCopiedId(current.unit.id);
      onMarkSent(current.unit.id);
      setTimeout(() => {
        setCopiedId(null);
        advanceNext();
      }, 650);
    } catch {
      // Ignore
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
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#111827] dark:text-slate-100">صف ارسال سریع به واحدها</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                ارسال پشت‌سرهم قبض شارژ و شماره کارت برای ساکنین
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

          <div className="mt-3 flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(
              [
                { id: 'unpaid', label: 'بدهکاران' },
                { id: 'unsent', label: 'ارسال‌نشده‌ها' },
                { id: 'all', label: 'همه واحدها' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilterMode(tab.id);
                  setCurrentIndex(0);
                }}
                className={`flex-1 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  filterMode === tab.id
                    ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!current ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#111827] dark:text-slate-100">واحدی در این صف باقی نمانده است</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                فیلتر بالا را تغییر دهید تا واحدهای دیگر نمایش داده شوند.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Step header */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
                  className="min-h-[40px] px-3 flex items-center gap-1 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>قبلی</span>
                </button>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                  {safeIndex + 1} از {queue.length}
                </span>
                <button
                  type="button"
                  disabled={safeIndex >= queue.length - 1}
                  onClick={advanceNext}
                  className="min-h-[40px] px-3 flex items-center gap-1 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
                >
                  <span>بعدی</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Current Unit Highlight */}
              <div className="rounded-xl bg-[#F7F8FA] dark:bg-slate-800/70 border border-[#E5E7EB] dark:border-slate-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#111827] dark:text-slate-100">
                    {current.unit.name} — {current.unit.residentName || 'ساکن'}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {phone.display || 'شماره تماس ثبت نشده'}
                    {current.unit.messageSent ? ' · ارسال شده' : ' · در انتظار ارسال'}
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <div className="text-base font-extrabold text-[var(--accent)] tabular-nums">
                    {formatToman(current.totalPayable, true)}
                  </div>
                </div>
              </div>

              {/* Message Preview */}
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 rounded-xl p-3.5 max-h-56 overflow-y-auto">
                {messageText}
              </pre>
            </div>
          )}
        </div>

        {current && (
          <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-2xl space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleSMS}
                className="min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)]"
              >
                <MessageSquare className="w-4 h-4" />
                <span>ارسال پیامک</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsApp}
                className="min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#111827] dark:bg-slate-100 text-white dark:text-[#111827] text-sm font-semibold hover:bg-slate-800 dark:hover:bg-white"
              >
                <Send className="w-4 h-4" />
                <span>ارسال واتساپ</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyAndNext}
                className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {copiedId === current.unit.id ? (
                  <Check className="w-4 h-4 text-[var(--accent)]" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                )}
                <span>{copiedId === current.unit.id ? 'کپی شد' : 'کپی متن و بعدی'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Share2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                <span>سایر پیام‌رسان‌ها</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
