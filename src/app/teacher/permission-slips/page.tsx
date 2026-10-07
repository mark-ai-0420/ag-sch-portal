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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240]">
              DepEd DO 66, s. 2017 Off-Campus Activity Slips
            </h1>
            <span className="rounded-md bg-[#F8F7F4] text-[#0B2240] border border-[#E2E1DC] px-2.5 py-0.5 text-xs font-semibold">
              Parent Consent &middot; E-Signatures
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Pamahalaan ang mga opisyal na educational field exposure, pagkuha ng lagda ng magulang, at chaperone volunteers alinsunod sa DepEd Order No. 66, s. 2017.
          </p>
        </div>

        <Link
          href="/teacher/permission-slips/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-xs font-semibold transition self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Lumikha ng Bagong Permit Slip</span>
        </Link>
      </div>

      {/* DepEd Order 66 s. 2017 Statutory Compliance Banner */}
      <div className="rounded-md bg-[#F8F7F4] border border-[#E2E1DC] p-4 sm:p-5 flex items-start gap-3.5">
        <div className="h-9 w-9 rounded-md bg-white border border-[#E2E1DC] text-[#0B2240] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck className="h-5 w-5 text-[#0B2240]" />
        </div>
        <div className="text-xs text-slate-700 space-y-1.5">
          <div className="font-semibold text-sm text-[#0B2240] flex flex-wrap items-center gap-2">
            <span>DepEd Order No. 66, s. 2017 Compliance Tracker</span>
            <span className="text-[10px] font-semibold bg-white text-[#0B2240] border border-[#E2E1DC] px-2 py-0.5 rounded">
              SDO Cavite Verified
            </span>
          </div>
          <p className="leading-relaxed text-slate-600">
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
            <div key={slip.id} className="border border-[#E2E1DC] rounded-md bg-white p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E1DC] pb-3">
                  <span className="text-xs font-semibold text-[#0B2240]">
                    {slip.classroomName}
                  </span>
                  <span className="text-xs font-semibold text-[#0B2240] tabular-nums flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{signedCount} sa {totalStudents} lumagda ({pct}%)</span>
                  </span>
                </div>

                {/* DepEd Permit Number Badge */}
                <div className="inline-flex items-center gap-1.5 rounded border border-[#E2E1DC] bg-[#F8F7F4] px-2 py-0.5 text-xs font-medium text-slate-700">
                  <span className="text-slate-500">Permit No:</span>
                  <span className="font-semibold text-[#0B2240] tabular-nums">{slip.depedPermitNumber}</span>
                </div>

                <h3 className="text-base font-semibold text-[#0B2240] leading-snug">{slip.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{slip.description}</p>

                <div className="space-y-2 text-xs text-slate-700 pt-2 border-t border-[#E2E1DC]">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#0B2240] shrink-0" />
                    <span className="text-slate-600">Destinasyon:</span>
                    <strong className="text-slate-900 truncate">{slip.destination}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    <span className="text-slate-600">Iskedyul:</span>
                    <span className="text-slate-900 tabular-nums">{slip.eventDate} &middot; {slip.departureTime} - {slip.returnTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-600">Regulated Cost:</span>
                    <strong className="text-slate-900 tabular-nums">₱{slip.costPhp.toLocaleString()}</strong>
                    <span className="text-slate-500 text-[11px]">(bawat mag-aaral)</span>
                  </div>
                </div>

                {/* Signing Progress Meter */}
                <div className="space-y-1.5 pt-2 border-t border-[#E2E1DC]">
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>Katayuan ng Paglagda ng Magulang:</span>
                    <span className="text-[#0B2240] font-semibold tabular-nums">{pct}%</span>
                  </div>
                  <div className="w-full bg-[#F8F7F4] rounded-full h-2 overflow-hidden border border-[#E2E1DC]">
                    <div 
                      className="bg-[#0B2240] h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E1DC] flex items-center justify-between">
                <Link
                  href={`/teacher/permission-slips/${slip.id}`}
                  className="text-xs font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240] inline-flex items-center gap-1"
                >
                  <span>Tingnan ang Talaan ng mga Lumagda & Chaperones</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
