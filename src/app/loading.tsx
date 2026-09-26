import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Ikinakarga ang Daine Portal...">
      
      {/* Top Header Controls Bar Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-64 sm:w-80 bg-slate-200 rounded-lg" />
            <div className="h-5 w-28 bg-blue-100 rounded-full" />
          </div>
          <div className="h-4 w-52 bg-slate-100 rounded" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-36 bg-slate-200 rounded-xl" />
          <div className="h-9 w-32 bg-slate-100 rounded-xl" />
        </div>
      </div>

      {/* Monthly Summary Counter Cards Skeleton (5 Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div 
            key={i} 
            className="p-3.5 rounded-xl bg-white border border-[#E5E0D8] shadow-xs space-y-2"
          >
            <div className="h-3 w-20 bg-slate-200 rounded" />
            <div className="h-6 w-12 bg-slate-300 rounded" />
            <div className="h-2.5 w-24 bg-slate-100 rounded" />
          </div>
        ))}
      </div>

      {/* Tactile Pocket Chart Felt Board Container Skeleton */}
      <div className="cubby-card bg-white border border-[#E5E0D8] overflow-hidden shadow-xs">
        
        {/* Warm Oak Top Trim */}
        <div className="h-2 w-full wood-trim" />

        {/* Pocket Chart Felt Banner */}
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="brass-plaque inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase">
              <span className="brass-rivet" />
              <span>POCKET CHART SKELETON</span>
              <span className="brass-rivet" />
            </span>
            <div className="h-4 w-48 bg-slate-200 rounded" />
          </div>
          <div className="h-3 w-32 bg-slate-200 rounded" />
        </div>

        {/* Felt Board Cubby Slots Roster */}
        <div className="felt-board p-4 sm:p-6 divide-y divide-slate-200/80">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div 
              key={i} 
              className="py-4 px-2 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              {/* Learner Portrait & Name Skeleton */}
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-xl bg-slate-300 ring-1 ring-slate-200 shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-4 w-36 sm:w-48 bg-slate-300 rounded" />
                  <div className="flex items-center gap-2">
                    <div className="h-3.5 w-24 bg-[#E8E1D3] rounded" />
                    <div className="h-3.5 w-12 bg-blue-100 rounded" />
                    <div className="h-3.5 w-12 bg-amber-100 rounded" />
                  </div>
                </div>
              </div>

              {/* Status Pills Skeleton */}
              <div className="flex items-center gap-2">
                <div className="h-10 w-24 bg-slate-200 rounded-xl" />
                <div className="h-10 w-20 bg-slate-200 rounded-xl" />
                <div className="h-10 w-20 bg-slate-200 rounded-xl" />
                <div className="h-10 w-10 bg-slate-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Bar Skeleton */}
        <div className="p-4 bg-[#FAF6EE] border-t border-[#E5E0D8] flex items-center justify-between">
          <div className="h-3 w-64 bg-slate-200 rounded" />
          <div className="h-8 w-40 bg-slate-300 rounded-xl" />
        </div>

      </div>

    </div>
  );
}
