import { AccentThemeId, ThemeMode } from '../types/building';

export interface AccentPreset {
  id: AccentThemeId;
  label: string;
  hex: string;
  hoverHex: string;
  softRgba: string;
  ringRgba: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'emerald',
    label: 'سبز زمردی',
    hex: '#0D6E5C',
    hoverHex: '#095547',
    softRgba: 'rgba(13, 110, 92, 0.12)',
    ringRgba: 'rgba(13, 110, 92, 0.2)',
  },
  {
    id: 'ocean',
    label: 'آبی نفتی',
    hex: '#0369A1',
    hoverHex: '#075985',
    softRgba: 'rgba(3, 105, 161, 0.12)',
    ringRgba: 'rgba(3, 105, 161, 0.2)',
  },
  {
    id: 'indigo',
    label: 'سرمه‌ای کلاسیک',
    hex: '#3730A3',
    hoverHex: '#312E81',
    softRgba: 'rgba(55, 48, 163, 0.12)',
    ringRgba: 'rgba(55, 48, 163, 0.2)',
  },
  {
    id: 'plum',
    label: 'بنفش آلوئی',
    hex: '#6D28D9',
    hoverHex: '#5B21B6',
    softRgba: 'rgba(109, 40, 217, 0.12)',
    ringRgba: 'rgba(109, 40, 217, 0.2)',
  },
  {
    id: 'crimson',
    label: 'زرشکی گرم',
    hex: '#9F1239',
    hoverHex: '#881337',
    softRgba: 'rgba(159, 18, 57, 0.12)',
    ringRgba: 'rgba(159, 18, 57, 0.2)',
  },
  {
    id: 'amber',
    label: 'مسی کهربایی',
    hex: '#B45309',
    hoverHex: '#92400E',
    softRgba: 'rgba(180, 83, 9, 0.12)',
    ringRgba: 'rgba(180, 83, 9, 0.2)',
  },
];

export function applyThemeToDocument(themeMode: ThemeMode, accentId: AccentThemeId): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);

  root.classList.toggle('dark', isDark);

  const preset = ACCENT_PRESETS.find((p) => p.id === accentId) || ACCENT_PRESETS[0];
  root.style.setProperty('--accent', preset.hex);
  root.style.setProperty('--accent-hover', preset.hoverHex);
  root.style.setProperty('--accent-soft', preset.softRgba);
  root.style.setProperty('--accent-ring', preset.ringRgba);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#0F172A' : preset.hex);
  }
}
