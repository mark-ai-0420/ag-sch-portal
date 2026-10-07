'use client';

import React from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  ShieldAlert, 
  ArrowLeft, 
  Home, 
  LogOut, 
  GraduationCap, 
  LockKeyhole,
  CheckCircle2
} from 'lucide-react';
import { logoutAction } from '@/lib/auth/actions';
import { schoolConfig } from '@/config/school';

export default function UnauthorizedPage() {
  const { currentProfile } = usePortal();

  const roleName = 
    currentProfile?.role === 'admin' ? 'Punong-Guro (Administrator)' :
    currentProfile?.role === 'teacher' ? 'Guro (Teacher / Faculty)' :
    currentProfile?.role === 'parent' ? 'Magulang (Parent / Guardian)' :
    'Hindi Pa Naka-sign In';

  const roleDashboard = 
    currentProfile?.role === 'admin' ? '/admin/dashboard' :
    currentProfile?.role === 'teacher' ? '/teacher/dashboard' :
    currentProfile?.role === 'parent' ? '/parent/dashboard' :
    '/login';

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-xl space-y-6 text-center">
        
        {/* School Header Badge */}
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 text-amber-900 border border-amber-200 px-3.5 py-1 text-xs font-semibold shadow-xs">
          <GraduationCap className="h-4 w-4 text-amber-800" />
          <span>{schoolConfig.schoolName} &middot; School ID: {schoolConfig.schoolId} &middot; {schoolConfig.municipality}, {schoolConfig.province}</span>
        </div>

        {/* Tactile 403 Card */}
        <div className="cubby-card p-6 sm:p-8 bg-white border-[#E5E0D8] shadow-md space-y-6 text-left">
          
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center ring-1 ring-rose-200/80 shadow-xs shrink-0">
              <ShieldAlert className="h-8 w-8 text-rose-600" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-mono">
                  HTTP 403 • Paghihigpit sa Seguridad
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Hindi Awtorisadong Pag-access
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                Access Restricted / Role Authorization Required
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAF6EE] border border-[#E5E0D8] p-4 text-xs text-slate-700 space-y-2 leading-relaxed">
            <p>
              Ipinagbabawal ang pag-access sa pahinang ito. Ang inyong account ay kasalukuyang nakatala bilang:
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <span className={`px-3 py-1 rounded-lg font-bold text-xs ${
                currentProfile?.role === 'admin' ? 'bg-[#F1EFEA] text-[#0B2240] border border-[#D6D3CB]' :
                currentProfile?.role === 'teacher' ? 'bg-amber-100 text-amber-900 border border-amber-200' :
                currentProfile?.role === 'parent' ? 'bg-emerald-100 text-[#0B2240] border border-emerald-200' :
                'bg-slate-200 text-slate-800'
              }`}>
                {roleName}
              </span>
              <span className="text-slate-500 font-medium">({currentProfile?.fullName || 'Bisita'})</span>
            </div>
            <p className="pt-2 text-slate-600 border-t border-[#E5E0D8]">
              Alinsunod sa mga patakaran ng DepEd Cavite at Data Privacy Act of 2012, ang bawat workspace (Guro, Magulang, at Punong-Guro) ay mahigpit na inihihiwalay upang maprotektahan ang mga opisyal na rekord ng mga mag-aaral.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href={roleDashboard}
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white py-3 px-5 text-xs sm:text-sm font-semibold transition shadow-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Bumalik sa Aking Dashboard</span>
            </Link>

            <form action={logoutAction} className="w-full sm:w-auto">
              <button
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 px-4 text-xs sm:text-sm font-semibold transition border border-slate-200"
              >
                <LogOut className="h-4 w-4 text-slate-500" />
                <span>Mag-log out</span>
              </button>
            </form>

            <Link
              href="/"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 py-3 px-4 text-xs sm:text-sm font-semibold transition border border-[#E5E0D8]"
            >
              <Home className="h-4 w-4 text-slate-400" />
              <span>Gateway</span>
            </Link>
          </div>

        </div>

        <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 font-medium">
          <LockKeyhole className="h-3.5 w-3.5 text-slate-400" />
          <span>{schoolConfig.platformName} Route Security System &middot; {schoolConfig.municipality}, {schoolConfig.province}</span>
        </p>

      </div>
    </div>
  );
}
