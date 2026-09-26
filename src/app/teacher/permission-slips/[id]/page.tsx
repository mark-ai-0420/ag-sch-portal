'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Calendar, 
  Users, 
  ArrowLeft, 
  Phone, 
  HeartHandshake,
  Download,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherPermissionSlipDetailPage() {
  const params = useParams();
  const slipId = params.id as string;
  const { permissionSlips, permissionSlipSignatures, students } = usePortal();

  const slip = permissionSlips.find(s => s.id === slipId) || permissionSlips[0];
  const roomStudents = students.filter(s => s.classroomId === slip.classroomId);
  const signatures = permissionSlipSignatures.filter(sig => sig.slipId === slip.id);

  const chaperones = signatures.filter(s => s.chaperoneVolunteered);

  return (
    <div className="space-y-6">
      
      {/* Back button */}
      <div>
        <Link 
          href="/teacher/permission-slips"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5B88] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Lahat ng Permit Slips</span>
        </Link>
      </div>

      {/* Slip Overview Header Card */}
      <div className="cubby-card p-6 bg-white border-[#E5E0D8] space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-[#2E5B88]">
                {slip.classroomName}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold bg-[#FAF6EE] text-slate-700 border border-[#E5E0D8] px-2 py-0.5 rounded-md">
                <span>DepEd Permit:</span>
                <span className="text-[#2E5B88]">{slip.depedPermitNumber}</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">{slip.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => toast.success('Matagumpay na nai-download ang opisyal na Bus Passenger Manifest at Emergency Health List para sa DepEd SDO Cavite!')}
            className="flex items-center gap-1.5 rounded-xl bg-[#2E5B88] hover:bg-[#244b70] text-white px-4 py-2.5 text-xs font-semibold transition self-start sm:self-auto shadow-xs"
          >
            <Download className="h-4 w-4" />
            <span>I-export ang Bus Manifest PDF</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
          {slip.description}
        </p>

        {/* DepEd Statutory Tour Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-slate-600 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#2E5B88] shrink-0" />
            <span>Destinasyon: <strong className="text-slate-900">{slip.destination}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#2E5B88] shrink-0" />
            <span>Petsa: <strong className="text-slate-900">{slip.eventDate} ({slip.departureTime} – {slip.returnTime})</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#2E5B88] px-1 bg-blue-50 rounded">₱</span>
            <span>Halaga: <strong className="text-slate-900">₱{slip.costPhp.toLocaleString()}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Mga Lumagda: <strong className="text-emerald-700">{signatures.length} sa {roomStudents.length} Confirmed</strong></span>
          </div>
        </div>
      </div>

      {/* Roster & Signatures Table */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Talaan ng Lagda at Pahintulot ng Magulang (DepEd DO 66 Compliance Roster)
            </h3>
            <span className="text-xs text-slate-500">
              Grade 4 - Narra • {roomStudents.length} Mag-aaral
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl">
            <HeartHandshake className="h-3.5 w-3.5 text-amber-700" />
            <span>{chaperones.length} Magulang na Nag-volunteer bilang Chaperone</span>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {roomStudents.map((st) => {
            const sig = signatures.find(s => s.studentId === st.id);
            const isSigned = !!sig;

            return (
              <div key={st.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition">
                <div className="flex items-center gap-3">
                  <img
                    src={st.photoUrl}
                    alt={st.firstName}
                    className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{st.firstName} {st.lastName}</span>
                      <span className="inline-block rounded bg-[#F2EDE4] border border-[#D5CEBF] px-1 py-0.2 text-[10px] font-mono text-slate-600">
                        LRN: {st.lrn}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {st.allergies && st.allergies !== 'None' ? (
                        <span className="text-rose-600 font-semibold">• Health Alert: {st.allergies}</span>
                      ) : (
                        <span>Regular first-aid & meal protocol</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isSigned ? (
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Nilagdaan ni {sig.signatureName}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5 justify-end">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span>{sig.emergencyPhone}</span>
                        {sig.barangayAddress && (
                          <span className="text-slate-400">• {sig.barangayAddress}</span>
                        )}
                        {sig.chaperoneVolunteered && (
                          <span className="text-amber-800 font-bold bg-amber-100 border border-amber-200 px-1.5 rounded">
                            Chaperone Volunteer
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                      <Clock className="h-3.5 w-3.5 text-amber-600" />
                      <span>Hinihintay ang Lagda ng Magulang</span>
                    </div>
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
