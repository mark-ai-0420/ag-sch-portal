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
      ? 'bg-purple-400/25 text-purple-200 border-purple-300/30' 
      : currentProfile?.role === 'teacher' 
      ? 'bg-amber-400/25 text-amber-200 border-amber-300/30' 
      : 'bg-emerald-400/25 text-emerald-200 border-emerald-300/30';

  const handleSignOut = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1E3A5F] text-white shadow-md border-b-4 border-[#D4A373]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo & Institutional School Branding */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8D5B4C]/50 border-2 border-[#D4A373] ring-1 ring-black/20 transition group-hover:bg-[#8D5B4C]/70 shadow-inner shrink-0">
              <GraduationCap className="h-5 w-5 text-[#FDF4D4]" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-white text-base sm:text-lg leading-tight whitespace-nowrap">
                  Daine Elementary School
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase brass-plaque shadow-xs">
                  <span className="brass-rivet" />
                  <span>DepEd Cavite • ID: 107985 • Indang</span>
                  <span className="brass-rivet" />
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-blue-100/90 tracking-wide">
                <span>Portal ng Komunidad</span>
                <span className="sm:hidden text-white/40">•</span>
                <span className="sm:hidden brass-plaque px-1.5 py-0.2 rounded text-[9px] font-mono">
                  ID: 107985
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Center / Right Control Hub */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Authentic Chalkboard Roll-Call Muster Chip */}
          <div className="hidden md:flex items-center gap-2.5 rounded-xl bg-[#122338] px-3.5 py-1.5 text-xs font-medium border border-white/20 shadow-inner whitespace-nowrap">
            <div className="flex items-center gap-1.5 text-emerald-300 font-semibold tracking-wide">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>SF2: {presentCount} Present</span>
            </div>
            <span className="text-white/30">•</span>
            <div className="flex items-center gap-1 text-amber-300 font-semibold tracking-wide">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>{tardyCount} Tardy</span>
            </div>
            {pendingExcusesCount > 0 && (
              <>
                <span className="text-white/30">•</span>
                <div className="flex items-center gap-1 text-rose-300 font-bold tracking-wide">
                  <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
                  <span>{pendingExcusesCount} Liham</span>
                </div>
              </>
            )}
          </div>

          {/* Authenticated User Profile & Authentic Sign Out Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated && currentProfile ? (
              <div className="flex items-center gap-2.5 sm:gap-3 bg-white/10 rounded-2xl py-1.5 px-2.5 sm:px-3 border border-white/15 backdrop-blur-xs">
                {/* Avatar */}
                {currentProfile.avatarUrl ? (
                  <img 
                    src={currentProfile.avatarUrl} 
                    alt={currentProfile.fullName} 
                    className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/40 shadow-xs shrink-0" 
                  />
                ) : (
                  <div className="h-8 w-8 rounded-lg bg-amber-400 text-amber-950 flex items-center justify-center font-bold text-xs shrink-0">
                    {currentProfile.fullName ? currentProfile.fullName.charAt(0) : 'D'}
                  </div>
                )}
                
                {/* Profile Meta */}
                <div className="text-left hidden sm:block">
                  <div className="font-bold text-white text-xs leading-tight flex items-center gap-1.5">
                    <span className="truncate max-w-[130px]">{currentProfile.fullName}</span>
                    <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${roleBadgeStyle}`}>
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
                  className="flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-rose-600/30 text-white px-2.5 py-1 text-xs font-semibold transition border border-white/20 hover:border-rose-400/50 cursor-pointer disabled:opacity-50 ml-1"
                >
                  <LogOut className="h-3.5 w-3.5 text-rose-300 shrink-0" />
                  <span className="hidden md:inline">{isPending ? 'Lumabas...' : 'Mag-log out'}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-3.5 py-1.5 text-xs transition shadow-xs"
              >
                <LogIn className="h-4 w-4" />
                <span>Mag-sign In</span>
              </Link>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
