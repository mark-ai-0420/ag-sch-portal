'use client';

import React from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  ClipboardCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileText, 
  Calendar, 
  Check, 
  X, 
  ArrowLeft,
  IdCard,
  HeartPulse,
  Building
} from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function AdminAttendanceReconciliationPage() {
  const { 
    absenceExcuses, 
    reconcileExcuse 
  } = usePortal();

  const pendingExcuses = absenceExcuses.filter(e => e.status === 'pending');
  const resolvedExcuses = absenceExcuses.filter(e => e.status !== 'pending');

  const handleApprove = (excuseId: string, studentName: string) => {
    reconcileExcuse(excuseId, 'approved', 'Napatunayan ng Tanggapan ng Punong-Guro. Itinala bilang Excused sa DepEd SF2.');
    toast.success(`Naaprubahan ang liham pagliban para kay ${studentName}. Naitag bilang Excused sa SF2.`);
  };

  const handleReject = (excuseId: string, studentName: string) => {
    reconcileExcuse(excuseId, 'rejected', 'Hindi naaprubahan dahil kulang ang impormasyon o katibayan.');
    toast.error(`Tinanggihan ang liham pagliban para kay ${studentName}.`);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link 
              href="/admin/dashboard"
              className="text-xs font-semibold text-[#1B365D] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Campus Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240]">
              DepEd SF2 Reconciliation Desk
            </h1>
            <span className="inline-flex items-center rounded-md bg-[#F8F7F4] text-[#0B2240] px-2.5 py-0.5 text-xs font-semibold border border-[#E2E1DC]">
              Registrar Desk
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Pagsusuri at pag-apruba sa mga digital na Liham Pagliban na may katibayan mula sa {schoolConfig.barangay} Health Center para sa DepEd SF2 Daily Attendance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-md bg-[#F8F7F4] text-slate-800 px-3 py-1.5 text-xs font-semibold border border-[#E2E1DC]">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span><span className="tabular-nums font-semibold">{pendingExcuses.length}</span> Nakabinbing Liham</span>
          </div>
        </div>
      </div>

      {/* Pending Reviews Queue */}
      <div className="overflow-hidden bg-white rounded-md border border-[#E2E1DC]">
        <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-600" />
            <span>Mesa ng Pagsusuri ng Liham Pagliban (<span className="tabular-nums">{pendingExcuses.length}</span>)</span>
          </h2>
          <span className="text-[11px] text-slate-500 font-medium">Kinakailangan ng Pagpapatunay ng Punong-Guro</span>
        </div>

        {pendingExcuses.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Lahat ng liham pagliban ng mga magulang ay na-reconcile na sa DepEd SF2.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E1DC]">
            {pendingExcuses.map((excuse) => {
              const reasonLabel = 
                excuse.reason === 'sickness' ? 'Karamdaman / Sakit' :
                excuse.reason === 'medical_clinic' ? 'Konsultasyon sa Health Center' :
                excuse.reason === 'calamity_weather' ? 'Kalamidad / Baha / Suspensyon' :
                excuse.reason === 'family_emergency' ? 'Gipit na Pangyayari / 4Ps Compliance' :
                excuse.reason === 'bereavement' ? 'Pakikiramay' : 'Iba pang Dahilan';

              return (
                <div key={excuse.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FBFBFA] transition">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#0B2240]">{excuse.studentName}</span>
                      {excuse.lrn && (
                        <span className="text-xs font-medium bg-[#F8F7F4] text-slate-700 px-2 py-0.5 rounded border border-[#E2E1DC] tabular-nums">
                          LRN: {excuse.lrn}
                        </span>
                      )}
                      <span className="text-slate-300">&middot;</span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-800 bg-[#F8F7F4] px-2.5 py-0.5 rounded border border-[#E2E1DC]">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        <span>{reasonLabel}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">Ipinasa: {excuse.createdAt}</span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed bg-[#F8F7F4] p-3 rounded-md border border-[#E2E1DC] italic">
                      "{excuse.notes}"
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-0.5">
                      <span>Petsa: <strong className="font-medium text-slate-800 tabular-nums">{excuse.startDate} hanggang {excuse.endDate}</strong></span>
                      <span>Magulang: <strong className="font-medium text-slate-800">{excuse.parentName}</strong></span>
                      {excuse.doctorNoteUrl && (
                        <span className="text-[#0B2240] font-medium flex items-center gap-1.5 bg-[#F8F7F4] px-2.5 py-0.5 rounded border border-[#E2E1DC]">
                          <HeartPulse className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{schoolConfig.barangay} Health Center Slip Nakalakip ({excuse.doctorNoteUrl})</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                    <button
                      type="button"
                      onClick={() => handleReject(excuse.id, excuse.studentName)}
                      className="flex items-center gap-1.5 rounded-md bg-white hover:bg-[#F8F7F4] text-[#8A1C2B] border border-[#E2E1DC] px-3.5 py-2 text-xs font-semibold transition"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Tanggihan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprove(excuse.id, excuse.studentName)}
                      className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2 text-xs font-semibold transition"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Aprubahan bilang Excused sa SF2</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Resolved Excuses History */}
      <div className="overflow-hidden bg-white rounded-md border border-[#E2E1DC]">
        <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
            Kasaysayan ng mga Na-reconcile na Liham Pagliban (SF2 Archive)
          </h3>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {resolvedExcuses.map((excuse) => (
            <div key={excuse.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#FBFBFA] transition">
              <div>
                <div className="font-semibold text-[#0B2240] flex items-center gap-2">
                  <span>{excuse.studentName} (<span className="tabular-nums">LRN: {excuse.lrn}</span>)</span>
                  <span className="text-slate-300">&middot;</span>
                  <span className="text-slate-600 font-normal tabular-nums">{excuse.startDate} hanggang {excuse.endDate}</span>
                </div>
                <div className="text-slate-600 mt-0.5 italic">{excuse.reconciliationNotes}</div>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-[#E2E1DC] bg-[#F8F7F4] font-medium text-[11px] text-slate-800">
                  <span className={`h-1.5 w-1.5 rounded-full ${excuse.status === 'approved' ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                  <span>{excuse.status === 'approved' ? 'Aprubado sa SF2' : 'Tinanggihan'}</span>
                </span>
                <div className="text-[10px] text-slate-500 mt-0.5">Sinuri ni: {excuse.reviewedBy || 'Dr. Roberto Rivera, EdD'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
