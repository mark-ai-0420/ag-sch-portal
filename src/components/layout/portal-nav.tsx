'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  LayoutGrid, 
  ClipboardCheck, 
  BookOpenCheck, 
  MessageSquare, 
  FileText, 
  Users, 
  School, 
  UserCheck, 
  HeartHandshake
} from 'lucide-react';

export function PortalNav() {
  const pathname = usePathname();
  const { currentProfile, isAuthenticated, absenceExcuses, permissionSlips, permissionSlipSignatures } = usePortal();

  // Hide portal navigation when unauthenticated or on login/unauthorized/gateway pages
  if (!isAuthenticated || pathname === '/login' || pathname === '/unauthorized') {
    return null;
  }

  // Pending items counts for badges
  const pendingExcusesCount = absenceExcuses.filter(e => e.status === 'pending').length;
  const unsignedSlipsCount = currentProfile.role === 'parent' 
    ? permissionSlips.filter(slip => !permissionSlipSignatures.some(sig => sig.slipId === slip.id && sig.parentId === currentProfile.id)).length
    : 0;

  // Shortened navigation labels by role
  let navItems: { label: string; href: string; icon: any; badge?: number }[] = [];

  if (currentProfile.role === 'teacher') {
    navItems = [
      { label: 'Cubbies', href: '/teacher/dashboard', icon: LayoutGrid },
      { label: 'Attendance (SF2)', href: '/teacher/attendance', icon: ClipboardCheck },
      { label: 'E-Class Record', href: '/teacher/gradebook', icon: BookOpenCheck },
      { label: 'Messages', href: '/teacher/messages', icon: MessageSquare },
      { label: 'Waivers (DO 66)', href: '/teacher/permission-slips', icon: FileText }
    ];
  } else if (currentProfile.role === 'parent') {
    navItems = [
      { label: 'Children', href: '/parent/dashboard', icon: HeartHandshake },
      { label: 'Report Card (SF9)', href: '/parent/grades', icon: BookOpenCheck },
      { label: 'Attendance', href: '/parent/attendance', icon: ClipboardCheck },
      { label: 'Fetchers (Sundo)', href: '/parent/children/stud-juan-santos', icon: Users },
      { label: 'Messages', href: '/parent/messages', icon: MessageSquare },
      { label: 'Waivers', href: '/parent/permission-slips/slip-cavite-tour', icon: FileText, badge: unsignedSlipsCount }
    ];
  } else {
    // Admin / Principal
    navItems = [
      { label: 'Overview', href: '/admin/dashboard', icon: School },
      { label: 'Reconciliation', href: '/admin/attendance', icon: ClipboardCheck, badge: pendingExcusesCount },
      { label: 'Students (SF1)', href: '/admin/students', icon: Users },
      { label: 'Sections', href: '/admin/classes', icon: LayoutGrid },
      { label: 'Invites', href: '/admin/invites', icon: UserCheck }
    ];
  }

  return (
    <>
      {/* Desktop & Tablet Top Navigation Bar */}
      <nav className="w-full bg-[#FAF6EE] border-b border-[#E5E0D8] px-4 sm:px-6 lg:px-8 shadow-xs felt-board">
        <div className="mx-auto max-w-7xl flex items-center justify-between overflow-x-auto py-2 scrollbar-none">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (
                item.href !== '/teacher/dashboard' && 
                item.href !== '/parent/dashboard' && 
                item.href !== '/admin/dashboard' && 
                pathname.startsWith(item.href)
              );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap select-none ${
                    isActive
                      ? 'bg-[#1E3A5F] text-white shadow-xs ring-1 ring-[#152840]'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-white/90 border border-transparent hover:border-[#E5E0D8]'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-slate-500'}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-amber-400 text-amber-950' : 'bg-rose-600 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="hidden xl:flex items-center gap-2 pl-4 border-l border-[#E5E0D8] text-[11px] text-slate-700 font-mono whitespace-nowrap">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Daine ES • District of Indang</span>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (375px viewport stability) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#FAF6EE] border-t border-[#E5E0D8] px-2 py-1.5 shadow-lg backdrop-blur-md">
        <div className="flex items-center justify-around">
          {navItems.slice(0, 6).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (
              item.href !== '/teacher/dashboard' && 
              item.href !== '/parent/dashboard' && 
              item.href !== '/admin/dashboard' && 
              pathname.startsWith(item.href)
            );

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-medium transition ${
                  isActive ? 'bg-white text-[#1E3A5F] font-bold shadow-xs border border-[#E5E0D8]' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <div className="relative">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-[#1E3A5F]' : 'text-slate-500'}`} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 px-1 py-0.1 rounded-full text-[8px] font-bold bg-rose-600 text-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-[56px] mt-0.5 text-[9px] whitespace-nowrap">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
