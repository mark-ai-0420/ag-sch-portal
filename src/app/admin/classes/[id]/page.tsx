'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  ArrowLeft, 
  Users, 
  ShieldAlert, 
  ArrowRight, 
  IdCard, 
  Utensils 
} from 'lucide-react';
import { schoolConfig } from '@/config/school';

export default function AdminClassDetailPage() {
  const params = useParams();
  const classId = params.id as string;
  const { classrooms, students } = usePortal();

  const classroom = classrooms.find(c => c.id === classId) || classrooms[0];
  const classStudents = students.filter(s => s.classroomId === classroom.id);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <Link 
          href="/admin/classes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#0B2240] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Lahat ng Seksyon</span>
        </Link>
      </div>

      {/* Class Section Manifest Banner */}
      <div className="p-6 bg-white border border-[#E2E1DC] rounded-md space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider bg-[#F8F7F4] text-[#0B2240] px-3 py-0.5 rounded border border-[#E2E1DC] tabular-nums">
            Baitang {classroom.gradeLevel} &middot; Seksyon {classroom.sectionName}
          </span>
          <span className="text-xs text-slate-600 font-medium tabular-nums">Silid-Aralan: {classroom.roomNumber}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B2240]">{classroom.name}</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Gurong Tagapayo: <strong className="text-slate-900 font-semibold">{classroom.leadTeacherName}</strong> &middot; <span className="tabular-nums font-semibold text-slate-900">{classStudents.length}</span> Mag-aaral sa Opisyal na SF1 Talaan
        </p>
      </div>

      {/* Roster List */}
      <div className="rounded-md overflow-hidden bg-white border border-[#E2E1DC] shadow-xs">
        <div className="p-3.5 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Opisyal na Talaan ng mga Mag-aaral (Section Class Roster)
          </h2>
          <span className="text-xs text-slate-600 font-medium tabular-nums">{schoolConfig.shortName} &middot; T.P. {schoolConfig.schoolYear}</span>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {classStudents.map((st) => (
            <div key={st.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBFBFA] transition text-xs">
              <div className="flex items-center gap-3.5">
                <img
                  src={st.photoUrl}
                  alt={st.firstName}
                  className="h-11 w-11 rounded-md object-cover ring-1 ring-[#E2E1DC] shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{st.firstName} {st.middleName} {st.lastName}</span>
                    <span className="tabular-nums text-xs font-semibold text-[#0B2240] bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                      LRN: {st.lrn}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 text-slate-600">
                    <span>Kasarian: {st.gender === 'M' ? 'Lalaki' : 'Babae'}</span>
                    <span className="text-slate-300">&middot;</span>
                    <span>DOB: <span className="tabular-nums">{st.dob}</span></span>
                    {st.is4PsBeneficiary && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-600"></span>
                        <span>4Ps</span>
                      </span>
                    )}
                    {st.isFeedingProgramBeneficiary && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                        <Utensils className="h-3 w-3 text-[#0B2240]" />
                        <span>SBFP</span>
                      </span>
                    )}
                    <span className="text-[11px] text-slate-700 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC] font-medium">
                      {st.nutritionalStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                {st.allergies && st.allergies !== 'None' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A1C2B] bg-[#F8F7F4] border border-[#E2E1DC] px-2.5 py-1 rounded">
                    <ShieldAlert className="h-3 w-3 text-[#8A1C2B]" />
                    <span>{st.allergies}</span>
                  </span>
                )}
                <Link
                  href={`/admin/students/${st.id}`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
                >
                  <span>SF1 File</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
