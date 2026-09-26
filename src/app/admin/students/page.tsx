'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  Users, 
  Search, 
  ShieldAlert, 
  ArrowRight, 
  Filter, 
  IdCard, 
  Utensils, 
  CheckCircle2,
  MapPin,
  HeartHandshake
} from 'lucide-react';

export default function AdminStudentsPage() {
  const { students } = usePortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [fourPsFilter, setFourPsFilter] = useState<string>('all');

  const filtered = students.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      `${s.firstName} ${s.lastName} ${s.lrn} ${s.studentNumber}`.toLowerCase().includes(term) ||
      (s.barangayAddress && s.barangayAddress.toLowerCase().includes(term));
    const matchesGrade = gradeFilter === 'all' || s.gradeLevel === gradeFilter;
    const matches4Ps = fourPsFilter === 'all' || (fourPsFilter === '4ps' ? s.is4PsBeneficiary : !s.is4PsBeneficiary);
    return matchesSearch && matchesGrade && matches4Ps;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* DepEd Cavite Institutional Sub-Banner */}
      <div className="p-3 bg-[#FAF6EE] rounded-xl border border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1E3A5F]">DepEd School Form 1 (SF1)</span>
          <span className="text-slate-300">•</span>
          <span>School Register Masterlist</span>
          <span className="text-slate-300">•</span>
          <span className="font-mono text-emerald-800 font-bold">School ID: 107985</span>
        </div>
        <div className="text-slate-500 font-mono text-[11px]">
          Daine Elementary School • District of Indang
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              DepEd SF1 School Register
            </h1>
            <span className="rounded-full bg-purple-100 text-purple-900 px-2.5 py-0.5 text-xs font-bold border border-purple-200">
              {students.length} Opisyal na Naka-enroll
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Opisyal na masterlist ng mga mag-aaral na may 12-digit LRN, pagsusubaybay sa 4Ps at SBFP, at Form 8 nutritional status.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Hanapin sa LRN, pangalan, o address..."
              className="rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none w-64 shadow-xs"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none shadow-xs font-medium"
          >
            <option value="all">Lahat ng Baitang</option>
            <option value="K">Kindergarten</option>
            <option value="1">Baitang 1</option>
            <option value="2">Baitang 2</option>
            <option value="3">Baitang 3</option>
            <option value="4">Baitang 4</option>
            <option value="5">Baitang 5</option>
            <option value="6">Baitang 6</option>
          </select>

          <select
            value={fourPsFilter}
            onChange={(e) => setFourPsFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none shadow-xs font-medium"
          >
            <option value="all">4Ps & Non-4Ps</option>
            <option value="4ps">4Ps Beneficiaries Lamang</option>
            <option value="non-4ps">Non-4Ps Lamang</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Talaan ng mga Mag-aaral ({filtered.length} Ipinapakita)
          </span>
          <span className="text-xs text-slate-500 font-mono">Daine ES Masterlist</span>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((student) => (
            <div key={student.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50/70 transition text-xs">
              <div className="flex items-start sm:items-center gap-3.5">
                <img
                  src={student.photoUrl}
                  alt={student.firstName}
                  className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-200 shrink-0 mt-0.5 sm:mt-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{student.firstName} {student.middleName} {student.lastName}</span>
                    <span className="font-mono text-xs font-bold text-[#1E3A5F] bg-blue-50 px-2 py-0.2 rounded border border-blue-200">
                      LRN: {student.lrn}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="font-semibold text-slate-600">{student.gender === 'M' ? 'Lalaki' : 'Babae'}</span>
                  </div>

                  <div className="text-slate-600">
                    <strong>{student.classroomName}</strong> • Kapanganakan: {student.dob} • Magulang: {student.guardianName || 'Gng. Sarah Ramos-Santos'}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {student.is4PsBeneficiary && (
                      <span className="inline-flex items-center text-[10px] font-bold text-amber-900 bg-amber-100 px-2 py-0.2 rounded-md border border-amber-300">
                        4Ps Beneficiary
                      </span>
                    )}
                    {student.isFeedingProgramBeneficiary && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-900 bg-emerald-100 px-2 py-0.2 rounded-md border border-emerald-300">
                        <Utensils className="h-3 w-3 text-emerald-700" />
                        <span>SBFP Feeding</span>
                      </span>
                    )}
                    <span className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.2 rounded-md border border-slate-200 font-medium">
                      Nutrisyon: <strong>{student.nutritionalStatus}</strong>
                    </span>
                    {student.barangayAddress && (
                      <span className="text-[10px] text-slate-500 truncate max-w-xs">
                        📍 {student.barangayAddress}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end lg:self-auto shrink-0 pt-2 lg:pt-0">
                {student.allergies && student.allergies !== 'None' && (
                  <span className="inline-flex items-center gap-1 font-bold text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg text-[10px]">
                    <ShieldAlert className="h-3 w-3 text-rose-600" />
                    <span>{student.allergies}</span>
                  </span>
                )}
                
                <Link
                  href={`/admin/students/${student.id}`}
                  className="flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 px-3.5 py-2 font-bold transition border border-slate-200 shadow-xs"
                >
                  <span>SF1 Kumpletong Talaan</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
