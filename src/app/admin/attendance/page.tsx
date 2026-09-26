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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Link 
              href="/admin/dashboard"
              className="text-xs font-semibold text-[#1E3A5F] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Campus Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              DepEd SF2 Reconciliation Desk
            </h1>
            <span className="rounded-full bg-purple-100 text-purple-900 px-2.5 py-0.5 text-xs font-bold border border-purple-200">
              Registrar Desk
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Pagsusuri at pag-apruba sa mga digital na Liham Pagliban na may katibayan mula sa Barangay Daine Health Center para sa DepEd SF2 Daily Attendance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-amber-100 text-amber-900 px-3.5 py-1.5 text-xs font-bold border border-amber-300">
            {pendingExcuses.length} Nakabinbing Liham
          </div>
        </div>
      </div>

      {/* Pending Reviews Queue */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] space-y-0 shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-700" />
            <span>Mesa ng Pagsusuri ng Liham Pagliban ({pendingExcuses.length})</span>
          </h2>
          <span className="text-[11px] text-slate-500 font-medium">Kinakailangan ng Pagpapatunay ng Punong-Guro</span>
        </div>

        {pendingExcuses.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            ✓ Lahat ng liham pagliban ng mga magulang ay na-reconcile na sa DepEd SF2!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingExcuses.map((excuse) => {
              const reasonLabel = 
                excuse.reason === 'sickness' ? 'Karamdaman / Sakit' :
                excuse.reason === 'medical_clinic' ? 'Konsultasyon sa Health Center' :
                excuse.reason === 'calamity_weather' ? 'Kalamidad / Baha / Suspensyon' :
                excuse.reason === 'family_emergency' ? 'Gipit na Pangyayari / 4Ps Compliance' :
                excuse.reason === 'bereavement' ? 'Pakikiramay' : 'Iba pang Dahilan';

              return (
                <div key={excuse.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900">{excuse.studentName}</span>
                      {excuse.lrn && (
                        <span className="text-xs font-mono font-bold bg-blue-50 text-[#1E3A5F] px-2 py-0.5 rounded border border-blue-200">
                          LRN: {excuse.lrn}
                        </span>
                      )}
                      <span className="text-slate-300">•</span>
                      <span className="font-bold text-xs text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                        {reasonLabel}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">Ipinasa: {excuse.createdAt}</span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed bg-[#FAF6EE] p-3 rounded-xl border border-[#E5E0D8] italic">
                      "{excuse.notes}"
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-0.5">
                      <span>Petsa: <strong>{excuse.startDate} hanggang {excuse.endDate}</strong></span>
                      <span>Magulang: <strong>{excuse.parentName}</strong></span>
                      {excuse.doctorNoteUrl && (
                        <span className="text-emerald-800 font-bold flex items-center gap-1 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                          <HeartPulse className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Barangay Daine Health Center Slip Nakalakip ({excuse.doctorNoteUrl})</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                    <button
                      type="button"
                      onClick={() => handleReject(excuse.id, excuse.studentName)}
                      className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-slate-300 px-3.5 py-2 text-xs font-semibold transition"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Tanggihan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprove(excuse.id, excuse.studentName)}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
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
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Kasaysayan ng mga Na-reconcile na Liham Pagliban (SF2 Archive)
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {resolvedExcuses.map((excuse) => (
            <div key={excuse.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50/70 transition">
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-2">
                  <span>{excuse.studentName} (LRN: {excuse.lrn})</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600 font-normal">{excuse.startDate} hanggang {excuse.endDate}</span>
                </div>
                <div className="text-slate-500 mt-0.5 italic">{excuse.reconciliationNotes}</div>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <span className={`inline-block px-3 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                  excuse.status === 'approved' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' : 'bg-rose-100 text-rose-900 border border-rose-200'
                }`}>
                  {excuse.status === 'approved' ? '✓ Aprubado sa SF2' : 'Tinanggihan'}
                </span>
                <div className="text-[10px] text-slate-400 mt-0.5">Sinuri ni: {excuse.reviewedBy || 'Dr. Roberto Rivera, EdD'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
