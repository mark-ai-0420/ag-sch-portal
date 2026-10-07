'use client';

import React from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  ClipboardCheck, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileText, 
  Calendar, 
  ArrowLeft,
  IdCard,
  Building,
  HeartPulse
} from 'lucide-react';
import { schoolConfig } from '@/config/school';

export default function ParentAttendancePage() {
  const { absenceExcuses } = usePortal();

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-3 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2">
            <Link 
              href="/parent/dashboard"
              className="text-xs font-semibold text-[#0B2240] hover:text-[#1B365D] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Family Hub</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240] font-serif">
              Arawang Talaan (SF2) & Liham Pagliban
            </h1>
            <span className="bg-[#F8F7F4] text-slate-800 border border-[#E2E1DC] text-xs font-semibold px-2.5 py-0.5 rounded-md">
              DepEd Attendance Portal
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Subaybayan ang pagpasok sa klase nina Juan at Maria at magpasa ng digital na Liham Pagliban na may slip mula sa {schoolConfig.barangay} Health Center.
          </p>
        </div>

        <Link
          href="/parent/attendance/excuse/new"
          className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition self-start md:self-auto"
        >
          <Plus className="h-4 w-4 text-[#C29B38]" />
          <span>Sumulat ng Liham Pagliban</span>
        </Link>
      </div>

      {/* Submitted Excuse Notes History */}
      <div className="rounded-xl overflow-hidden bg-white border border-[#E2E1DC] shadow-xs">
        <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#0B2240]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B2240] font-serif">
              Kasaysayan ng mga Naipasang Liham Pagliban (SF2 Reconciliation)
            </h2>
          </div>
          <span className="text-[11px] text-slate-600 font-medium">Reconciled by School Registrar / Principal II</span>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {absenceExcuses.map((excuse) => {
            const reasonLabel = 
              excuse.reason === 'sickness' ? 'Karamdaman (Sickness)' :
              excuse.reason === 'medical_clinic' ? 'Konsultasyon sa Health Center' :
              excuse.reason === 'calamity_weather' ? 'Kalamidad / Masamang Panahon' :
              excuse.reason === 'family_emergency' ? 'Gipit na Pangyayari / 4Ps Compliance' :
              excuse.reason === 'bereavement' ? 'Pakikiramay (Bereavement)' : 'Iba pang Dahilan';

            let statusDot = 'bg-amber-600';
            let statusText = 'Pending (Sinusuri ng Tanggapan)';
            let statusTextColor = 'text-slate-800';

            if (excuse.status === 'approved') {
              statusDot = 'bg-emerald-600';
              statusText = 'Aprubado (Excused sa SF2)';
              statusTextColor = 'text-slate-800';
            } else if (excuse.status === 'rejected') {
              statusDot = 'bg-rose-600';
              statusText = 'Hindi Naaprubahan';
              statusTextColor = 'text-[#8A1C2B]';
            }

            return (
              <div key={excuse.id} className="p-5 space-y-3 hover:bg-[#FBFBFA] transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-bold text-sm text-[#0B2240]">
                    <span>{excuse.studentName}</span>
                    {excuse.lrn && (
                      <span className="text-xs tabular-nums font-normal bg-[#F8F7F4] border border-[#E2E1DC] px-2 py-0.5 rounded text-slate-600">
                        LRN: {excuse.lrn}
                      </span>
                    )}
                    <span className="text-slate-300">&middot;</span>
                    <span className="font-medium text-xs text-slate-700 bg-[#F8F7F4] border border-[#E2E1DC] px-2.5 py-0.5 rounded-md">
                      {reasonLabel}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F8F7F4] border border-[#E2E1DC] self-start sm:self-auto">
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
                    <span className={statusTextColor}>{statusText}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-[#F8F7F4] p-3 rounded-md border border-[#E2E1DC] italic">
                  "{excuse.notes}"
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>Petsa ng Pagliban: <strong className="tabular-nums text-slate-900">{excuse.startDate} hanggang {excuse.endDate}</strong></span>
                    {excuse.doctorNoteUrl && (
                      <span className="text-[#0B2240] font-medium flex items-center gap-1 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                        <HeartPulse className="h-3.5 w-3.5 text-slate-500" />
                        <span>Nakalakip: {excuse.doctorNoteUrl} (Brgy. Health Center Slip)</span>
                      </span>
                    )}
                  </div>
                  {excuse.reviewedBy && (
                    <span className="text-[#0B2240] font-semibold">
                      Naaprubahan ni: {excuse.reviewedBy} ({excuse.reviewedAt})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
