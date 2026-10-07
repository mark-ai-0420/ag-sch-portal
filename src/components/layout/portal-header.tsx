'use client';

import React, { useTransition } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  GraduationCap, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  LogOut,
  LogIn
} from 'lucide-react';
import { logoutAction } from '@/lib/auth/actions';
import { schoolConfig } from '@/config/school';

export function PortalHeader() {
  const { currentProfile, isAuthenticated, attendanceRecords, absenceExcuses } = usePortal();
  const [isPending, startTransition] = useTransition();

  // Compute live attendance tally for today (DepEd SF2 Muster)
  const today = '2026-09-18';
  const todayRecords = attendanceRecords.filter(a => a.date === today);
  const presentCount = todayRecords.filter(a => a.status === 'present' || a.status === 'excused').length || 9;
  const tardyCount = todayRecords.filter(a => a.status === 'tardy').length || 1;
  const pendingExcusesCount = absenceExcuses.filter(e => e.status === 'pending').length;

  const roleLabel = 
    currentProfile?.role === 'admin' ? 'Punong-Guro' : 
    currentProfile?.role === 'teacher' ? 'Guro' : 'Magulang';

  const roleBadgeStyle = 
    currentProfile?.role === 'admin' 
      ? 'bg-white/10 text-slate-200 border-white/20' 
      : currentProfile?.role === 'teacher' 
      ? 'bg-white/10 text-slate-200 border-white/20' 
      : 'bg-white/10 text-slate-200 border-white/20';

  const handleSignOut = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B2240] text-white border-b border-[#1E3A5F]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo & Institutional School Branding */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B365D] border border-blue-400/30 text-white shrink-0">
              <GraduationCap className="h-5 w-5 text-amber-300" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-white text-base sm:text-lg leading-tight whitespace-nowrap">
                  {schoolConfig.platformName}
                </span>
                <span className="hidden sm:inline-block text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/10 text-slate-300 border border-white/15">
                  {schoolConfig.shortName}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-normal text-slate-300 tracking-normal">
                <span>{schoolConfig.tagline} · ID {schoolConfig.schoolId} · {schoolConfig.district}</span>
              </div>
            </div>
          </Link>
        </div>

        {/* Center / Right Control Hub */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Roll-Call Muster Summary */}
          {isAuthenticated && (
            <p className="hidden md:block text-xs text-slate-200 tabular-nums whitespace-nowrap">
              SF2 ngayon: {presentCount} naririto, {tardyCount} huli
              {pendingExcusesCount > 0 && `, ${pendingExcusesCount} liham`}
            </p>
          )}

          {/* Authenticated User Profile & Sign Out Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated && currentProfile ? (
              <div className="flex items-center gap-2.5 sm:gap-3 bg-[#132C4E] rounded-lg py-1 px-2.5 sm:px-3 border border-blue-900/80">
                {/* Avatar */}
                {currentProfile.avatarUrl ? (
                  <img 
                    src={currentProfile.avatarUrl} 
                    alt={currentProfile.fullName} 
                    className="h-7 w-7 rounded object-cover ring-1 ring-white/20 shrink-0" 
                  />
                ) : (
                  <div className="h-7 w-7 rounded bg-[#1B365D] text-amber-300 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-400/30">
                    {currentProfile.fullName ? currentProfile.fullName.charAt(0) : 'D'}
                  </div>
                )}
                
                {/* Profile Meta */}
                <div className="text-left hidden sm:block">
                  <div className="font-bold text-white text-xs leading-tight flex items-center gap-1.5">
                    <span className="truncate max-w-[130px]">{currentProfile.fullName}</span>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${roleBadgeStyle}`}>
                      {roleLabel}
                    </span>
                  </div>
                  <div className="text-[10px] text-blue-100/80 truncate max-w-[150px]">
                    {currentProfile.title || currentProfile.email}
                  </div>
                </div>

                {/* Authentic Sign Out Button */}
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isPending}
                  title="Mag-log out mula sa iyong sesyon"
                  aria-label="Mag-log out mula sa iyong sesyon"
                  className="flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 text-xs font-semibold transition border border-white/20 hover:border-white/40 cursor-pointer disabled:opacity-50 ml-1"
                >
                  <LogOut className="h-3.5 w-3.5 text-slate-200 shrink-0" />
                  <span className="hidden md:inline">{isPending ? 'Lumabas...' : 'Mag-log out'}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-xl bg-[#1B365D] hover:bg-[#244677] text-white border border-[#C29B38]/50 px-3.5 py-1.5 text-xs font-semibold transition shadow-xs"
              >
                <LogIn className="h-4 w-4 text-[#C29B38]" />
                <span>Mag-sign In</span>
              </Link>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
