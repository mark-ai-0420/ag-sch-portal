'use client';

import React from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { School, Users, ArrowRight, LayoutGrid, Building, CheckCircle2 } from 'lucide-react';

export default function AdminClassesPage() {
  const { classrooms, students } = usePortal();

  return (
    <div className="space-y-6 pb-12">
      
      {/* DepEd Cavite Institutional Sub-Banner */}
      <div className="p-3 bg-[#FAF6EE] rounded-xl border border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1E3A5F]">Talaan ng mga Seksyon at Silid-Aralan (Classroom Manifests)</span>
          <span className="text-slate-300">•</span>
          <span>Daine Elementary School</span>
          <span className="text-slate-300">•</span>
          <span className="font-mono text-emerald-800 font-bold">School ID: 107985</span>
        </div>
        <div className="text-slate-500 font-mono text-[11px]">
          Taong Panuruan 2026–2027
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Mga Seksyon at Gurong Tagapayo
            </h1>
            <span className="rounded-full bg-purple-100 text-purple-900 px-2.5 py-0.5 text-xs font-bold border border-purple-200">
              K hanggang Baitang 6
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Opisyal na manifest ng mga seksyon, silid-aralan, at faculty adviser sa Daine Elementary School.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classrooms.map((c) => {
          const classStudents = students.filter(s => s.classroomId === c.id);

          return (
            <div key={c.id} className="cubby-card p-5 bg-white border-[#E5E0D8] space-y-4 flex flex-col justify-between shadow-xs hover:shadow-md transition">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1E3A5F] border border-blue-200">
                    Baitang {c.gradeLevel}
                  </span>
                  <span className="text-xs font-mono text-slate-500 font-medium">Silid {c.roomNumber}</span>
                </div>

                <h3 className="text-base font-extrabold text-slate-900">{c.name}</h3>
                <p className="text-xs text-slate-600">
                  Gurong Tagapayo: <strong className="text-slate-900">{c.leadTeacherName}</strong>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <span>{classStudents.length || c.totalStudents} Mag-aaral</span>
                </span>
                <Link
                  href={`/admin/classes/${c.id}`}
                  className="flex items-center gap-1 font-bold text-[#1E3A5F] hover:underline"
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
