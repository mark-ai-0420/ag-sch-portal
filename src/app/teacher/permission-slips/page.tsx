'use client';

import React from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { FileText, Plus, Calendar, MapPin, CheckCircle2, Users, ChevronRight, ShieldCheck, Download, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherPermissionSlipsPage() {
  const { permissionSlips } = usePortal();

  return (
    <div className="space-y-6">
      
      {/* Top Header Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              DepEd DO 66, s. 2017 Off-Campus Activity Slips
            </h1>
            <span className="rounded-full bg-[#EBF3FA] text-[#2E5B88] border border-[#2E5B88]/20 px-2.5 py-0.5 text-xs font-bold">
              Parent Consent & E-Signatures
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Pamahalaan ang mga opisyal na educational field exposure, pagkuha ng lagda ng magulang, at chaperone volunteers alinsunod sa DepEd Order No. 66, s. 2017.
          </p>
        </div>

        <Link
          href="/teacher/permission-slips/new"
          className="flex items-center gap-1.5 rounded-xl bg-[#2E5B88] hover:bg-[#244b70] text-white px-4 py-2 text-xs font-semibold transition shadow-xs self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Lumikha ng Bagong Permit Slip</span>
        </Link>
      </div>

      {/* DepEd Order 66 s. 2017 Statutory Compliance Banner */}
      <div className="rounded-2xl bg-blue-50/80 border border-blue-200 p-4 sm:p-5 flex items-start gap-3 shadow-xs">
        <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="h-5 w-5 text-blue-700" />
        </div>
        <div className="text-xs text-blue-950 space-y-1">
          <div className="font-bold text-sm flex flex-wrap items-center gap-2">
            <span>DepEd Order No. 66, series of 2017 Compliance Tracker</span>
            <span className="text-[10px] uppercase font-bold bg-blue-200/90 text-blue-900 px-2 py-0.2 rounded-full">
              Division of Cavite Verified
            </span>
          </div>
          <p className="leading-relaxed text-blue-900/90">
            Lahat ng mga aktibidad sa labas ng paaralan ay nangangailangan ng opisyal na DepEd Permit Number mula sa Schools Division Office ng Cavite, kumpletong medical briefing, comprehensive passenger insurance, at kusang-loob na nakasulat/digital na pahintulot ng magulang o tagapangalaga.
          </p>
        </div>
      </div>

      {/* Slips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {permissionSlips.map((slip) => {
          const signedCount = slip.totalSigned;
          const totalStudents = slip.totalStudents;
          const pct = Math.round((signedCount / totalStudents) * 100);

          return (
            <div key={slip.id} className="cubby-card p-5 space-y-4 bg-white border-[#E5E0D8] flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                    {slip.classroomName}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{signedCount} sa {totalStudents} Lumagda ({pct}%)</span>
                  </span>
                </div>

                {/* DepEd Permit Number Badge */}
                <div className="inline-flex items-center gap-1.5 rounded-md bg-[#F2EDE4] border border-[#D5CEBF] px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700">
                  <span className="text-slate-400 font-normal">Permit No:</span>
                  <span className="text-[#2E5B88]">{slip.depedPermitNumber}</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">{slip.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{slip.description}</p>

                <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#2E5B88] shrink-0" />
                    <span className="truncate">{slip.destination}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{slip.eventDate} • {slip.departureTime} – {slip.returnTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#2E5B88] px-1 bg-blue-50 rounded">₱</span>
                    <span>Halaga bawat bata: <strong>₱{slip.costPhp.toLocaleString()}</strong> (DepEd regulated cost)</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                    <span>Katayuan ng Paglagda ng Magulang:</span>
                    <span className="text-emerald-700">{pct}% Kumpleto</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div 
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  href={`/teacher/permission-slips/${slip.id}`}
                  className="w-full flex items-center justify-between rounded-xl bg-[#FAF6EE] hover:bg-[#F2EDE4] px-3.5 py-2.5 text-xs font-bold text-[#2E5B88] transition border border-[#E5E0D8]"
                >
                  <span>Tingnan ang Talaan ng mga Lumagda & Chaperones</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
