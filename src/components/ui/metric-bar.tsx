import React from 'react';

export interface MetricItem {
  id?: string;
  label: string;
  value: React.ReactNode;
  subtext?: React.ReactNode;
  description?: React.ReactNode;
  dot?: 'present' | 'absent' | 'tardy' | 'excused' | 'neutral' | 'gold';
}

export interface MetricBarProps {
  metrics?: MetricItem[];
  items?: MetricItem[];
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}

const dotColors: Record<string, string> = {
  present: 'bg-emerald-600',
  absent: 'bg-rose-600',
  tardy: 'bg-amber-600',
  excused: 'bg-[#1B365D]',
  neutral: 'bg-slate-400',
  gold: 'bg-[#C29B38]',
};

/**
 * Standardized horizontal description list metric bar adhering to DESIGN.md.
 * Eliminates bulky floating SaaS cards in favor of a clean, structured tally strip.
 */
export function MetricBar({
  metrics,
  items,
  columns = 5,
  className = '',
}: MetricBarProps) {
  const data = items || metrics || [];
  const colGridClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-5',
  }[columns];

  return (
    <dl
      className={`grid ${colGridClass} divide-x divide-[#E2E1DC] border border-[#E2E1DC] rounded-md bg-white overflow-hidden select-none ${className}`}
    >
      {data.map((item, idx) => (
        <div key={item.id || item.label || idx} className="p-3.5 sm:p-4 flex flex-col justify-between">
          <dt className="text-xs text-slate-600 font-medium truncate flex items-center gap-1.5">
            {item.dot && (
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[item.dot]}`}
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
          </dt>
          <dd className="mt-1 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <span className="text-2xl font-semibold text-[#0B2240] tabular-nums">
              {item.value}
            </span>
            {(item.subtext || item.description) && (
              <span className="text-[11px] text-slate-500 font-medium tabular-nums sm:ml-1">
                {item.subtext || item.description}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
