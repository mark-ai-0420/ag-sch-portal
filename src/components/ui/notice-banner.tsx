import React from 'react';
import { AlertTriangle, Info, ShieldAlert, CheckCircle2 } from 'lucide-react';

export type NoticeVariant = 'neutral' | 'warning' | 'calamity' | 'privacy';

export interface NoticeBannerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: NoticeVariant;
  title?: string;
  children: React.ReactNode;
}

const variantConfig: Record<
  NoticeVariant,
  {
    container: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    titleColor: string;
  }
> = {
  neutral: {
    container: 'bg-[#F8F7F4] border-[#E2E1DC] text-slate-700',
    icon: Info,
    iconColor: 'text-[#0B2240]',
    titleColor: 'text-[#0B2240]',
  },
  warning: {
    container: 'bg-[#FBF8F1] border-[#E8DFD0] text-slate-800',
    icon: AlertTriangle,
    iconColor: 'text-[#C29B38]',
    titleColor: 'text-[#0B2240]',
  },
  calamity: {
    container: 'bg-[#FBF8F1] border-[#E8DFD0] text-slate-800',
    icon: ShieldAlert,
    iconColor: 'text-[#C29B38]',
    titleColor: 'text-[#0B2240]',
  },
  privacy: {
    container: 'bg-[#F8F7F4] border-[#E2E1DC] text-slate-700',
    icon: CheckCircle2,
    iconColor: 'text-[#0B2240]',
    titleColor: 'text-[#0B2240]',
  },
};

/**
 * Dignified administrative notice banner conforming to DESIGN.md.
 * Replaces loud neon alerts with calm, authoritative institutional callouts.
 */
export function NoticeBanner({
  variant = 'neutral',
  title,
  children,
  className = '',
  ...props
}: NoticeBannerProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div
      role="region"
      aria-label={title || 'Administrative Notice'}
      className={`rounded-md border p-3.5 text-xs sm:text-sm flex items-start gap-3 ${config.container} ${className}`}
      {...props}
    >
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="space-y-0.5 flex-1 leading-relaxed">
        {title && <h3 className={`font-semibold ${config.titleColor}`}>{title}</h3>}
        <div className="text-slate-600 font-normal leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
