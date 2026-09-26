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
  School, 
  IdCard, 
  Utensils, 
  CheckCircle2,
  MapPin
} from 'lucide-react';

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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Lahat ng Seksyon</span>
        </Link>
      </div>

      {/* Class Section Manifest Banner */}
      <div className="cubby-card p-6 bg-white border-[#E5E0D8] space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider bg-purple-100 text-purple-900 px-3 py-0.5 rounded-full border border-purple-200">
            Baitang {classroom.gradeLevel} • Seksyon {classroom.sectionName}
          </span>
          <span className="text-xs font-mono text-slate-500 font-semibold">Silid-Aralan: {classroom.roomNumber}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{classroom.name}</h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Gurong Tagapayo: <strong className="text-slate-900">{classroom.leadTeacherName}</strong> • {classStudents.length} Mag-aaral sa Opisyal na SF1 Talaan
        </p>
      </div>

      {/* Roster List */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Opisyal na Talaan ng mga Mag-aaral (Section Class Roster)
          </h2>
          <span className="text-xs text-slate-500 font-mono">Daine ES • T.P. 2026–2027</span>
        </div>

        <div className="divide-y divide-slate-100">
          {classStudents.map((st) => (
            <div key={st.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition text-xs">
              <div className="flex items-center gap-3.5">
                <img
                  src={st.photoUrl}
                  alt={st.firstName}
                  className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{st.firstName} {st.middleName} {st.lastName}</span>
                    <span className="font-mono text-xs font-bold text-[#1E3A5F] bg-blue-50 px-2 py-0.2 rounded border border-blue-200">
                      LRN: {st.lrn}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 text-slate-500">
                    <span>Kasarian: {st.gender === 'M' ? 'Lalaki' : 'Babae'}</span>
                    <span>•</span>
                    <span>DOB: {st.dob}</span>
                    {st.is4PsBeneficiary && (
                      <span className="text-[10px] font-bold text-amber-900 bg-amber-100 px-1.5 py-0.1 rounded border border-amber-200">
                        4Ps
                      </span>
                    )}
                    {st.isFeedingProgramBeneficiary && (
                      <span className="text-[10px] font-bold text-emerald-900 bg-emerald-100 px-1.5 py-0.1 rounded border border-emerald-200">
                        SBFP
                      </span>
                    )}
                    <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.1 rounded">
                      {st.nutritionalStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                {st.allergies && st.allergies !== 'None' && (
                  <span className="inline-flex items-center gap-1 font-bold text-rose-800 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-[10px]">
                    <ShieldAlert className="h-3 w-3 text-rose-600" />
                    <span>{st.allergies}</span>
                  </span>
                )}
                <Link
                  href={`/admin/students/${st.id}`}
                  className="font-bold text-[#1E3A5F] hover:underline flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl border border-slate-200"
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
