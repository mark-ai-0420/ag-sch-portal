'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  Heart,
  Download,
  Info,
  X,
  Check,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';
import { DepEdSubject, CoreValueMarking } from '@/types/database';
import { getDepEdDescriptor } from '@/lib/store/portal-store';

export default function TeacherGradebookPage() {
  const { 
    currentProfile,
    students, 
    academicStandards, 
    studentGrades, 
    coreValueEvaluations, 
    saveGrade, 
    saveCoreValues 
  } = usePortal();

  const roomStudents = students.filter(s => s.classroomId === 'class-room-104');

  const [activeQuarter, setActiveQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q1');
  const [activeDomain, setActiveDomain] = useState<string>('Lahat');
  const [inputScores, setInputScores] = useState<Record<string, string>>({});
  const [remarkDrafts, setRemarkDrafts] = useState<Record<string, string>>({});
  const [editingRemarkKey, setEditingRemarkKey] = useState<string | null>(null);

  // Core Values Modal State
  const [selectedStudentForCV, setSelectedStudentForCV] = useState<string | null>(null);
  const [cvMakaDiyos, setCvMakaDiyos] = useState<CoreValueMarking>('AO');
  const [cvMakatao, setCvMakatao] = useState<CoreValueMarking>('AO');
  const [cvMakakalikasan, setCvMakakalikasan] = useState<CoreValueMarking>('AO');
  const [cvMakabansa, setCvMakabansa] = useState<CoreValueMarking>('AO');
  const [cvRemarks, setCvRemarks] = useState('');

  const subjects: Array<'Lahat' | DepEdSubject> = [
    'Lahat',
    'Filipino', 
    'English', 
    'Mathematics', 
    'Science', 
    'Araling Panlipunan', 
    'Edukasyon sa Pagpapakatao', 
    'MAPEH', 
    'EPP/TLE'
  ];

  const filteredStandards = academicStandards.filter(s => {
    if (activeDomain === 'Lahat') return true;
    return s.subject === activeDomain;
  });

  const handleScoreBlurOrEnter = (studentId: string, standardId: string, valStr: string) => {
    const num = parseInt(valStr, 10);
    if (isNaN(num)) return;
    const clamped = Math.max(60, Math.min(100, num));
    const key = `${studentId}-${standardId}`;
    saveGrade(studentId, standardId, activeQuarter, clamped, remarkDrafts[key]);
    toast.success(`Nai-record ang markang ${clamped} (${getDepEdDescriptor(clamped).code})`);
  };

  const handleSaveRemark = (studentId: string, standardId: string) => {
    const key = `${studentId}-${standardId}`;
    const existing = studentGrades.find(g => g.studentId === studentId && g.standardId === standardId && g.quarter === activeQuarter);
    const score = existing?.score || 85;
    saveGrade(studentId, standardId, activeQuarter, score, remarkDrafts[key]);
    setEditingRemarkKey(null);
    toast.success('Nai-save ang puna sa pagkatuto');
  };

  // Open Core Values Modal for student
  const handleOpenCoreValues = (studentId: string) => {
    const existing = coreValueEvaluations.find(cv => cv.studentId === studentId && cv.quarter === activeQuarter);
    setSelectedStudentForCV(studentId);
    setCvMakaDiyos(existing?.makaDiyos || 'AO');
    setCvMakatao(existing?.makatao || 'AO');
    setCvMakakalikasan(existing?.makakalikasan || 'AO');
    setCvMakabansa(existing?.makabansa || 'AO');
    setCvRemarks(existing?.remarks || '');
  };

  const handleSaveCoreValues = () => {
    if (!selectedStudentForCV) return;
    saveCoreValues(selectedStudentForCV, activeQuarter, {
      makaDiyos: cvMakaDiyos,
      makatao: cvMakatao,
      makakalikasan: cvMakakalikasan,
      makabansa: cvMakabansa,
      remarks: cvRemarks
    });
    toast.success('Matagumpay na nai-save ang DepEd Core Values rating!');
    setSelectedStudentForCV(null);
  };

  const selectedStudentObj = students.find(s => s.id === selectedStudentForCV);

  return (
    <div className="space-y-6">
      
      {/* Header & Term Selector */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              DepEd E-Class Record (Grading Sheet)
            </h1>
            <span className="rounded-full bg-[#EBF3FA] text-[#2E5B88] border border-[#2E5B88]/20 px-2.5 py-0.5 text-xs font-bold">
              Grade 4 - Narra • SY 2026-2027
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Opisyal na talaan ng marka para kay <strong>{currentProfile.fullName}</strong>. Ayon sa DepEd Order No. 8, s. 2015 (Passing mark: 75, Scale: 60–100).
          </p>
        </div>

        {/* Term & Export Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Kuwarter:</span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
              {(['Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setActiveQuarter(q)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-lg transition ${
                    activeQuarter === q 
                      ? 'bg-[#2E5B88] text-white shadow-xs' 
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => toast.success('Na-export ang opisyal na DepEd E-Class Record (Form 137 / Form 138 Sheet)!')}
            className="flex items-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Download className="h-4 w-4" />
            <span>Export E-Class Record</span>
          </button>
        </div>
      </div>

      {/* DepEd Statutory Grading Scale & Descriptors Legend: Clean High-Contrast Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <div className="p-3 rounded-xl border border-emerald-300 bg-emerald-50/70 shadow-2xs">
          <div className="font-bold text-emerald-950 flex items-center justify-between">
            <span>90 – 100</span>
            <span className="text-[10px] uppercase font-black bg-emerald-200 text-emerald-950 px-1.5 py-0.5 rounded border border-emerald-400">O</span>
          </div>
          <p className="text-[11px] font-bold text-emerald-900 mt-1">Outstanding</p>
          <p className="text-[10px] text-emerald-800">Napakahusay</p>
        </div>

        <div className="p-3 rounded-xl border border-blue-300 bg-blue-50/70 shadow-2xs">
          <div className="font-bold text-blue-950 flex items-center justify-between">
            <span>85 – 89</span>
            <span className="text-[10px] uppercase font-black bg-blue-200 text-blue-950 px-1.5 py-0.5 rounded border border-blue-400">VS</span>
          </div>
          <p className="text-[11px] font-bold text-blue-900 mt-1">Very Satisfactory</p>
          <p className="text-[10px] text-blue-800">Lubhang Kasiya-siya</p>
        </div>

        <div className="p-3 rounded-xl border border-teal-300 bg-teal-50/70 shadow-2xs">
          <div className="font-bold text-teal-950 flex items-center justify-between">
            <span>80 – 84</span>
            <span className="text-[10px] uppercase font-black bg-teal-200 text-teal-950 px-1.5 py-0.5 rounded border border-teal-400">S</span>
          </div>
          <p className="text-[11px] font-bold text-teal-900 mt-1">Satisfactory</p>
          <p className="text-[10px] text-teal-800">Kasiya-siya</p>
        </div>

        <div className="p-3 rounded-xl border border-amber-300 bg-amber-50/70 shadow-2xs">
          <div className="font-bold text-amber-950 flex items-center justify-between">
            <span>75 – 79</span>
            <span className="text-[10px] uppercase font-black bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded border border-amber-400">FS</span>
          </div>
          <p className="text-[11px] font-bold text-amber-900 mt-1">Fairly Satisfactory</p>
          <p className="text-[10px] text-amber-800">Katamtaman (Passing)</p>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3 rounded-xl border border-rose-300 bg-rose-50/70 shadow-2xs">
          <div className="font-bold text-rose-950 flex items-center justify-between">
            <span>Below 75</span>
            <span className="text-[10px] uppercase font-black bg-rose-200 text-rose-950 px-1.5 py-0.5 rounded border border-rose-400">DNME</span>
          </div>
          <p className="text-[11px] font-bold text-rose-900 mt-1">Did Not Meet</p>
          <p className="text-[10px] text-rose-800">Nangangailangan ng Gabay</p>
        </div>
      </div>

      {/* Learning Area Subject Domain Filter Tabs: Clear with Comfortable Spacing */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-semibold text-slate-500 mr-1 shrink-0">Asignatura:</span>
        {subjects.map((sub) => (
          <button
            key={sub}
            type="button"
            onClick={() => setActiveDomain(sub)}
            className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shadow-2xs ${
              activeDomain === sub 
                ? 'bg-[#2E5B88] text-white shadow-xs' 
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {/* E-Class Record Table: Generous Row Height (py-4.5) & High-Contrast Badges */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF6EE] border-b border-[#E5E0D8] text-slate-700">
                <th className="p-4 sm:py-4.5 font-bold uppercase tracking-wider min-w-[240px]">
                  Pangalan ng Mag-aaral / LRN
                </th>
                <th className="p-4 sm:py-4.5 font-bold min-w-[140px] border-l border-[#E5E0D8] text-center">
                  Core Values
                </th>
                {filteredStandards.map((std) => (
                  <th key={std.id} className="p-4 sm:py-4.5 font-bold min-w-[180px] border-l border-[#E5E0D8]">
                    <div className="text-[10px] font-mono font-bold text-[#2E5B88] uppercase">{std.code}</div>
                    <div className="font-semibold text-slate-900 truncate" title={std.description}>
                      {std.subject} • {std.title}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roomStudents.map((student) => {
                const cv = coreValueEvaluations.find(c => c.studentId === student.id && c.quarter === activeQuarter);

                return (
                  <tr key={student.id} className="hover:bg-[#FAF6EE]/40 transition">
                    
                    {/* Student Column with LRN plaque */}
                    <td className="p-4 sm:py-4.5 font-semibold text-slate-900">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.photoUrl}
                          alt={student.firstName}
                          className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
                        />
                        <div>
                          <Link 
                            href={`/admin/students/${student.id}`}
                            className="font-bold text-slate-900 hover:text-[#2E5B88] hover:underline"
                          >
                            {student.lastName}, {student.firstName}
                          </Link>
                          <div className="mt-0.5 inline-block rounded bg-[#F2EDE4] border border-[#D5CEBF] px-1.5 py-0.2 text-[10px] font-mono font-bold text-slate-700">
                            LRN {student.lrn}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Core Values Evaluation Button & Quick Summary */}
                    <td className="p-4 sm:py-4.5 border-l border-slate-100 text-center align-middle">
                      <button
                        type="button"
                        onClick={() => handleOpenCoreValues(student.id)}
                        className="inline-flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/90 px-3 py-1.5 transition text-amber-950 shadow-2xs"
                        title="I-evaluate ang DepEd Core Values (Maka-Diyos, Makatao, Makakalikasan, Makabansa)"
                      >
                        <div className="flex items-center gap-1 text-[11px] font-bold">
                          <Heart className="h-3 w-3 text-rose-600 fill-rose-600" />
                          <span>Core Values</span>
                        </div>
                        <div className="text-[10px] font-mono font-bold text-amber-900">
                          {cv ? `${cv.makaDiyos} • ${cv.makatao} • ${cv.makakalikasan} • ${cv.makabansa}` : 'I-rate'}
                        </div>
                      </button>
                    </td>

                    {/* Standard Grade Cells with Numerical Input & High-Contrast Badges */}
                    {filteredStandards.map((std) => {
                      const grade = studentGrades.find(
                        g => g.studentId === student.id && g.standardId === std.id && g.quarter === activeQuarter
                      );
                      const currentScore = grade ? grade.score : 85;
                      const { descriptor, code } = getDepEdDescriptor(currentScore);
                      const key = `${student.id}-${std.id}`;
                      const isEditing = editingRemarkKey === key;
                      const inputValue = inputScores[key] ?? currentScore.toString();

                      const badgeColor = 
                        code === 'O' ? 'bg-emerald-100 text-emerald-950 font-black border-emerald-300' :
                        code === 'VS' ? 'bg-blue-100 text-blue-950 font-black border-blue-300' :
                        code === 'S' ? 'bg-teal-100 text-teal-950 font-black border-teal-300' :
                        code === 'FS' ? 'bg-amber-100 text-amber-950 font-black border-amber-300' :
                        'bg-rose-100 text-rose-950 font-black border-rose-300';

                      return (
                        <td key={std.id} className="p-4 sm:py-4.5 border-l border-slate-100 align-top">
                          <div className="space-y-2">
                            
                            {/* Numerical Grade Input Box & High-Contrast Automated Descriptor Badge */}
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={60}
                                max={100}
                                value={inputValue}
                                onChange={(e) => setInputScores({ ...inputScores, [key]: e.target.value })}
                                onBlur={(e) => handleScoreBlurOrEnter(student.id, std.id, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    handleScoreBlurOrEnter(student.id, std.id, (e.target as HTMLInputElement).value);
                                  }
                                }}
                                className="h-9 w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-center text-slate-900 focus:border-[#2E5B88] focus:ring-2 focus:ring-[#2E5B88]/20 outline-none"
                              />

                              {/* Automated Descriptor Code Badge with High Contrast */}
                              <span 
                                title={`${descriptor} (${currentScore}%)`}
                                className={`text-[10px] font-black uppercase px-2 py-1 rounded border shadow-2xs ${badgeColor}`}
                              >
                                {code}
                              </span>
                            </div>

                            {/* Remarks button / editor */}
                            <div>
                              {isEditing ? (
                                <div className="space-y-1 mt-1">
                                  <textarea
                                    value={remarkDrafts[key] ?? grade?.developmentalRemarks ?? ''}
                                    onChange={(e) => setRemarkDrafts({ ...remarkDrafts, [key]: e.target.value })}
                                    placeholder="Puna sa pagkatuto..."
                                    className="w-full text-[11px] p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#2E5B88]"
                                    rows={2}
                                  />
                                  <div className="flex justify-end gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveRemark(student.id, std.id)}
                                      className="bg-[#2E5B88] text-white text-[10px] font-bold px-2.5 py-1 rounded hover:bg-[#244b70]"
                                    >
                                      I-save
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setEditingRemarkKey(key)}
                                  className="text-[10px] text-slate-500 hover:text-[#2E5B88] flex items-center gap-1 max-w-[160px] truncate"
                                >
                                  <FileText className="h-3 w-3 shrink-0" />
                                  <span className="truncate">
                                    {grade?.developmentalRemarks || '+ Magdagdag ng puna'}
                                  </span>
                                </button>
                              )}
                            </div>

                          </div>
                        </td>
                      );
                    })}

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Footer Helper */}
        <div className="p-4 bg-[#FAF6EE] border-t border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Info className="h-4 w-4 text-[#2E5B88] shrink-0" />
            <span>Pindutin ang Enter o mag-click sa labas ng kahon upang awtomatikong mai-save ang numerical grade.</span>
          </div>
          <span className="font-semibold text-slate-700">12 Mag-aaral na nakatala sa E-Class Record</span>
        </div>
      </div>

      {/* DepEd Core Values Evaluation Modal */}
      {selectedStudentForCV && selectedStudentObj && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-600 fill-rose-600" />
                  <h3 className="text-lg font-bold text-slate-900">
                    DepEd Core Values Assessment ({activeQuarter})
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Mag-aaral: <strong>{selectedStudentObj.firstName} {selectedStudentObj.lastName}</strong> • LRN {selectedStudentObj.lrn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentForCV(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scale Legend */}
            <div className="bg-[#FAF6EE] p-3 rounded-xl border border-[#E5E0D8] text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">Marking Legend:</span>
              <span><strong>AO</strong> - Palaging Ginagawa</span>
              <span><strong>SO</strong> - Madalas</span>
              <span><strong>RO</strong> - Bihira</span>
              <span><strong>NO</strong> - Hindi Ginagawa</span>
            </div>

            {/* 4 Core Values Fields */}
            <div className="space-y-4">
              
              {/* Maka-Diyos */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <div>
                  <div className="font-bold text-xs text-slate-900">1. Maka-Diyos</div>
                  <div className="text-[10px] text-slate-500">Pagpapahayag ng pananampalataya, pagdarasal, at pagiging tapat.</div>
                </div>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-bold shrink-0">
                  {(['AO', 'SO', 'RO', 'NO'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCvMakaDiyos(m)}
                      className={`min-h-[32px] px-2.5 py-1 rounded transition ${cvMakaDiyos === m ? 'bg-[#2E5B88] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Makatao */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <div>
                  <div className="font-bold text-xs text-slate-900">2. Makatao</div>
                  <div className="text-[10px] text-slate-500">Paggalang sa kapwa, pagiging sensitibo, at pagiging bukas-palad.</div>
                </div>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-bold shrink-0">
                  {(['AO', 'SO', 'RO', 'NO'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCvMakatao(m)}
                      className={`min-h-[32px] px-2.5 py-1 rounded transition ${cvMakatao === m ? 'bg-[#2E5B88] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Makakalikasan */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <div>
                  <div className="font-bold text-xs text-slate-900">3. Makakalikasan</div>
                  <div className="text-[10px] text-slate-500">Pangangalaga sa kalinisan ng paaralan at pagtatanim (Gulayan).</div>
                </div>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-bold shrink-0">
                  {(['AO', 'SO', 'RO', 'NO'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCvMakakalikasan(m)}
                      className={`min-h-[32px] px-2.5 py-1 rounded transition ${cvMakakalikasan === m ? 'bg-[#2E5B88] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Makabansa */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                <div>
                  <div className="font-bold text-xs text-slate-900">4. Makabansa</div>
                  <div className="text-[10px] text-slate-500">Paggalang sa watawat at pagpapakita ng pagmamalaki sa kulturang Pilipino.</div>
                </div>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-bold shrink-0">
                  {(['AO', 'SO', 'RO', 'NO'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCvMakabansa(m)}
                      className={`min-h-[32px] px-2.5 py-1 rounded transition ${cvMakabansa === m ? 'bg-[#2E5B88] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Narrative Behavioral Observation */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Puna sa Pag-uugali (Behavioral Remarks para sa Form 138 / Card Giving)
                </label>
                <textarea
                  value={cvRemarks}
                  onChange={(e) => setCvRemarks(e.target.value)}
                  rows={2}
                  placeholder="Hal. Laging nangunguna sa pagdarasal at marunong magtapon sa tamang basurahan..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#2E5B88]"
                />
              </div>

            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedStudentForCV(null)}
                className="rounded-xl border border-slate-300 hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition"
              >
                Kanselahin
              </button>
              <button
                type="button"
                onClick={handleSaveCoreValues}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
              >
                <Check className="h-4 w-4" />
                <span>I-save ang Core Values</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
