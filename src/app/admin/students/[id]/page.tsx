'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  ArrowLeft, 
  ShieldAlert, 
  CheckCircle2, 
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

export default function AdminStudentDetailPage() {
  const params = useParams();
  const studentId = params.id as string;
  const { students, authorizedPickups, emergencyContacts, studentGrades } = usePortal();

  const student = students.find(s => s.id === studentId) || students[0];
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
          href="/admin/students"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa SF1 School Register Directory</span>
        </Link>
      </div>

      {/* Student Banner with DepEd SF1 Information */}
      <div className="cubby-card p-6 bg-white border-[#E5E0D8] space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={student.photoUrl}
              alt={student.firstName}
              className="h-20 w-20 rounded-2xl object-cover ring-4 ring-[#E5E0D8] shadow-md shrink-0"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{student.firstName} {student.middleName} {student.lastName}</h1>
                <span className="text-xs font-mono font-bold bg-blue-100 text-[#1E3A5F] px-2.5 py-0.5 rounded-full border border-blue-200">
                  LRN: {student.lrn}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Pangkat: <strong>{student.classroomName}</strong> • Kasarian: {student.gender === 'M' ? 'Lalaki (Male)' : 'Babae (Female)'} • Kapanganakan: {student.dob}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>{student.barangayAddress || 'Sitio Ilaya, Brgy. Daine I, Indang, Cavite'}</span>
              </div>
              <div className="text-xs text-slate-600 font-medium">
                Pangunahing Magulang / Guardian: <strong>{student.guardianName || 'Gng. Sarah Ramos-Santos'}</strong>
              </div>
            </div>
          </div>

          {/* Social and Nutrition Badges */}
          <div className="p-3 bg-[#FAF6EE] border border-[#E5E0D8] rounded-xl space-y-1 sm:max-w-xs shrink-0 text-xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <HeartPulse className="h-4 w-4 text-emerald-700" />
              <span>DepEd Form 8 & Social Programs</span>
            </div>
            <div className="flex items-center gap-1.5 pt-0.5">
              <span className="text-slate-500">Nutrisyon:</span>
              <span className="font-bold text-slate-900">{student.nutritionalStatus}</span>
            </div>
            {student.is4PsBeneficiary && (
              <div className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2 py-0.2 rounded border border-amber-300 w-fit">
                4Ps Pantawid Beneficiary
              </div>
            )}
            {student.isFeedingProgramBeneficiary && (
              <div className="text-[11px] font-bold text-emerald-900 bg-emerald-100 px-2 py-0.2 rounded border border-emerald-300 w-fit">
                SBFP Hot Lunch Program
              </div>
            )}
          </div>
        </div>

        {student.allergies && student.allergies !== 'None' && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-900 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
            <div>
              <div>Allergy Action Protocol / Health Alert</div>
              <div className="text-[11px] font-normal text-rose-700">{student.allergies} — {student.medicalNotes}</div>
            </div>
          </div>
        )}
      </div>

      {/* Authorized Fetchers (Sundo) Roster */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Talaan ng mga Awtorisadong Sundo (Sundo Roster & Government ID Verification)
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {pickups.map((contact) => (
            <div key={contact.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={contact.photoUrl}
                  alt={contact.fullName}
                  className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                />
                <div>
                  <div className="font-bold text-slate-900">{contact.fullName} ({contact.relationship})</div>
                  <div className="text-slate-500 font-mono">{contact.phone}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  {contact.governmentIdType}
                </span>
                {contact.idNumber && (
                  <span className="text-[11px] font-mono text-slate-600 font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {contact.idNumber}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DepEd SF9 Academic Performance Summary */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            DepEd Form 138 / SF9 Talaan ng mga Marka (Quarterly Evaluation)
          </h2>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Heneral na Marka: {avgGrade}% (Passed)
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {grades.map((grd) => (
            <div key={grd.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-50/70 transition">
              <div>
                <div className="font-bold text-slate-900">{grd.subject} ({grd.standardTitle})</div>
                <div className="text-slate-500 italic">"{grd.developmentalRemarks}"</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-slate-400 font-mono uppercase">{grd.quarter}</span>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#1E3A5F] text-white">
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
