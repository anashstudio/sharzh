import React, { useState } from 'react';
import { formatPersianNumber, parseNumberInput, toEnglishDigits } from '../utils/persian';

interface NumericInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  allowNegative?: boolean;
  allowDecimal?: boolean;
  suffix?: string;
  className?: string;
  id?: string;
}

export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  placeholder,
  allowNegative = false,
  allowDecimal = false,
  suffix,
  className = '',
  id,
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const handleFocus = () => {
    setFocused(true);
    setDraft(value === 0 ? '' : String(value));
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseNumberInput(draft);
    const finalVal = allowNegative ? parsed : Math.max(0, parsed);
    onChange(allowDecimal ? finalVal : Math.round(finalVal));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = toEnglishDigits(e.target.value);
    const pattern = allowNegative
      ? allowDecimal
        ? /[^0-9.-]/g
        : /[^0-9-]/g
      : allowDecimal
      ? /[^0-9.]/g
      : /[^0-9]/g;
    const sanitized = raw.replace(pattern, '');
    setDraft(sanitized);

    const parsed = Number(sanitized);
    if (Number.isFinite(parsed)) {
      onChange(allowNegative ? parsed : Math.max(0, parsed));
    } else if (sanitized === '' || sanitized === '-') {
      onChange(0);
    }
  };

  const displayValue = focused
    ? draft
    : value === 0
    ? ''
    : allowDecimal
    ? String(value)
    : formatPersianNumber(value);

  return (
    <div className="relative flex items-center">
      <input
        id={id}
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        dir="ltr"
        value={displayValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-medium text-[#111827] dark:text-slate-100 tabular-nums text-left focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)] ${
          suffix ? 'pl-14' : ''
        } ${className}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute left-3 text-xs text-slate-500 dark:text-slate-400 select-none">
          {suffix}
        </span>
      )}
    </div>
  );
};
