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
import { schoolConfig } from '@/config/school';
import { Badge } from '@/components/ui/badge';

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
      <div className="p-3 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#0B2240]">DepEd School Form 1 (SF1)</span>
          <span className="text-slate-400">&middot;</span>
          <span>School Register Masterlist</span>
          <span className="text-slate-400">&middot;</span>
          <span className="font-semibold text-[#0B2240] tabular-nums">School ID: {schoolConfig.schoolId}</span>
        </div>
        <div className="text-slate-600 text-xs tabular-nums">
          {schoolConfig.schoolName} &middot; {schoolConfig.district}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B2240]">
              DepEd SF1 School Register
            </h1>
            <Badge variant="default" className="tabular-nums">
              {students.length} Opisyal na Naka-enroll
            </Badge>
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
              className="rounded-md border border-[#E2E1DC] bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none w-64 shadow-xs"
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none shadow-xs font-medium"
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
            className="rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none shadow-xs font-medium"
          >
            <option value="all">4Ps & Non-4Ps</option>
            <option value="4ps">4Ps Beneficiaries Lamang</option>
            <option value="non-4ps">Non-4Ps Lamang</option>
          </select>
        </div>
      </div>

      {/* Students Masterlist Container */}
      <div className="rounded-md overflow-hidden bg-white border border-[#E2E1DC] shadow-xs">
        <div className="p-3.5 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Talaan ng mga Mag-aaral ({filtered.length} Ipinapakita)
          </span>
          <span className="text-xs text-slate-600 font-medium tabular-nums">{schoolConfig.shortName} Masterlist</span>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {filtered.map((student) => (
            <div key={student.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-[#FBFBFA] transition text-xs">
              <div className="flex items-start sm:items-center gap-3.5">
                <img
                  src={student.photoUrl}
                  alt={student.firstName}
                  className="h-12 w-12 rounded-md object-cover ring-1 ring-[#E2E1DC] shrink-0 mt-0.5 sm:mt-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{student.firstName} {student.middleName} {student.lastName}</span>
                    <span className="tabular-nums text-xs font-semibold text-[#0B2240] bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                      LRN: {student.lrn}
                    </span>
                    <span className="text-slate-300">&middot;</span>
                    <span className="font-medium text-slate-600">{student.gender === 'M' ? 'Lalaki' : 'Babae'}</span>
                  </div>

                  <div className="text-slate-600">
                    <strong className="text-slate-900 font-semibold">{student.classroomName}</strong> &middot; Kapanganakan: <span className="tabular-nums">{student.dob}</span> &middot; Magulang: {student.guardianName || 'Gng. Sarah Ramos-Santos'}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {student.is4PsBeneficiary && (
                      <Badge dot="tardy" className="text-[11px]">
                        4Ps Beneficiary
                      </Badge>
                    )}
                    {student.isFeedingProgramBeneficiary && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                        <Utensils className="h-3 w-3 text-[#0B2240]" />
                        <span>SBFP Feeding</span>
                      </span>
                    )}
                    <span className="inline-flex items-center text-[11px] text-slate-700 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC] font-medium">
                      Nutrisyon: <strong className="ml-1 font-semibold text-slate-900">{student.nutritionalStatus}</strong>
                    </span>
                    {student.barangayAddress && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 truncate max-w-xs">
                        <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                        <span>{student.barangayAddress}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end lg:self-auto shrink-0 pt-2 lg:pt-0">
                {student.allergies && student.allergies !== 'None' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A1C2B] bg-[#F8F7F4] border border-[#E2E1DC] px-2.5 py-1 rounded-md">
                    <ShieldAlert className="h-3 w-3 text-[#8A1C2B]" />
                    <span>{student.allergies}</span>
                  </span>
                )}
                
                <Link
                  href={`/admin/students/${student.id}`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
                >
                  <span>SF1 Kumpletong Talaan</span>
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
