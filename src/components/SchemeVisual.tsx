import { useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  HeartPulse,
  Home,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import type { SchemeCategory } from '../types';

const CATEGORY_ICON_MAP: Record<SchemeCategory, typeof GraduationCap> = {
  education: GraduationCap,
  agriculture: Sprout,
  healthcare: HeartPulse,
  employment: Briefcase,
  women_welfare: Users,
  social_welfare: ShieldCheck,
  housing: Home,
};

const CATEGORY_SURFACE: Record<SchemeCategory, string> = {
  education: 'from-[#0B1F3A] to-[#163A63]',
  agriculture: 'from-[#09474A] to-[#0D7377]',
  healthcare: 'from-[#0B3948] to-[#0D7377]',
  employment: 'from-[#102A43] to-[#1F4A73]',
  women_welfare: 'from-[#122E52] to-[#095C60]',
  social_welfare: 'from-[#0B1F3A] to-[#234366]',
  housing: 'from-[#0C2D48] to-[#0D6266]',
};

interface SchemeVisualProps {
  category: SchemeCategory;
  imagePath?: string;
  alt: string;
  className?: string;
  compact?: boolean;
}

export function SchemeVisual({
  category,
  imagePath,
  alt,
  className = 'h-40 w-full',
  compact = false,
}: SchemeVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = CATEGORY_ICON_MAP[category];
  const gradient = CATEGORY_SURFACE[category];

  if (imagePath && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#E9EEF5] ${className}`}>
        <img
          src={imagePath}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#071529]/55 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} flex items-center justify-between px-5 ${className}`}
      aria-label={alt}
    >
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 20%, rgba(196, 150, 44, 0.6) 0%, transparent 50%), linear-gradient(120deg, transparent 48%, rgba(255,255,255,0.22) 48.5%, rgba(255,255,255,0.22) 49%, transparent 49.5%)',
        }}
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-3 text-white">
        <div
          className={`${compact ? 'w-9 h-9' : 'w-11 h-11'} rounded-lg border border-white/25 bg-white/10 flex items-center justify-center`}
        >
          <Icon className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
        </div>
        {!compact && (
          <div className="h-px w-10 bg-[#C4962C]/80" aria-hidden="true" />
        )}
      </div>
      <div className="relative text-white/20" aria-hidden="true">
        <Icon className={compact ? 'w-14 h-14' : 'w-20 h-20'} strokeWidth={1.1} />
      </div>
    </div>
  );
}

export function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: SchemeCategory;
  className?: string;
}) {
  const Icon = CATEGORY_ICON_MAP[category];
  return <Icon className={className} />;
}
