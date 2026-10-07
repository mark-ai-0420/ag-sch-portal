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
import { schoolConfig } from '@/config/school';
import { Badge } from '@/components/ui/badge';
import { SegmentedControl } from '@/components/ui/segmented-control';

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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-3 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2">
            <Link 
              href="/parent/dashboard"
              className="text-xs font-semibold text-[#0B2240] hover:text-[#1B365D] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Family Hub</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240] font-serif">
              DepEd Form 138 / SF9
            </h1>
            <Badge variant="default">
              Opisyal na Ulat ng Pag-unlad
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Learner Progress Report Card &middot; {schoolConfig.schoolName} (School ID: <span className="tabular-nums">{schoolConfig.schoolId}</span>)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Child Switcher: Reusable SegmentedControl */}
          <SegmentedControl
            ariaLabel="Piliin ang anak"
            value={selectedChildId}
            onChange={(val) => setSelectedChildId(val)}
            options={myChildren.map((c) => ({
              value: c.id,
              label: `${c.firstName} (${c.classroomName})`,
            }))}
          />

          <button
            type="button"
            onClick={() => {
              window.print();
              toast.success('Ihinahanda ang opisyal na DepEd SF9 para sa pag-print...');
            }}
            className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition"
          >
            <Printer className="h-4 w-4 text-[#C29B38]" />
            <span>I-print ang SF9</span>
          </button>
        </div>
      </div>

      {/* Official DepEd SF9 Report Card Document Container */}
      <div className="rounded-xl border border-[#E2E1DC] p-4 sm:p-8 bg-white space-y-6 shadow-xs print:shadow-none print:border-none print:p-0">
        
        {/* DepEd Institutional Document Header */}
        <div className="text-center space-y-1 pb-4 border-b border-[#0B2240]">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">Republika ng Pilipinas &middot; Kagawaran ng Edukasyon</div>
          <div className="text-xs text-slate-600">{schoolConfig.region} &middot; {schoolConfig.division} &middot; {schoolConfig.district}</div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B2240] font-serif uppercase pt-1">
            {schoolConfig.schoolName}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-700 font-medium">
            <span>School ID: <strong className="tabular-nums">{schoolConfig.schoolId}</strong></span>
            <span>&middot;</span>
            <span>School Year: <strong className="tabular-nums">{schoolConfig.schoolYear}</strong></span>
            <span>&middot;</span>
            <span>Curriculum: <strong>{schoolConfig.curriculum}</strong></span>
          </div>
        </div>

        {/* Learner Information Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-[#F8F7F4] p-4 sm:p-5 rounded-lg border border-[#E2E1DC] text-xs">
          <div>
            <span className="text-slate-500 block font-medium">Pangalan ng Mag-aaral:</span>
            <strong className="text-slate-900 text-sm">{activeChild.firstName} {activeChild.middleName} {activeChild.lastName}</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-medium">Learner Reference No. (LRN):</span>
            <strong className="tabular-nums text-[#0B2240] text-sm">{activeChild.lrn}</strong>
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

        {/* General Average Institutional Card */}
        <div className="rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-md bg-[#0B2240] text-white flex items-center justify-center font-bold text-xl shrink-0">
              <Award className="h-6 w-6 text-[#C29B38]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Heneral na Marka (General Average)
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white text-slate-800 border border-[#E2E1DC]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  <span>PASSED (Naipasa)</span>
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-bold text-[#0B2240] tracking-tight tabular-nums font-serif">
                  {finalGeneralAverage}%
                </span>
                <span className="text-sm sm:text-base font-semibold text-[#0B2240]">
                  {honorRollEligibility}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Alinsunod sa DepEd Order No. 8, s. 2015 at DO 36, s. 2016 (Awards and Recognition).
              </p>
            </div>
          </div>

          {/* Quarterly Progression Tally */}
          <div className="grid grid-cols-4 divide-x divide-[#E2E1DC] border border-[#E2E1DC] rounded-md bg-white text-center">
            <div className="px-3 py-2">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Q1</span>
              <span className="text-xs sm:text-sm tabular-nums font-semibold text-slate-900">{q1Avg}</span>
            </div>
            <div className="px-3 py-2">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Q2</span>
              <span className="text-xs sm:text-sm tabular-nums font-semibold text-slate-900">{q2Avg}</span>
            </div>
            <div className="px-3 py-2">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Q3</span>
              <span className="text-xs sm:text-sm tabular-nums font-semibold text-slate-900">{q3Avg}</span>
            </div>
            <div className="px-3 py-2">
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Q4</span>
              <span className="text-xs sm:text-sm tabular-nums font-semibold text-slate-900">{q4Avg}</span>
            </div>
          </div>
        </div>

        {/* Academic Performance / Learning Areas Table (Report on Learning Progress) */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0B2240] font-serif uppercase tracking-wide flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-[#0B2240]" />
              <span>Ulat sa Pag-unlad sa Pagkatuto (Report on Learning Progress and Achievement)</span>
            </h3>
            <span className="text-xs text-slate-600 tabular-nums">Passing Grade: 75</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E1DC]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8F7F4] text-slate-800 font-semibold border-b border-[#E2E1DC]">
                  <th className="px-4 py-3 border-r border-[#E2E1DC]">Mga Asignatura / Learning Areas</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">1</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">2</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">3</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">4</th>
                  <th className="px-4 py-3 text-center border-r border-[#E2E1DC] w-28">Huling Marka (Final)</th>
                  <th className="px-4 py-3 text-center w-36">Pasya (Remarks)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E1DC]">
                {tableRows.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#FBFBFA]'}>
                    <td className="px-4 py-3 font-medium text-slate-900 border-r border-[#E2E1DC]">{row.subject}</td>
                    <td className="px-3 py-3 text-center tabular-nums text-slate-700 border-r border-[#E2E1DC]">{row.q1}</td>
                    <td className="px-3 py-3 text-center tabular-nums text-slate-700 border-r border-[#E2E1DC]">{row.q2}</td>
                    <td className="px-3 py-3 text-center tabular-nums text-slate-700 border-r border-[#E2E1DC]">{row.q3}</td>
                    <td className="px-3 py-3 text-center tabular-nums text-slate-700 border-r border-[#E2E1DC]">{row.q4}</td>
                    <td className="px-4 py-3 text-center tabular-nums font-bold text-[#0B2240] border-r border-[#E2E1DC] bg-[#F8F7F4]/60">
                      {row.finalGrade}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-slate-800">
                      {row.remarks}
                    </td>
                  </tr>
                ))}
                {/* General Average Row */}
                <tr className="bg-[#F8F7F4] font-bold text-slate-900 border-t-2 border-[#E2E1DC]">
                  <td className="px-4 py-3.5 border-r border-[#E2E1DC] uppercase">Heneral na Marka (General Average)</td>
                  <td className="px-3 py-3.5 text-center tabular-nums border-r border-[#E2E1DC] text-[#0B2240]">{q1Avg}</td>
                  <td className="px-3 py-3.5 text-center tabular-nums border-r border-[#E2E1DC] text-[#0B2240]">{q2Avg}</td>
                  <td className="px-3 py-3.5 text-center tabular-nums border-r border-[#E2E1DC] text-[#0B2240]">{q3Avg}</td>
                  <td className="px-3 py-3.5 text-center tabular-nums border-r border-[#E2E1DC] text-[#0B2240]">{q4Avg}</td>
                  <td className="px-4 py-3.5 text-center tabular-nums text-base text-[#0B2240] border-r border-[#E2E1DC] bg-white font-serif">
                    {finalGeneralAverage}
                  </td>
                  <td className="px-4 py-3.5 text-center text-[#0B2240] font-bold bg-white">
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
            <h3 className="text-sm font-bold text-[#0B2240] font-serif uppercase tracking-wide">
              Ulat ukol sa Pag-unlad ng Pagkatao (Report on Learner's Observed Core Values)
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">DO 8, s. 2015</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E1DC]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8F7F4] text-slate-800 font-semibold border-b border-[#E2E1DC]">
                  <th className="px-4 py-3 border-r border-[#E2E1DC] w-48">Pangunahing Pagpapahalaga (Core Values)</th>
                  <th className="px-4 py-3 border-r border-[#E2E1DC]">Mga Pamantayang Kilos (Behavior Statements)</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">Q1</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">Q2</th>
                  <th className="px-3 py-3 text-center border-r border-[#E2E1DC] w-14">Q3</th>
                  <th className="px-3 py-3 text-center w-14">Q4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E1DC]">
                {coreValues.map((cv, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-[#FBFBFA]'}>
                    <td className="px-4 py-3 font-semibold text-slate-900 border-r border-[#E2E1DC]">{cv.coreValue}</td>
                    <td className="px-4 py-3 text-slate-600 border-r border-[#E2E1DC]">{cv.behaviorStatement}</td>
                    <td className="px-3 py-3 text-center font-bold text-[#0B2240] border-r border-[#E2E1DC]">{cv.q1}</td>
                    <td className="px-3 py-3 text-center font-bold text-[#0B2240] border-r border-[#E2E1DC]">{cv.q2}</td>
                    <td className="px-3 py-3 text-center font-bold text-[#0B2240] border-r border-[#E2E1DC]">{cv.q3}</td>
                    <td className="px-3 py-3 text-center font-bold text-[#0B2240]">{cv.q4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Core Values Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
            <div className="p-2.5 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md text-slate-700">
              <strong className="text-[#0B2240] font-semibold">AO</strong> - Palaging Ginagawa (Always Observed)
            </div>
            <div className="p-2.5 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md text-slate-700">
              <strong className="text-[#0B2240] font-semibold">SO</strong> - Madalas Ginagawa (Sometimes Observed)
            </div>
            <div className="p-2.5 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md text-slate-700">
              <strong className="text-[#0B2240] font-semibold">RO</strong> - Bihirang Ginagawa (Rarely Observed)
            </div>
            <div className="p-2.5 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md text-slate-700">
              <strong className="text-[#0B2240] font-semibold">NO</strong> - Hindi Ginagawa (Not Observed)
            </div>
          </div>
        </div>

        {/* DepEd Official Signatures Strip */}
        <div className="pt-6 border-t border-[#E2E1DC] grid grid-cols-1 sm:grid-cols-2 gap-8 text-center text-xs">
          <div className="space-y-1">
            <div className="h-9 flex items-center justify-center font-serif italic text-base text-slate-800">
              {activeChild.gradeLevel === '4' ? 'Maria Santos' : 'Aris Bautista'}
            </div>
            <div className="border-t border-slate-400 font-bold text-slate-900 pt-1 tracking-wide">
              {activeChild.gradeLevel === '4' ? 'GNG. MARIA SANTOS' : 'G. ARIS BAUTISTA'}
            </div>
            <div className="text-slate-500">Gurong Tagapayo (Class Adviser)</div>
          </div>

          <div className="space-y-1">
            <div className="h-9 flex items-center justify-center font-serif italic text-base text-slate-800">
              {schoolConfig.principal.name}
            </div>
            <div className="border-t border-slate-400 font-bold text-slate-900 pt-1 tracking-wide uppercase">
              {schoolConfig.principal.name}
            </div>
            <div className="text-slate-500">{schoolConfig.principal.title}</div>
          </div>
        </div>

      </div>

    </div>
  );
}
