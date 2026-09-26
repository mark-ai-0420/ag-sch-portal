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

export default function ParentAttendancePage() {
  const { absenceExcuses } = usePortal();

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Link 
              href="/parent/dashboard"
              className="text-xs font-semibold text-[#1E3A5F] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Family Hub</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Arawang Talaan (SF2) & Liham Pagliban
            </h1>
            <span className="rounded-full bg-blue-100 text-[#1E3A5F] px-2.5 py-0.5 text-xs font-bold border border-blue-200">
              DepEd Attendance Portal
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Subaybayan ang pagpasok sa klase nina Juan at Maria at magpasa ng digital na Liham Pagliban na may slip mula sa Barangay Daine Health Center.
          </p>
        </div>

        <Link
          href="/parent/attendance/excuse/new"
          className="flex items-center gap-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Sumulat ng Liham Pagliban</span>
        </Link>
      </div>

      {/* Submitted Excuse Notes History */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] space-y-0 shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#1E3A5F]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Kasaysayan ng mga Naipasang Liham Pagliban (SF2 Reconciliation)
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Reconciled by School Registrar / Principal II</span>
        </div>

        <div className="divide-y divide-slate-100">
          {absenceExcuses.map((excuse) => {
            const reasonLabel = 
              excuse.reason === 'sickness' ? 'Karamdaman (Sickness)' :
              excuse.reason === 'medical_clinic' ? 'Konsultasyon sa Health Center' :
              excuse.reason === 'calamity_weather' ? 'Kalamidad / Masamang Panahon' :
              excuse.reason === 'family_emergency' ? 'Gipit na Pangyayari / 4Ps Compliance' :
              excuse.reason === 'bereavement' ? 'Pakikiramay (Bereavement)' : 'Iba pang Dahilan';

            return (
              <div key={excuse.id} className="p-5 space-y-2.5 hover:bg-slate-50/70 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-bold text-sm text-slate-900">
                    <span>{excuse.studentName}</span>
                    {excuse.lrn && (
                      <span className="text-xs font-mono font-normal bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                        LRN: {excuse.lrn}
                      </span>
                    )}
                    <span className="text-slate-300">•</span>
                    <span className="font-semibold text-xs text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      {reasonLabel}
                    </span>
                  </div>

                  <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize self-start sm:self-auto ${
                    excuse.status === 'approved' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' :
                    excuse.status === 'rejected' ? 'bg-rose-100 text-rose-900 border border-rose-200' :
                    'bg-amber-100 text-amber-900 border border-amber-200'
                  }`}>
                    {excuse.status === 'approved' ? '✓ Aprubado (Excused sa SF2)' :
                     excuse.status === 'rejected' ? 'Hindi Naaprubahan' :
                     'Pending (Sinusuri ng Tanggapan)'}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-[#FAF6EE] p-3 rounded-xl border border-[#E5E0D8]/80 italic">
                  "{excuse.notes}"
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>Petsa ng Pagliban: <strong>{excuse.startDate} hanggang {excuse.endDate}</strong></span>
                    {excuse.doctorNoteUrl && (
                      <span className="text-[#1E3A5F] font-bold flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        <HeartPulse className="h-3.5 w-3.5 text-blue-700" />
                        <span>Nakalakip: {excuse.doctorNoteUrl} (Brgy. Health Center Slip)</span>
                      </span>
                    )}
                  </div>
                  {excuse.reviewedBy && (
                    <span className="text-emerald-800 font-semibold">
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
