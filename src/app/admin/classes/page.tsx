'use client';

import React from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { Users, ArrowRight } from 'lucide-react';
import { schoolConfig } from '@/config/school';

export default function AdminClassesPage() {
  const { classrooms, students } = usePortal();

  return (
    <div className="space-y-6 pb-12">
      
      {/* DepEd Cavite Institutional Sub-Banner */}
      <div className="p-3 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#0B2240]">Talaan ng mga Seksyon at Silid-Aralan (Classroom Manifests)</span>
          <span className="text-slate-400">&middot;</span>
          <span>{schoolConfig.schoolName}</span>
          <span className="text-slate-400">&middot;</span>
          <span className="font-semibold text-[#0B2240] tabular-nums">School ID: {schoolConfig.schoolId}</span>
        </div>
        <div className="text-slate-600 text-xs tabular-nums">
          Taong Panuruan {schoolConfig.schoolYear}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B2240]">
              Mga Seksyon at Gurong Tagapayo
            </h1>
            <span className="inline-flex items-center rounded-md bg-[#F8F7F4] text-[#0B2240] px-2.5 py-0.5 text-xs font-semibold border border-[#E2E1DC] tabular-nums">
              K hanggang Baitang 6
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Opisyal na manifest ng mga seksyon, silid-aralan, at faculty adviser sa {schoolConfig.schoolName}.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classrooms.map((c) => {
          const classStudents = students.filter(s => s.classroomId === c.id);

          return (
            <div key={c.id} className="p-5 bg-white border border-[#E2E1DC] rounded-md space-y-4 flex flex-col justify-between shadow-xs hover:border-[#CBD5E1] transition">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#F8F7F4] text-[#0B2240] border border-[#E2E1DC] tabular-nums">
                    Baitang {c.gradeLevel}
                  </span>
                  <span className="text-xs text-slate-600 font-medium tabular-nums">Silid {c.roomNumber}</span>
                </div>

                <h3 className="text-base font-semibold text-slate-900">{c.name}</h3>
                <p className="text-xs text-slate-600">
                  Gurong Tagapayo: <strong className="text-slate-900 font-semibold">{c.leadTeacherName}</strong>
                </p>
              </div>

              <div className="pt-3 border-t border-[#E2E1DC] flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <span className="tabular-nums">{classStudents.length || c.totalStudents} Mag-aaral</span>
                </span>
                <Link
                  href={`/admin/classes/${c.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#1B365D] hover:text-[#0B2240] hover:underline"
                >
                  <span>Tingnan ang Talaan</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
