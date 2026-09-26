'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  BookOpenCheck, 
  Printer, 
  CheckCircle2, 
  Award, 
  Calendar, 
  Sparkles, 
  ArrowLeft,
  IdCard,
  Building,
  School,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

export default function ParentGradesPage() {
  const { students, studentGrades } = usePortal();
  const myChildren = students.filter(s => 
    s.id === 'stud-juan-santos' || 
    s.id === 'stud-maria-santos' || 
    s.id === 'stud-juan-ramos' || 
    s.id === 'stud-maria-ramos' ||
    s.guardianName?.includes('Ramos-Santos')
  );
  const fallbackChild = myChildren[0] || students[0] || {
    id: 'stud-juan-santos',
    lrn: '107985240001',
    studentNumber: '107985240001',
    firstName: 'Juan',
    middleName: 'Alcantara',
    lastName: 'Ramos-Santos',
    classroomName: 'Grade 4 - Narra',
    gradeLevel: '4' as const,
    dob: '2016-04-12',
    gender: 'M' as const,
    classroomId: 'class-room-104',
    photoUrl: 'https://images.unsplash.com/photo-1543332164-6e82f355badc?w=150&auto=format&fit=crop&q=80',
    is4PsBeneficiary: true,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal' as const
  };

  const [selectedChildId, setSelectedChildId] = useState(fallbackChild.id);
  const activeChild = myChildren.find(c => c.id === selectedChildId) || fallbackChild;
  const grades = studentGrades.filter(g => g.studentId === activeChild.id);

  // DepEd K to 12 / MATATAG Learning Areas according to Grade Level
  const learningAreasGrade4 = [
    { subject: 'Filipino', q1: 91, q2: 93, q3: 92, q4: 94 },
    { subject: 'English', q1: 89, q2: 91, q3: 90, q4: 92 },
    { subject: 'Mathematics', q1: 94, q2: 95, q3: 96, q4: 95 },
    { subject: 'Science', q1: 90, q2: 92, q3: 93, q4: 93 },
    { subject: 'Araling Panlipunan (AP)', q1: 92, q2: 91, q3: 93, q4: 94 },
    { subject: 'Edukasyon sa Pagpapakatao (EsP)', q1: 95, q2: 96, q3: 95, q4: 96 },
    { subject: 'MAPEH (Music, Arts, PE, Health)', q1: 90, q2: 90, q3: 92, q4: 92 },
    { subject: 'EPP / TLE (Agrikultura)', q1: 92, q2: 93, q3: 94, q4: 93 }
  ];

  const learningAreasGrade1 = [
    { subject: 'Filipino', q1: 88, q2: 90, q3: 89, q4: 91 },
    { subject: 'English', q1: 89, q2: 91, q3: 90, q4: 92 },
    { subject: 'Mathematics', q1: 91, q2: 92, q3: 93, q4: 93 },
    { subject: 'Araling Panlipunan', q1: 89, q2: 90, q3: 91, q4: 92 },
    { subject: 'Edukasyon sa Pagpapakatao (EsP)', q1: 94, q2: 95, q3: 94, q4: 96 },
    { subject: 'MAPEH', q1: 90, q2: 92, q3: 91, q4: 93 }
  ];

  const currentLearningAreas = activeChild.gradeLevel === '4' ? learningAreasGrade4 : learningAreasGrade1;

  // Compute final ratings per learning area
  const tableRows = currentLearningAreas.map((row) => {
    const finalGrade = Math.round((row.q1 + row.q2 + row.q3 + row.q4) / 4);
    const remarks = finalGrade >= 75 ? 'PASSED (Naipasa)' : 'FAILED';
    return {
      ...row,
      finalGrade,
      remarks
    };
  });

  // Calculate General Averages
  const q1Avg = Math.round((tableRows.reduce((a, b) => a + b.q1, 0) / tableRows.length) * 100) / 100;
  const q2Avg = Math.round((tableRows.reduce((a, b) => a + b.q2, 0) / tableRows.length) * 100) / 100;
  const q3Avg = Math.round((tableRows.reduce((a, b) => a + b.q3, 0) / tableRows.length) * 100) / 100;
  const q4Avg = Math.round((tableRows.reduce((a, b) => a + b.q4, 0) / tableRows.length) * 100) / 100;
  const finalGeneralAverage = Math.round(((q1Avg + q2Avg + q3Avg + q4Avg) / 4) * 100) / 100;

  // Honor Roll eligibility
  let honorRollEligibility = 'No Academic Award';
  if (finalGeneralAverage >= 98 && tableRows.every(r => r.finalGrade >= 75)) {
    honorRollEligibility = 'With Highest Honors (May Pinakamataas na Karangalan)';
  } else if (finalGeneralAverage >= 95 && tableRows.every(r => r.finalGrade >= 75)) {
    honorRollEligibility = 'With High Honors (May Mataas na Karangalan)';
  } else if (finalGeneralAverage >= 90 && tableRows.every(r => r.finalGrade >= 75)) {
    honorRollEligibility = 'With Honors (May Karangalan)';
  }

  // DepEd Observed Core Values (DO 8, s. 2015)
  const coreValues = [
    {
      coreValue: '1. Maka-Diyos',
      behaviorStatement: 'Nagpapahayag ng sariling paniniwala sa Diyos at gumagalang sa iba; nagpapakita ng katapatan at kabutihan.',
      q1: 'AO', q2: 'AO', q3: 'AO', q4: 'AO'
    },
    {
      coreValue: '2. Makatao',
      behaviorStatement: 'Sensitibo sa pagkakaiba ng bawat isa; nagpapakita ng pakikiisa at paggalang sa kapwa kamag-aral.',
      q1: 'AO', q2: 'AO', q3: 'AO', q4: 'AO'
    },
    {
      coreValue: '3. Makakalikasan',
      behaviorStatement: 'Nangangalaga sa kapaligiran at maayos na gumagamit ng mga likas na yaman sa paaralan.',
      q1: 'AO', q2: 'SO', q3: 'AO', q4: 'AO'
    },
    {
      coreValue: '4. Makabansa',
      behaviorStatement: 'Nagpapakita ng pagmamalaki sa pagiging Pilipino; sumusunod sa mga alituntunin ng paaralan at pamayanan.',
      q1: 'AO', q2: 'AO', q3: 'AO', q4: 'AO'
    }
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Controls: Back, Child Switcher, Print Action */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Link 
              href="/parent/dashboard"
              className="text-xs font-semibold text-[#1E3A5F] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Family Hub</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              DepEd Form 138 / SF9
            </h1>
            <span className="rounded-full bg-blue-100 text-[#1E3A5F] px-2.5 py-0.5 text-xs font-bold border border-blue-200">
              Opisyal na Ulat ng Pag-unlad
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Learner Progress Report Card • Daine Elementary School (School ID: 107985)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Child Switcher */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
            {myChildren.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChildId(c.id)}
                className={`px-3 py-1.5 rounded-lg transition ${selectedChildId === c.id ? 'bg-white text-[#1E3A5F] shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {c.firstName} ({c.classroomName})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              window.print();
              toast.success('Ihinahanda ang opisyal na DepEd SF9 para sa pag-print...');
            }}
            className="flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Printer className="h-4 w-4 text-amber-300" />
            <span>I-print ang SF9</span>
          </button>
        </div>
      </div>

      {/* Official DepEd SF9 Report Card Document Container */}
      <div className="rounded-2xl border border-[#E5E0D8] p-4 sm:p-8 bg-white space-y-6 shadow-xs print:shadow-none print:border-none print:p-0">
        
        {/* DepEd Institutional Document Header */}
        <div className="text-center space-y-1 pb-4 border-b-2 border-slate-900">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">Republika ng Pilipinas • Kagawaran ng Edukasyon</div>
          <div className="text-xs text-slate-600">Rehiyon IV-A (CALABARZON) • Sangay ng Cavite • Distrito ng Indang</div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 uppercase pt-1">
            Daine Elementary School
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-700 font-medium">
            <span>School ID: <strong className="font-mono">107985</strong></span>
            <span>•</span>
            <span>School Year: <strong>2026–2027</strong></span>
            <span>•</span>
            <span>Curriculum: <strong>K to 12 / MATATAG</strong></span>
          </div>
        </div>

        {/* Learner Information Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-[#FAF6EE] p-4 sm:p-5 rounded-2xl border border-[#E5E0D8] text-xs">
          <div>
            <span className="text-slate-500 block font-medium">Pangalan ng Mag-aaral:</span>
            <strong className="text-slate-900 text-sm">{activeChild.firstName} {activeChild.middleName} {activeChild.lastName}</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-medium">Learner Reference No. (LRN):</span>
            <strong className="font-mono text-[#1E3A5F] text-sm">{activeChild.lrn}</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-medium">Baitang at Pangkat:</span>
            <strong className="text-slate-900 text-sm">{activeChild.classroomName}</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-medium">Gurong Tagapayo (Adviser):</span>
            <strong className="text-slate-900 text-sm">{activeChild.gradeLevel === '4' ? 'Gng. Maria Santos' : 'G. Aris Bautista'}</strong>
          </div>
        </div>

        {/* Prominent & Spacious General Average Top Card */}
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#E5E0D8] p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-amber-100 border border-amber-300 text-amber-950 flex items-center justify-center font-bold text-xl sm:text-2xl shadow-xs shrink-0">
              🏆
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Heneral na Marka (General Average)
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                  PASSED (Naipasa)
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight font-mono">
                  {finalGeneralAverage}%
                </span>
                <span className="text-sm sm:text-base font-extrabold text-[#1E3A5F]">
                  {honorRollEligibility}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Alinsunod sa DepEd Order No. 8, s. 2015 & DO 36, s. 2016 (Awards and Recognition).
              </p>
            </div>
          </div>

          {/* Quarterly Progression Tally */}
          <div className="grid grid-cols-4 gap-1 sm:flex sm:items-center sm:gap-2 self-stretch sm:self-start md:self-auto bg-white p-2 rounded-xl border border-[#E5E0D8] shadow-xs">
            <div className="text-center px-1 sm:px-3 py-1 border-r border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Q1</span>
              <span className="text-xs sm:text-sm font-mono font-bold text-slate-800">{q1Avg}</span>
            </div>
            <div className="text-center px-1 sm:px-3 py-1 border-r border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Q2</span>
              <span className="text-xs sm:text-sm font-mono font-bold text-slate-800">{q2Avg}</span>
            </div>
            <div className="text-center px-1 sm:px-3 py-1 border-r border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Q3</span>
              <span className="text-xs sm:text-sm font-mono font-bold text-slate-800">{q3Avg}</span>
            </div>
            <div className="text-center px-1 sm:px-3 py-1">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Q4</span>
              <span className="text-xs sm:text-sm font-mono font-bold text-slate-800">{q4Avg}</span>
            </div>
          </div>
        </div>

        {/* Academic Performance / Learning Areas Table (Report on Learning Progress) */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-[#1E3A5F]" />
              <span>Ulat sa Pag-unlad sa Pagkatuto (Report on Learning Progress and Achievement)</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">Passing Grade: 75</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-300">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#1E3A5F] text-white font-bold border-b border-slate-300">
                  <th className="px-4 py-3.5 border-r border-white/20">Mga Asignatura / Learning Areas</th>
                  <th className="px-4 py-3.5 text-center border-r border-white/20 w-16">1</th>
                  <th className="px-4 py-3.5 text-center border-r border-white/20 w-16">2</th>
                  <th className="px-4 py-3.5 text-center border-r border-white/20 w-16">3</th>
                  <th className="px-4 py-3.5 text-center border-r border-white/20 w-16">4</th>
                  <th className="px-4 py-3.5 text-center border-r border-white/20 w-28">Huling Marka (Final)</th>
                  <th className="px-4 py-3.5 text-center w-36">Pasya (Remarks)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tableRows.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 border-r border-slate-200">{row.subject}</td>
                    <td className="px-4 py-3.5 text-center font-mono text-slate-700 border-r border-slate-200">{row.q1}</td>
                    <td className="px-4 py-3.5 text-center font-mono text-slate-700 border-r border-slate-200">{row.q2}</td>
                    <td className="px-4 py-3.5 text-center font-mono text-slate-700 border-r border-slate-200">{row.q3}</td>
                    <td className="px-4 py-3.5 text-center font-mono text-slate-700 border-r border-slate-200">{row.q4}</td>
                    <td className="px-4 py-3.5 text-center font-mono font-extrabold text-[#1E3A5F] border-r border-slate-200 bg-blue-50/40">
                      {row.finalGrade}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-800">
                      {row.remarks}
                    </td>
                  </tr>
                ))}
                {/* General Average Row */}
                <tr className="bg-[#FAF6EE] font-extrabold text-slate-950 border-t-2 border-slate-300">
                  <td className="px-4 py-3.5 border-r border-slate-300 uppercase">Heneral na Marka (General Average)</td>
                  <td className="px-4 py-3.5 text-center font-mono border-r border-slate-300 text-[#1E3A5F]">{q1Avg}</td>
                  <td className="px-4 py-3.5 text-center font-mono border-r border-slate-300 text-[#1E3A5F]">{q2Avg}</td>
                  <td className="px-4 py-3.5 text-center font-mono border-r border-slate-300 text-[#1E3A5F]">{q3Avg}</td>
                  <td className="px-4 py-3.5 text-center font-mono border-r border-slate-300 text-[#1E3A5F]">{q4Avg}</td>
                  <td className="px-4 py-3.5 text-center font-mono text-base text-emerald-800 border-r border-slate-300 bg-emerald-50">
                    {finalGeneralAverage}
                  </td>
                  <td className="px-4 py-3.5 text-center text-emerald-800 font-extrabold bg-emerald-50">
                    PASSED (Naipasa)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Observed Core Values (DepEd Order No. 8, s. 2015) */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
              Ulat ukol sa Pag-unlad ng Pagkatao (Report on Learner's Observed Core Values)
            </h3>
            <span className="text-xs text-slate-500 font-mono">DO 8, s. 2015</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-300">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF6EE] text-slate-900 font-bold border-b border-slate-300">
                  <th className="px-4 py-3.5 border-r border-slate-300 w-44">Pangunahing Pagpapahalaga (Core Values)</th>
                  <th className="px-4 py-3.5 border-r border-slate-300">Mga Pamantayang Kilos (Behavior Statements)</th>
                  <th className="px-4 py-3.5 text-center border-r border-slate-300 w-16">Q1</th>
                  <th className="px-4 py-3.5 text-center border-r border-slate-300 w-16">Q2</th>
                  <th className="px-4 py-3.5 text-center border-r border-slate-300 w-16">Q3</th>
                  <th className="px-4 py-3.5 text-center w-16">Q4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {coreValues.map((cv, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                    <td className="px-4 py-3.5 font-bold text-slate-900 border-r border-slate-200">{cv.coreValue}</td>
                    <td className="px-4 py-3.5 text-slate-600 border-r border-slate-200">{cv.behaviorStatement}</td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-700 border-r border-slate-200 bg-emerald-50/40">{cv.q1}</td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-700 border-r border-slate-200 bg-emerald-50/40">{cv.q2}</td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-700 border-r border-slate-200 bg-emerald-50/40">{cv.q3}</td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-700 bg-emerald-50/40">{cv.q4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Core Values Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
              <strong className="text-emerald-700 font-bold font-mono">AO</strong> — Palaging Ginagawa (Always Observed)
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
              <strong className="text-blue-700 font-bold font-mono">SO</strong> — Madalas Ginagawa (Sometimes Observed)
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
              <strong className="text-amber-700 font-bold font-mono">RO</strong> — Bihirang Ginagawa (Rarely Observed)
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
              <strong className="text-rose-700 font-bold font-mono">NO</strong> — Hindi Ginagawa (Not Observed)
            </div>
          </div>
        </div>

        {/* DepEd Official Signatures Strip */}
        <div className="pt-6 border-t-2 border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center text-xs">
          <div className="space-y-1">
            <div className="h-10 flex items-center justify-center font-cursive text-lg text-slate-800">
              {activeChild.gradeLevel === '4' ? 'Maria Santos' : 'Aris Bautista'}
            </div>
            <div className="border-t border-slate-400 font-bold text-slate-900 pt-1">
              {activeChild.gradeLevel === '4' ? 'GNG. MARIA SANTOS' : 'G. ARIS BAUTISTA'}
            </div>
            <div className="text-slate-500">Gurong Tagapayo (Class Adviser)</div>
          </div>

          <div className="space-y-1">
            <div className="h-10 flex items-center justify-center font-cursive text-lg text-slate-800">
              Roberto Rivera, EdD
            </div>
            <div className="border-t border-slate-400 font-bold text-slate-900 pt-1">
              DR. ELENA RIVERA
            </div>
            <div className="text-slate-500">Principal IV / Punongguro</div>
          </div>
        </div>

      </div>

    </div>
  );
}
