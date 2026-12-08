import React from 'react';
import { Building2, Home, KeyRound, Landmark, Layers, ShieldCheck } from 'lucide-react';
import { AppIconId } from '../types/building';

export const APP_ICON_OPTIONS: { id: AppIconId; label: string }[] = [
  { id: 'building', label: 'آپارتمان' },
  { id: 'home', label: 'خانه' },
  { id: 'landmark', label: 'مجتمع' },
  { id: 'layers', label: 'طبقات' },
  { id: 'key', label: 'کلید' },
  { id: 'shield', label: 'مدیریت' },
];

export function renderAppIconGlyph(iconId: AppIconId, className = 'w-4 h-4') {
  switch (iconId) {
    case 'home':
      return <Home className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'building':
    default:
      return <Building2 className={className} />;
  }
}

interface AppLogoProps {
  iconId: AppIconId;
  customIconUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AppLogo: React.FC<AppLogoProps> = ({ iconId, customIconUrl, size = 'sm' }) => {
  const boxSize =
    size === 'lg' ? 'w-12 h-12 rounded-2xl' : size === 'md' ? 'w-9 h-9 rounded-xl' : 'w-7 h-7 rounded-lg';
  const iconSize = size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-5 h-5' : 'w-4 h-4';

  if (customIconUrl) {
    return (
      <img
        src={customIconUrl}
        alt="لوگوی برنامه"
        referrerPolicy="no-referrer"
        className={`${boxSize} object-cover shrink-0 border border-black/10 dark:border-white/10`}
      />
    );
  }

  return (
    <span className={`${boxSize} bg-[var(--accent)] text-white flex items-center justify-center shrink-0`}>
      {renderAppIconGlyph(iconId, iconSize)}
    </span>
  );
};
