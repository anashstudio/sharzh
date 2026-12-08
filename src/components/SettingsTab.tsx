import React, { useRef, useState } from 'react';
import {
  Check,
  Code2,
  CreditCard,
  Download,
  ExternalLink,
  ImagePlus,
  Monitor,
  Moon,
  Palette,
  Phone,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ArchivedCycle,
  BankCardStyle,
  BuildingSettings,
  NumeralStyle,
  RoundingStep,
  ThemeMode,
  UiDensity,
} from '../types/building';
import {
  detectIranBank,
  formatCardNumber,
  formatPersianNumber,
  formatToman,
  toEnglishDigits,
} from '../utils/persian';
import { ACCENT_PRESETS } from '../utils/theme';
import { APP_ICON_OPTIONS, AppLogo, renderAppIconGlyph } from './AppLogo';

interface SettingsTabProps {
  settings: BuildingSettings;
  archives: ArchivedCycle[];
  onUpdateSettings: (patch: Partial<BuildingSettings>) => void;
  onSelectArchiveInOverview: (archiveId: string) => void;
  onExportJson: () => void;
  onImportJson: (json: string) => boolean;
  onResetDefault: () => void;
}

const ROUNDING_OPTIONS: { value: RoundingStep; label: string }[] = [
  { value: 0, label: 'بدون رند (دقیق)' },
  { value: 1000, label: 'رند به ۱٬۰۰۰ تومان' },
  { value: 5000, label: 'رند به ۵٬۰۰۰ تومان' },
  { value: 10000, label: 'رند به ۱۰٬۰۰۰ تومان' },
  { value: 50000, label: 'رند به ۵۰٬۰۰۰ تومان' },
];

const THEME_MODES: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { id: 'light', label: 'روشن', icon: <Sun className="w-4 h-4" /> },
  { id: 'dark', label: 'تاریک', icon: <Moon className="w-4 h-4" /> },
  { id: 'system', label: 'خودکار گوشی', icon: <Monitor className="w-4 h-4" /> },
];

const CARD_STYLES: { id: BankCardStyle; label: string }[] = [
  { id: 'charcoal', label: 'مشکی کلاسیک' },
  { id: 'accent', label: 'رنگ تم برنامه' },
  { id: 'light', label: 'روشن مینیمال' },
];

const DENSITY_OPTIONS: { id: UiDensity; label: string }[] = [
  { id: 'comfortable', label: 'راحت (استاندارد)' },
  { id: 'compact', label: 'فشرده' },
];

const NUMERAL_OPTIONS: { id: NumeralStyle; label: string }[] = [
  { id: 'fa', label: 'اعداد فارسی (۱۲۳٬۰۰۰)' },
  { id: 'en', label: 'اعداد انگلیسی (123,000)' },
];

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  archives,
  onUpdateSettings,
  onSelectArchiveInOverview,
  onExportJson,
  onImportJson,
  onResetDefault,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [confirmReset, setConfirmReset] = useState(false);

  const detectedBank = detectIranBank(settings.cardNumber);

  const handleCardInput = (raw: string) => {
    const digits = toEnglishDigits(raw).replace(/\D/g, '').slice(0, 16);
    onUpdateSettings({ cardNumber: digits });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result || ''));
      setImportStatus(ok ? 'success' : 'error');
      setTimeout(() => setImportStatus('idle'), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCustomLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/png');
        onUpdateSettings({ appCustomIconUrl: dataUrl });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* App Name & Custom Icon */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AppLogo
              iconId={settings.appIconId}
              customIconUrl={settings.appCustomIconUrl}
              size="md"
            />
            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">نام و آیکون نرم‌افزار</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                نام و لوگوی دلخواه خود را برای نرم‌افزار انتخاب یا تصویر آپلود کنید
              </p>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="set-appname" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            نام نمایشی نرم‌افزار
          </label>
          <input
            id="set-appname"
            type="text"
            value={settings.appName}
            onChange={(e) => onUpdateSettings({ appName: e.target.value })}
            placeholder="مثلاً شارژبان یا مجتمع نگین"
            className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm font-semibold text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            انتخاب آیکون یا آپلود لوگوی اختصاصی
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {APP_ICON_OPTIONS.map((opt) => {
              const active = !settings.appCustomIconUrl && settings.appIconId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ appIconId: opt.id, appCustomIconUrl: '' })}
                  className={`min-h-[48px] px-2 py-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {renderAppIconGlyph(opt.id, 'w-4 h-4')}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center gap-1.5"
            >
              <ImagePlus className="w-4 h-4 text-[var(--accent)]" />
              <span>آپلود تصویر آیکون از گالری</span>
            </button>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleCustomLogoUpload}
              className="hidden"
            />

            {settings.appCustomIconUrl && (
              <button
                type="button"
                onClick={() => onUpdateSettings({ appCustomIconUrl: '' })}
                className="min-h-[42px] px-3 rounded-xl border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف تصویر</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Appearance & Theme Customization */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">تنظیمات ظاهری و شخصی‌سازی</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              حالت روز/شب، رنگ اصلی، نمای کارت بانکی و نوع نمایش اعداد را دلخواه تغییر دهید
            </p>
          </div>
          <Palette className="w-5 h-5 text-[var(--accent)] shrink-0" />
        </div>

        {/* Light / Dark / System Mode */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            حالت نمایش (روز / شب)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {THEME_MODES.map((mode) => {
              const active = settings.themeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onUpdateSettings({ themeMode: mode.id })}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {mode.icon}
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color Swatches */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            رنگ اصلی نرم‌افزار
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ACCENT_PRESETS.map((preset) => {
              const active = settings.accentColor === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateSettings({ accentColor: preset.id })}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[#111827] dark:text-slate-100'
                      : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: preset.hex }}
                    />
                    <span className="truncate">{preset.label}</span>
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bank Card Style */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            طرح باکس شماره کارت در صفحه خلاصه
          </label>
          <div className="grid grid-cols-3 gap-2">
            {CARD_STYLES.map((style) => {
              const active = settings.cardStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onUpdateSettings({ cardStyle: style.id })}
                  className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Density & Numeral Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              تراکم چیدمان لیست‌ها
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DENSITY_OPTIONS.map((opt) => {
                const active = settings.density === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ density: opt.id })}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              نوع نمایش اعداد مبالغ
            </label>
            <div className="grid grid-cols-2 gap-2">
              {NUMERAL_OPTIONS.map((opt) => {
                const active = settings.numeralStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ numeralStyle: opt.id })}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Building & Card Settings */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">مشخصات ساختمان و کارت بانکی</h2>
          <CreditCard className="w-5 h-5 text-[var(--accent)]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="set-bname" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              نام مجتمع یا ساختمان
            </label>
            <input
              id="set-bname"
              type="text"
              value={settings.buildingName}
              onChange={(e) => onUpdateSettings({ buildingName: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="set-period" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              عنوان دوره جاری
            </label>
            <input
              id="set-period"
              type="text"
              value={settings.periodLabel}
              onChange={(e) => onUpdateSettings({ periodLabel: e.target.value })}
              placeholder="مثلاً آذر ۱۴۰۵"
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="set-card" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              شماره کارت ۱۶ رقمی (جهت ارسال در پیام)
            </label>
            {detectedBank && (
              <span className="text-xs font-semibold text-[var(--accent)]">{detectedBank}</span>
            )}
          </div>
          <input
            id="set-card"
            type="text"
            dir="ltr"
            inputMode="numeric"
            value={formatCardNumber(settings.cardNumber)}
            onChange={(e) => handleCardInput(e.target.value)}
            placeholder="6037 - 9975 - 1234 - 5678"
            className="w-full min-h-[46px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-base font-bold tracking-wider tabular-nums text-left text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="set-owner" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              نام صاحب کارت / حساب
            </label>
            <input
              id="set-owner"
              type="text"
              value={settings.cardOwner}
              onChange={(e) => onUpdateSettings({ cardOwner: e.target.value })}
              placeholder="مثلاً صندوق ساختمان نگین"
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="set-sheba" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              شماره شبا (اختیاری)
            </label>
            <input
              id="set-sheba"
              type="text"
              dir="ltr"
              value={settings.shebaNumber}
              onChange={(e) => onUpdateSettings({ shebaNumber: e.target.value })}
              placeholder="IR..."
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm tabular-nums text-left text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Calculation & Message Format Settings */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">تنظیمات محاسبه و متن پیام</h2>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            نحوه رند کردن مبلغ نهایی هر واحد
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ROUNDING_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateSettings({ roundingStep: opt.value })}
                className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                  settings.roundingStep === opt.value
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-800/70 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-[#111827] dark:text-slate-100">درج ریز هزینه‌ها در پیام</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              مبلغ آب، برق، نظافت و سایر موارد به‌صورت جداگانه در پیام نوشته شود
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.includeBreakdownInMessage}
            onChange={(e) => onUpdateSettings({ includeBreakdownInMessage: e.target.checked })}
            className="w-5 h-5 accent-[var(--accent)] rounded"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="set-greet" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              شروع پیام
            </label>
            <input
              id="set-greet"
              type="text"
              value={settings.customGreeting}
              onChange={(e) => onUpdateSettings({ customGreeting: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="set-foot" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              متن پایانی پیام
            </label>
            <input
              id="set-foot"
              type="text"
              value={settings.customFooter}
              onChange={(e) => onUpdateSettings({ customFooter: e.target.value })}
              className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-sm text-[#111827] dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Archived Monthly Cycles */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">سوابق و بایگانی ماه‌های گذشته</h2>
        {archives.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            هنوز دوره‌ای بایگانی نشده است. از صفحه «خلاصه» با گزینه «بستن و ذخیره ماه» می‌توانید سوابق هر ماه را ثبت کنید.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
            {archives.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectArchiveInOverview(item.id)}
                className="w-full py-3 flex items-center justify-between gap-3 text-sm text-right hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-lg px-2 -mx-2 transition-colors"
              >
                <div>
                  <div className="font-bold text-[#111827] dark:text-slate-100">{item.periodLabel}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {formatPersianNumber(item.paidCount)} از {formatPersianNumber(item.unitsCount)} واحد تسویه · مشاهده جزئیات
                  </div>
                </div>
                <div className="text-left tabular-nums">
                  <div className="font-bold text-[#111827] dark:text-slate-100">{formatToman(item.totalAmount, true)}</div>
                  <div className="text-xs text-[var(--accent)]">وصولی: {formatToman(item.collectedAmount, true)}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Backup & Reset */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">پشتیبان‌گیری و مدیریت اطلاعات</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          تمامی اطلاعات و سوابق ماه‌ها در حافظه گوشی شما نگهداری می‌شود. برای انتقال به گوشی جدید می‌توانید خروجی بگیرید.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 text-[var(--accent)]" />
            <span>ذخیره فایل پشتیبان</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#111827] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>بازیابی فایل پشتیبان</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          {confirmReset ? (
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                setConfirmReset(false);
              }}
              className="min-h-[44px] px-3 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
            >
              تایید بازنشانی کامل
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-3 rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-800 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>بازنشانی نمونه</span>
            </button>
          )}
        </div>
        {importStatus === 'success' && (
          <p className="text-xs font-semibold text-[var(--accent)]">اطلاعات با موفقیت بازیابی شد.</p>
        )}
        {importStatus === 'error' && (
          <p className="text-xs font-semibold text-red-600 dark:text-red-400">فایل انتخاب‌شده معتبر نیست.</p>
        )}
      </section>

      {/* Compact Software Creator Card (Fixed / Read-Only) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <Code2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span className="font-semibold text-[#111827] dark:text-slate-100">طراحی و پیاده‌سازی:</span>
            <a
              href="https://zaiem-co.ir"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex items-center gap-1 min-h-[36px] font-semibold text-[var(--accent)] underline underline-offset-4 hover:opacity-80 transition-opacity"
            >
              <span>zaiem-co.ir</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
          <a
            href="tel:09131135788"
            className="inline-flex items-center gap-1.5 min-h-[36px] text-slate-700 dark:text-slate-200 hover:text-[var(--accent)] transition-colors tabular-nums"
          >
            <Phone className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span>تماس:</span>
            <span dir="ltr" className="font-semibold underline underline-offset-4">
              09131135788
            </span>
          </a>
        </div>
      </section>
    </div>
  );
};
