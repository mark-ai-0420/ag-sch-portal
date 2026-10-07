'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  ArrowLeft, 
  ShieldAlert, 
  Phone, 
  Calendar, 
  Users, 
  FileText, 
  Award, 
  IdCard, 
  Utensils, 
  MapPin, 
  Building,
  HeartPulse
} from 'lucide-react';
import { schoolConfig } from '@/config/school';

export default function AdminStudentDetailPage() {
  const params = useParams();
  const studentId = params.id as string;
  const { students, authorizedPickups, emergencyContacts, studentGrades, currentProfile } = usePortal();

  const student = students.find(s => s.id === studentId);
  const isTeacher = currentProfile.role === 'teacher';
  const backHref = isTeacher ? '/teacher/dashboard' : '/admin/students';
  const backLabel = isTeacher ? 'Bumalik sa Classroom Cubbies' : 'Bumalik sa SF1 School Register Directory';

  if (!student) {
    return (
      <div className="max-w-md mx-auto mt-12 space-y-4 text-center p-8 bg-white border border-[#E2E1DC] rounded-md shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#F8F7F4] border border-[#E2E1DC] mx-auto">
          <FileText className="h-6 w-6 text-slate-500" />
        </div>
        <h2 className="text-lg font-semibold text-[#0B2240]">Hindi Natagpuan ang Mag-aaral (404)</h2>
        <p className="text-sm text-slate-600">
          Walang rekord ng mag-aaral para sa hiniling na ID sa opisyal na talaan ng {schoolConfig.schoolName}.
        </p>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] text-white px-4 py-2 text-xs font-semibold hover:bg-[#1B365D] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>
      </div>
    );
  }

  const pickups = authorizedPickups.filter(p => p.studentId === student.id);
  const contacts = emergencyContacts.filter(c => c.studentId === student.id);
  const grades = studentGrades.filter(g => g.studentId === student.id);

  // General Average compute
  const avgGrade = grades.length > 0 
    ? Math.round((grades.reduce((sum, g) => sum + g.score, 0) / grades.length) * 100) / 100
    : 92.5;

  return (
    <div className="space-y-6 pb-12">
      <div>
        <Link 
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#0B2240] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>
      </div>

      {/* Student Banner with DepEd SF1 Information */}
      <div className="p-6 bg-white border border-[#E2E1DC] rounded-md space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={student.photoUrl}
              alt={student.firstName}
              className="h-20 w-20 rounded-md object-cover ring-1 ring-[#E2E1DC] shadow-xs shrink-0"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold text-[#0B2240]">{student.firstName} {student.middleName} {student.lastName}</h1>
                <span className="tabular-nums text-xs font-semibold bg-[#F8F7F4] text-[#0B2240] px-2.5 py-0.5 rounded border border-[#E2E1DC]">
                  LRN: {student.lrn}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Pangkat: <strong className="text-slate-900 font-semibold">{student.classroomName}</strong> &middot; Kasarian: {student.gender === 'M' ? 'Lalaki (Male)' : 'Babae (Female)'} &middot; Kapanganakan: <span className="tabular-nums">{student.dob}</span>
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{student.barangayAddress || `Brgy. Central, ${schoolConfig.municipality}, ${schoolConfig.province}`}</span>
              </div>
              <div className="text-xs text-slate-600 font-medium">
                Pangunahing Magulang / Guardian: <strong className="text-slate-900 font-semibold">{student.guardianName || 'Gng. Sarah Ramos-Santos'}</strong>
              </div>
            </div>
          </div>

          {/* Social and Nutrition Badges */}
          <div className="p-3.5 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md space-y-1.5 sm:max-w-xs shrink-0 text-xs">
            <div className="font-semibold text-[#0B2240] flex items-center gap-1.5">
              <HeartPulse className="h-4 w-4 text-[#0B2240]" />
              <span>DepEd Form 8 & Social Programs</span>
            </div>
            <div className="flex items-center gap-1.5 pt-0.5">
              <span className="text-slate-600">Nutrisyon:</span>
              <span className="font-semibold text-slate-900">{student.nutritionalStatus}</span>
            </div>
            {student.is4PsBeneficiary && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-800 bg-white px-2 py-0.5 rounded border border-[#E2E1DC] w-fit">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600"></span>
                <span>4Ps Pantawid Beneficiary</span>
              </div>
            )}
            {student.isFeedingProgramBeneficiary && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-800 bg-white px-2 py-0.5 rounded border border-[#E2E1DC] w-fit">
                <Utensils className="h-3 w-3 text-[#0B2240]" />
                <span>SBFP Hot Lunch Program</span>
              </div>
            )}
          </div>
        </div>

        {student.allergies && student.allergies !== 'None' && (
          <div className="p-3 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md text-xs font-medium text-slate-800 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-[#8A1C2B] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold text-[#8A1C2B]">Allergy Action Protocol / Health Alert</div>
              <div className="text-[11px] text-slate-600">{student.allergies} - {student.medicalNotes}</div>
            </div>
          </div>
        )}
      </div>

      {/* Authorized Fetchers (Sundo) Roster */}
      <div className="rounded-md overflow-hidden bg-white border border-[#E2E1DC] shadow-xs">
        <div className="p-3.5 bg-[#F8F7F4] border-b border-[#E2E1DC]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Talaan ng mga Awtorisadong Sundo (Sundo Roster & Government ID Verification)
          </h2>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {pickups.map((contact) => (
            <div key={contact.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#FBFBFA] transition">
              <div className="flex items-center gap-3">
                <img
                  src={contact.photoUrl}
                  alt={contact.fullName}
                  className="h-10 w-10 rounded-md object-cover ring-1 ring-[#E2E1DC] shrink-0"
                />
                <div>
                  <div className="font-semibold text-slate-900">{contact.fullName} ({contact.relationship})</div>
                  <div className="text-slate-600 tabular-nums">{contact.phone}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase font-semibold text-slate-800 bg-[#F8F7F4] border border-[#E2E1DC] px-2.5 py-0.5 rounded">
                  {contact.governmentIdType}
                </span>
                {contact.idNumber && (
                  <span className="text-[11px] tabular-nums text-slate-700 font-semibold bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC]">
                    {contact.idNumber}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DepEd SF9 Academic Performance Summary */}
      <div className="rounded-md overflow-hidden bg-white border border-[#E2E1DC] shadow-xs">
        <div className="p-3.5 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            DepEd Form 138 / SF9 Talaan ng mga Marka (Quarterly Evaluation)
          </h2>
          <span className="text-xs font-semibold text-[#0B2240] bg-[#F8F7F4] px-2.5 py-0.5 rounded border border-[#E2E1DC] tabular-nums">
            Heneral na Marka: {avgGrade}% (Passed)
          </span>
        </div>

        <div className="divide-y divide-[#E2E1DC]">
          {grades.map((grd) => (
            <div key={grd.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#FBFBFA] transition">
              <div>
                <div className="font-semibold text-slate-900">{grd.subject} ({grd.standardTitle})</div>
                <div className="text-slate-600 italic">"{grd.developmentalRemarks}"</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-slate-500 tabular-nums uppercase">{grd.quarter}</span>
                <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#0B2240] text-white tabular-nums">
                  Marka: {grd.score} ({grd.descriptor})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
