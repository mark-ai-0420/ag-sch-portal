import React from 'react';

export type StatusDotVariant = 'present' | 'absent' | 'tardy' | 'excused' | 'neutral' | 'gold';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'subtle';
  dot?: StatusDotVariant;
  children: React.ReactNode;
}

const dotColors: Record<StatusDotVariant, string> = {
  present: 'bg-emerald-600',
  absent: 'bg-rose-600',
  tardy: 'bg-amber-600',
  excused: 'bg-[#1B365D]',
  neutral: 'bg-slate-400',
  gold: 'bg-[#C29B38]',
};

/**
 * Calm, dignified administrative badge conforming to DESIGN.md.
 * Replaces saturated "AI vibe coded" pills with neutral parchment surfaces
 * and isolated, high-signal status dots.
 */
export function Badge({
  variant = 'default',
  dot,
  className = '',
  children,
  ...props
}: BadgeProps) {
  const baseStyles = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold select-none';
  
  const variantStyles = {
    default: 'bg-[#F8F7F4] text-slate-800 border border-[#E2E1DC]',
    outline: 'bg-white text-slate-800 border border-[#D6D3CB]',
    subtle: 'bg-[#F2F1ED] text-slate-700 border border-[#E2E1DC]',
  };

  return (
    <span
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[dot]}`}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
