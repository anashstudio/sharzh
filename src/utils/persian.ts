import { NumeralStyle } from '../types/building';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

let currentNumeralStyle: NumeralStyle = 'fa';

export function setDisplayNumeralStyle(style: NumeralStyle): void {
  currentNumeralStyle = style;
}

/**
 * Convert Persian/Arabic numerals to ASCII digits for parsing and tel/sms/wa links.
 */
export function toEnglishDigits(input: string): string {
  let out = input;
  for (let i = 0; i < 10; i++) {
    out = out.replaceAll(PERSIAN_DIGITS[i], String(i)).replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return out;
}

/**
 * Format a number with configured digits and thousand separators.
 */
export function formatToman(amount: number, withUnit = false): string {
  const rounded = Math.round(amount);
  const locale = currentNumeralStyle === 'en' ? 'en-US' : 'fa-IR';
  const formatted = new Intl.NumberFormat(locale).format(Math.abs(rounded));
  const prefix = rounded < 0 ? '−' : '';
  return withUnit ? `${prefix}${formatted} تومان` : `${prefix}${formatted}`;
}

export function formatPersianNumber(num: number): string {
  const locale = currentNumeralStyle === 'en' ? 'en-US' : 'fa-IR';
  return new Intl.NumberFormat(locale).format(num);
}

/**
 * Parse numeric input (supports Persian/Arabic digits and commas).
 */
export function parseNumberInput(value: string): number {
  const cleaned = toEnglishDigits(value).replace(/[^0-9.-]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Format 16-digit Iranian bank card number as XXXX - XXXX - XXXX - XXXX
 */
export function formatCardNumber(raw: string, persianDigits = false): string {
  const digits = toEnglishDigits(raw).replace(/\D/g, '').slice(0, 16);
  const groups = digits.match(/.{1,4}/g) || [];
  const joined = groups.join(' - ');
  if (!persianDigits) return joined;
  return joined.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/**
 * Clean 16-digit raw card string for easy copy inside SMS/WhatsApp
 */
export function formatCardCompact(raw: string): string {
  const digits = toEnglishDigits(raw).replace(/\D/g, '').slice(0, 16);
  const groups = digits.match(/.{1,4}/g) || [];
  return groups.join('-');
}

const IRAN_BANK_BINS: Record<string, string> = {
  '603799': 'بانک ملی ایران',
  '589210': 'بانک سپه',
  '627648': 'بانک توسعه صادرات',
  '627961': 'بانک صنعت و معدن',
  '603770': 'بانک کشاورزی',
  '628023': 'بانک مسکن',
  '627760': 'پست بانک ایران',
  '502908': 'بانک توسعه تعاون',
  '627412': 'بانک اقتصاد نوین',
  '622106': 'بانک پارسیان',
  '502229': 'بانک پاسارگاد',
  '627488': 'بانک کارآفرین',
  '621986': 'بانک سامان',
  '639346': 'بانک سینا',
  '639607': 'بانک سرمایه',
  '636214': 'بانک آینده',
  '502806': 'بانک شهر',
  '504706': 'بانک شهر',
  '502938': 'بانک دی',
  '603769': 'بانک صادرات ایران',
  '610433': 'بانک ملت',
  '627353': 'بانک تجارت',
  '585983': 'بانک تجارت',
  '589463': 'بانک رفاه کارگران',
  '627381': 'بانک انصار',
  '639370': 'بانک مهر اقتصاد',
  '606373': 'بانک قرض‌الحسنه مهر ایران',
  '504172': 'بانک رسالت',
  '505785': 'بانک ایران زمین',
  '636949': 'بانک حکمت ایرانیان',
  '505416': 'بانک گردشگری',
  '505801': 'بانک کوثر',
  '628157': 'موسسه اعتباری توسعه',
  '639599': 'بانک قوامین',
  '62198619': 'بلوبانک (سامان)',
};

export function detectIranBank(cardNumber: string): string {
  const digits = toEnglishDigits(cardNumber).replace(/\D/g, '');
  if (digits.length < 6) return '';
  if (digits.length >= 8 && IRAN_BANK_BINS[digits.slice(0, 8)]) {
    return IRAN_BANK_BINS[digits.slice(0, 8)];
  }
  return IRAN_BANK_BINS[digits.slice(0, 6)] || '';
}

/**
 * Normalize Iranian mobile number for SMS and WhatsApp links
 */
export function normalizeIranPhone(raw: string): { sms: string; whatsapp: string; display: string } {
  const digits = toEnglishDigits(raw).replace(/\D/g, '');
  let local = digits;
  if (digits.startsWith('98') && digits.length >= 12) {
    local = '0' + digits.slice(2);
  } else if (digits.startsWith('9') && digits.length === 10) {
    local = '0' + digits;
  }

  const wa = local.startsWith('0') ? '98' + local.slice(1) : local;
  return {
    sms: local,
    whatsapp: wa,
    display: local,
  };
}
