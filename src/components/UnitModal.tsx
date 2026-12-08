import React, { useEffect, useState } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { Unit } from '../types/building';
import { formatPersianNumber, toEnglishDigits } from '../utils/persian';
import { NumericInput } from './NumericInput';

interface UnitModalProps {
  isOpen: boolean;
  unit: Unit | null;
  nextUnitNumber: number;
  onClose: () => void;
  onSave: (unit: Unit) => void;
  onDelete?: (id: string) => void;
}

export const UnitModal: React.FC<UnitModalProps> = ({
  isOpen,
  unit,
  nextUnitNumber,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [floor, setFloor] = useState('');
  const [residentName, setResidentName] = useState('');
  const [phone, setPhone] = useState('');
  const [residents, setResidents] = useState(2);
  const [area, setArea] = useState(100);
  const [coefficient, setCoefficient] = useState(1);
  const [isVacant, setIsVacant] = useState(false);
  const [previousBalance, setPreviousBalance] = useState(0);
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfirmDelete(false);
      if (unit) {
        setName(unit.name);
        setFloor(unit.floor);
        setResidentName(unit.residentName);
        setPhone(unit.phone);
        setResidents(unit.residents);
        setArea(unit.area);
        setCoefficient(unit.coefficient);
        setIsVacant(unit.isVacant);
        setPreviousBalance(unit.previousBalance);
        setNote(unit.note || '');
      } else {
        setName(`واحد ${formatPersianNumber(nextUnitNumber)}`);
        setFloor('');
        setResidentName('');
        setPhone('');
        setResidents(2);
        setArea(100);
        setCoefficient(1);
        setIsVacant(false);
        setPreviousBalance(0);
        setNote('');
      }
    }
  }, [isOpen, unit, nextUnitNumber]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: unit ? unit.id : `u-${Date.now()}`,
      name: name.trim(),
      floor: floor.trim(),
      residentName: residentName.trim(),
      phone: toEnglishDigits(phone).trim(),
      residents: isVacant ? 0 : Math.max(0, residents),
      area: Math.max(1, area),
      coefficient: Math.max(0, coefficient),
      isVacant,
      previousBalance,
      paid: unit ? unit.paid : false,
      messageSent: unit ? unit.messageSent : false,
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
              {unit ? `ویرایش ${unit.name}` : 'افزودن واحد جدید'}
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="u-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                شماره / نام واحد
              </label>
              <input
                id="u-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً واحد ۱"
                className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="u-floor" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                طبقه (اختیاری)
              </label>
              <input
                id="u-floor"
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="مثلاً طبقه ۲"
                className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="u-resident" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                نام ساکن یا مالک
              </label>
              <input
                id="u-resident"
                type="text"
                value={residentName}
                onChange={(e) => setResidentName(e.target.value)}
                placeholder="مثلاً آقای محمدی"
                className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="u-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                شماره موبایل (جهت پیامک و واتساپ)
              </label>
              <input
                id="u-phone"
                type="tel"
                dir="ltr"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 tabular-nums text-left focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          {/* Vacant toggle */}
          <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-800/70 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#111827] dark:text-slate-100">واحد خالی است</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                تعداد ساکنین صفر در نظر گرفته می‌شود و هزینه‌های نفری لحاظ نمی‌گردد
              </div>
            </div>
            <input
              type="checkbox"
              checked={isVacant}
              onChange={(e) => {
                const checked = e.target.checked;
                setIsVacant(checked);
                if (checked) setResidents(0);
                else if (residents === 0) setResidents(1);
              }}
              className="w-5 h-5 accent-[var(--accent)] rounded"
            />
          </label>

          {/* Residents stepper + Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                تعداد ساکنین (نفر)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isVacant || residents <= 0}
                  onClick={() => setResidents((r) => Math.max(0, r - 1))}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
                  aria-label="کاهش نفرات"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 min-h-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-800/70 text-sm font-bold text-[#111827] dark:text-slate-100 tabular-nums">
                  {formatPersianNumber(isVacant ? 0 : residents)} نفر
                </div>
                <button
                  type="button"
                  disabled={isVacant}
                  onClick={() => setResidents((r) => r + 1)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40"
                  aria-label="افزایش نفرات"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="u-area" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                متراژ واحد
              </label>
              <NumericInput
                id="u-area"
                value={area}
                onChange={setArea}
                suffix="متر"
                placeholder="100"
              />
            </div>
          </div>

          {/* Coefficient */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="u-coeff" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                ضریب سهم واحد (برای هزینه‌های ضریبی)
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">پیش‌فرض: ۱</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[0.5, 1, 1.5, 2].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCoefficient(val)}
                  className={`min-h-[44px] rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                    coefficient === val
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {val.toLocaleString('fa-IR')}×
                </button>
              ))}
              <NumericInput
                id="u-coeff"
                value={coefficient}
                onChange={setCoefficient}
                allowDecimal
                placeholder="1"
              />
            </div>
          </div>

          {/* Previous balance */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="u-prev" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                مانده از قبل (بدهی مثبت / بستانکاری منفی)
              </label>
            </div>
            <NumericInput
              id="u-prev"
              value={previousBalance}
              onChange={setPreviousBalance}
              allowNegative
              suffix="تومان"
              placeholder="0"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              برای بدهی قبلی عدد مثبت و برای بستانکاری یا تخفیف عدد منفی (مثلاً -50000) وارد کنید.
            </p>
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[var(--accent)] text-white text-sm font-bold hover:bg-[var(--accent-hover)] active:scale-[0.99] transition-all"
            >
              {unit ? 'ذخیره تغییرات' : 'افزودن واحد'}
            </button>
            {unit && onDelete && (
              confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(unit.id);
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
                  aria-label="حذف واحد"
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
