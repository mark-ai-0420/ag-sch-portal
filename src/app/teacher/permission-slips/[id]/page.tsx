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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Lahat ng Permit Slips</span>
        </Link>
      </div>

      {/* Slip Overview Header Card */}
      <div className="border border-[#E2E1DC] rounded-md bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#0B2240]">
                {slip.classroomName}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#F8F7F4] text-slate-700 border border-[#E2E1DC] px-2 py-0.5 rounded">
                <span className="text-slate-500">DepEd Permit:</span>
                <span className="font-semibold text-[#0B2240] tabular-nums">{slip.depedPermitNumber}</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B2240] mt-2">{slip.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => toast.success('Matagumpay na nai-download ang opisyal na Bus Passenger Manifest at Emergency Health List para sa DepEd SDO Cavite!')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-xs font-semibold transition self-start sm:self-auto"
          >
            <Download className="h-4 w-4" />
            <span>I-export ang Bus Manifest PDF</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
          {slip.description}
        </p>

        {/* DepEd Statutory Tour Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-slate-700 pt-3 border-t border-[#E2E1DC]">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#0B2240] shrink-0" />
            <span>Destinasyon: <strong className="text-slate-900">{slip.destination}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Petsa: <strong className="text-slate-900 tabular-nums">{slip.eventDate} ({slip.departureTime} - {slip.returnTime})</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Halaga:</span>
            <strong className="text-slate-900 tabular-nums">₱{slip.costPhp.toLocaleString()}</strong>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#0B2240] shrink-0" />
            <span>Mga Lumagda: <strong className="text-[#0B2240] tabular-nums">{signatures.length} sa {roomStudents.length} Confirmed</strong></span>
          </div>
        </div>
      </div>

      {/* Roster & Signatures Table */}
      <div className="border border-[#E2E1DC] rounded-md bg-white overflow-hidden">
        <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0B2240]">
              Talaan ng Lagda at Pahintulot ng Magulang (DepEd DO 66 Compliance Roster)
            </h2>
            <span className="text-xs text-slate-600">
              Grade 4 - Narra &middot; <span className="tabular-nums">{roomStudents.length}</span> Mag-aaral
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-[#E2E1DC] px-3 py-1 rounded">
            <HeartHandshake className="h-3.5 w-3.5 text-[#0B2240]" />
            <span><strong className="text-[#0B2240] tabular-nums">{chaperones.length}</strong> Magulang na Nag-volunteer bilang Chaperone</span>
          </div>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {roomStudents.map((st) => {
            const sig = signatures.find(s => s.studentId === st.id);
            const isSigned = !!sig;

            return (
              <div key={st.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBFBFA] transition">
                <div className="flex items-center gap-3">
                  <img
                    src={st.photoUrl}
                    alt={st.firstName}
                    className="h-10 w-10 rounded-md object-cover border border-[#E2E1DC] shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900">{st.firstName} {st.lastName}</span>
                      <span className="inline-block rounded border border-[#E2E1DC] bg-[#F8F7F4] px-1.5 py-0.5 text-[11px] text-slate-600 tabular-nums">
                        LRN: {st.lrn}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {st.allergies && st.allergies !== 'None' ? (
                        <span className="text-[#8A1C2B] font-semibold">&bull; Health Alert: {st.allergies}</span>
                      ) : (
                        <span>Regular first-aid &amp; meal protocol</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isSigned ? (
                    <div className="text-left sm:text-right">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2240]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>Nilagdaan ni {sig.signatureName}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5 justify-start sm:justify-end">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span className="tabular-nums">{sig.emergencyPhone}</span>
                        {sig.barangayAddress && (
                          <span className="text-slate-400">&middot; {sig.barangayAddress}</span>
                        )}
                        {sig.chaperoneVolunteered && (
                          <span className="text-[#0B2240] font-semibold bg-[#F8F7F4] border border-[#E2E1DC] px-1.5 py-0.5 rounded text-[11px]">
                            Chaperone Volunteer
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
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
