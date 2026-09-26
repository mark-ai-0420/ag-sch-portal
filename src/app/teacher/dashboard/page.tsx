'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { getDepEdDescriptor } from '@/lib/store/portal-store';
import { 
  ClipboardCheck, 
  BookOpenCheck, 
  Send, 
  Pin, 
  Clock, 
  ShieldAlert,
  ChevronRight,
  Calendar,
  FileCheck2,
  AlertTriangle,
  Users,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherDashboardPage() {
  const { 
    currentProfile, 
    students, 
    attendanceRecords, 
    studentGrades, 
    conversations, 
    messages, 
    sendMessage,
    permissionSlips
  } = usePortal();

  const [chatInput, setChatInput] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('class-room-104');
  const [selectedFilter, setSelectedFilter] = useState<'all' | '4ps' | 'sbfp' | 'health' | 'tardy_absent'>('all');

  const today = '2026-09-18';

  // Sections list for the Section Switcher Pills
  const sections = [
    { id: 'class-room-104', name: 'Narra', gradeLevel: 'Baitang 4', room: 'Silid 104', isAdvisory: true },
    { id: 'class-room-202', name: 'Molave', gradeLevel: 'Baitang 4', room: 'Silid 202', isAdvisory: false },
    { id: 'class-room-3', name: 'Sampaguita', gradeLevel: 'Baitang 3', room: 'Silid 205', isAdvisory: false },
  ];

  // Students in selected section
  const sectionStudents = students.filter(s => s.classroomId === selectedSectionId);
  // Fallback to Grade 4 - Narra if section has no students in mock store
  const displayStudents = sectionStudents.length > 0 ? sectionStudents : students.filter(s => s.classroomId === 'class-room-104');
  const activeSection = sections.find(sec => sec.id === selectedSectionId) || sections[0];

  // Active educational tour slip
  const tourSlip = permissionSlips.find(s => s.id === 'slip-cavite-tour') || permissionSlips[0];

  // Selected conversation (Gng. Sarah Ramos-Santos & Gng. Maria Elena Santos)
  const activeConv = conversations[0] || {
    id: 'conv-santos-sarah',
    studentName: 'Juan Ramos-Santos',
    parentName: 'Gng. Sarah Ramos-Santos'
  };
  const threadMessages = messages.filter(m => m.conversationId === activeConv.id);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendMessage(activeConv.id, chatInput.trim());
    setChatInput('');
    toast.success('Mensahe matagumpay na naipadala kay ' + activeConv.parentName);
  };

  // Muster tallies for the active section roll-call
  const presentCount = displayStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return !att || att.status === 'present';
  }).length;
  const tardyCount = displayStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return att?.status === 'tardy';
  }).length;
  const absentCount = displayStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return att?.status === 'absent';
  }).length;
  const excusedCount = displayStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return att?.status === 'excused';
  }).length;

  // Filter logic
  const filteredStudents = displayStudents.filter(s => {
    if (selectedFilter === '4ps') return s.is4PsBeneficiary;
    if (selectedFilter === 'sbfp') return s.isFeedingProgramBeneficiary;
    if (selectedFilter === 'health') return (!!s.allergies && s.allergies !== 'None') || s.nutritionalStatus !== 'Normal';
    if (selectedFilter === 'tardy_absent') {
      const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
      return att?.status === 'tardy' || att?.status === 'absent' || att?.status === 'excused';
    }
    return true;
  });

  return (
    <div className="space-y-8 pb-10">
      
      {/* Top Masthead: Daine Elementary School Institutional Context */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E5DEC9]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Classroom Pocket Chart & Cubby Organizer
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FA] text-[#1E3A5F] border border-[#BFD5EA] px-3 py-0.5 text-xs font-bold">
              <span className="h-2 w-2 rounded-full bg-[#2E5B88]" />
              <span>Daine ES • ID 107985 • {activeSection.gradeLevel} - {activeSection.name}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 mt-1">
            Homeroom advisory desk para kay <strong>{currentProfile.fullName}</strong>. {displayStudents.length} Mag-aaral na nakatala • DepEd SF2 roll-call muster active.
          </p>
        </div>

        {/* Action Link Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/teacher/attendance"
            className="flex items-center gap-1.5 rounded-xl bg-[#2E5B88] hover:bg-[#244b70] text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
          >
            <ClipboardCheck className="h-4 w-4 text-amber-300" />
            <span>SF2 Roll-Call Desk</span>
          </Link>
          <Link
            href="/teacher/gradebook"
            className="flex items-center gap-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>E-Class Record</span>
          </Link>
          <Link
            href="/teacher/permission-slips"
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
          >
            <FileCheck2 className="h-4 w-4" />
            <span>DO 66 Excursion Slips</span>
          </Link>
        </div>
      </div>

      {/* Authentic Homeroom Roll-Call Chalkboard Bar */}
      <div className="rounded-2xl bg-[#1B2D26] border-2 border-[#8D5B4C] p-4 sm:p-5 text-white shadow-md space-y-4">
        {/* Top: Section Switcher Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-emerald-900/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200/90 mr-1 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Seksyon (Room):</span>
            </span>
            {sections.map((sec) => {
              const isSelected = selectedSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#2D483A] text-white border border-emerald-400/60 shadow-xs'
                      : 'text-emerald-200/80 hover:text-white hover:bg-[#23382D] border border-emerald-900/40'
                  }`}
                >
                  <span>{sec.name}</span>
                  <span className="text-[10px] font-mono text-emerald-300/80">({sec.room})</span>
                  {sec.isAdvisory && (
                    <span className="text-[9px] uppercase font-sans tracking-wide bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1 rounded">
                      Advisory
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-300/90 font-mono">
            <Clock className="h-3.5 w-3.5 text-amber-300" />
            <span>T.P. 2026–2027 • Biyernes, Set. 18</span>
          </div>
        </div>

        {/* Bottom: Tactile Attendance Tally Strip */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Enrolled Tally */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#253A31] border border-emerald-800/60">
            <Users className="h-4 w-4 text-emerald-300" />
            <span className="text-xs font-bold text-white">{displayStudents.length} Enrolled</span>
          </div>

          {/* Emerald: Narito */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-700/60 text-emerald-100">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-xs" />
            <span className="text-xs font-bold">{presentCount} Narito</span>
          </div>

          {/* Amber: Huli */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/90 border border-amber-700/60 text-amber-100">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-xs" />
            <span className="text-xs font-bold">{tardyCount} Huli</span>
          </div>

          {/* Rose: Liban */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/90 border border-rose-700/60 text-rose-100">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400 shadow-xs" />
            <span className="text-xs font-bold">{absentCount} Liban</span>
          </div>

          {/* Blue: Excused */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/90 border border-blue-700/60 text-blue-100">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-400 shadow-xs" />
            <span className="text-xs font-bold">{excusedCount} Excused</span>
          </div>
        </div>
      </div>

      {/* The 12-Slot Tactile Pocket Chart Organizer */}
      <div className="felt-board rounded-3xl p-4 sm:p-6 lg:p-7 space-y-6">
        
        {/* Felt Board Header Bar with Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#2E5B88] text-white flex items-center justify-center font-bold text-lg shadow-xs shrink-0">
              🗂️
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Pocket Chart Cubbies</span>
                <span className="text-xs font-mono font-bold bg-[#FAF6EE] text-slate-700 border border-[#E7DFC6] px-2 py-0.5 rounded-md">
                  {filteredStudents.length} / {displayStudents.length} Mag-aaral
                </span>
              </h2>
              <p className="text-xs text-slate-600">
                12-Slot Tactile Homeroom Cubby System • {activeSection.gradeLevel} - {activeSection.name}
              </p>
            </div>
          </div>

          {/* Tactile Filter Tabs Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-slate-600 mr-1 shrink-0">I-filter:</span>
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedFilter === 'all' 
                  ? 'bg-[#2E5B88] text-white shadow-xs' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-[#E7DFC6]'
              }`}
            >
              Lahat ({displayStudents.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('4ps')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedFilter === '4ps' 
                  ? 'bg-blue-800 text-white shadow-xs' 
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-950 border border-blue-200'
              }`}
            >
              4Ps ({displayStudents.filter(s => s.is4PsBeneficiary).length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('sbfp')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedFilter === 'sbfp' 
                  ? 'bg-amber-800 text-white shadow-xs' 
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200'
              }`}
            >
              SBFP ({displayStudents.filter(s => s.isFeedingProgramBeneficiary).length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('health')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedFilter === 'health' 
                  ? 'bg-rose-800 text-white shadow-xs' 
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-950 border border-rose-200'
              }`}
            >
              Kalusugan
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('tardy_absent')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedFilter === 'tardy_absent' 
                  ? 'bg-purple-800 text-white shadow-xs' 
                  : 'bg-purple-50 hover:bg-purple-100 text-purple-950 border border-purple-200'
              }`}
            >
              Huli / Liban
            </button>
          </div>
        </div>

        {/* 4-Column Responsive Grid: The 12-Slot Tactile Pocket Chart Organizer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredStudents.map((student) => {
            const att = attendanceRecords.find(a => a.studentId === student.id && a.date === today);
            const isTardy = att?.status === 'tardy';
            const isAbsent = att?.status === 'absent';
            const isExcused = att?.status === 'excused';

            // Wooden attendance peg/token configuration
            let pegStyle = 'bg-emerald-800 text-emerald-100 border border-emerald-950';
            let pegLabel = 'Narito';
            if (isTardy) {
              pegStyle = 'bg-amber-700 text-amber-100 border border-amber-950';
              pegLabel = 'Huli';
            } else if (isAbsent) {
              pegStyle = 'bg-rose-800 text-rose-100 border border-rose-950';
              pegLabel = 'Liban';
            } else if (isExcused) {
              pegStyle = 'bg-blue-800 text-blue-100 border border-blue-950';
              pegLabel = 'Excused';
            }

            // Single crisp quarterly grade stamp
            const q1Grades = studentGrades.filter(g => g.studentId === student.id && g.quarter === 'Q1');
            const validScores = q1Grades.map(g => g.score).filter(s => typeof s === 'number');
            const avgScore = validScores.length > 0 
              ? Math.round(validScores.reduce((sum, g) => sum + g, 0) / validScores.length) 
              : 88;
            const { code: descriptorCode } = getDepEdDescriptor(avgScore);

            // Welfare standing: consolidated pill (4Ps • SBFP)
            const welfareTags: string[] = [];
            if (student.is4PsBeneficiary) welfareTags.push('4Ps');
            if (student.isFeedingProgramBeneficiary) welfareTags.push('SBFP');
            const welfarePill = welfareTags.join(' • ');

            // Health alert indicator
            const hasAllergy = !!student.allergies && student.allergies !== 'None';

            return (
              <Link
                key={student.id}
                href={`/admin/students/${student.id}`}
                className="cubby-card relative group flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-white border border-[#E7DFC6] hover:-translate-y-1.5 hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5B88]"
                aria-label={`Cubby record ni ${student.firstName} ${student.lastName}, LRN ${student.lrn}`}
              >
                <div className="space-y-3.5">
                  {/* Recessed pocket slot lip with warm oak wood trim accent */}
                  <div className="border-t-2 border-[#D4A373] pt-2">
                    {/* Top Row: Slotted Student Portrait + Physical Wooden Attendance Peg */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="relative shrink-0 p-1 rounded-2xl bg-[#F5EFE6] border border-[#E3D8C6] shadow-inner">
                        <img
                          src={student.photoUrl}
                          alt={`${student.firstName} ${student.lastName}`}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                      </div>

                      {/* Physical Wooden Attendance Peg / Token */}
                      <div className="shrink-0 text-right space-y-1">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-tight shadow-xs ${pegStyle}`}>
                          <span className="h-2 w-2 rounded-full bg-white/90 shadow-xs" />
                          <span>{pegLabel}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {att?.checkInTime ? att.checkInTime : '07:15 AM'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Embossed Brass Nameplate Plaque (Brass Label Holder) */}
                  <div className="brass-plaque rounded-xl px-3 py-2 border">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="font-bold text-sm text-[#3D2E0B] truncate tracking-tight">
                        {student.firstName} {student.lastName}
                      </h3>
                      <span className="text-[10px] font-bold text-[#5C450E] uppercase tracking-wider shrink-0">
                        {student.gender === 'M' ? 'Lalaki' : 'Babae'}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px] font-mono font-bold text-[#5C450E]">
                      <span>LRN {student.lrn}</span>
                      <span className="text-[10px] uppercase font-sans tracking-wide text-[#6B5216]">
                        {activeSection.name}
                      </span>
                    </div>
                  </div>

                  {/* Metadata Chips: Single Crisp Quarterly Grade Stamp & Welfare Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {/* Single Crisp Quarterly Grade Stamp */}
                    <span 
                      title={`Unang Markahan (Q1) Average: ${avgScore}% (${descriptorCode})`}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border border-amber-900/30 bg-[#FAF6EE] text-amber-950 shadow-xs"
                    >
                      <span className="text-[10px] uppercase tracking-wider text-amber-900">Marka:</span>
                      <span>Q1: {avgScore} • {descriptorCode}</span>
                    </span>

                    {/* Subtle Welfare Chip (4Ps • SBFP) */}
                    {welfarePill && (
                      <span 
                        title={`Beneficiary: ${welfarePill}`}
                        className="inline-flex items-center text-[10px] font-bold bg-[#EBF3FA] text-[#1E3A5F] border border-[#BFD5EA] px-2 py-0.5 rounded-md"
                      >
                        {welfarePill}
                      </span>
                    )}

                    {/* Health Alert Chip */}
                    {hasAllergy && (
                      <span 
                        title={`Allergy: ${student.allergies}`}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-950 border border-amber-300 px-2 py-0.5 rounded-md truncate max-w-[130px]"
                      >
                        <ShieldAlert className="h-3 w-3 text-amber-800 shrink-0" />
                        <span className="truncate">{student.allergies}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Accessible Link Footer */}
                <div className="pt-2.5 mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-600 border-t border-[#EAE3D5] group-hover:text-[#2E5B88] transition-colors">
                  <span>Tingnan ang Profile at Rekord</span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#2E5B88] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#E7DFC6] p-6 space-y-2">
            <p className="text-sm font-semibold text-slate-700">Walang mag-aaral na tumutugma sa filter para sa seksyong ito.</p>
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className="text-xs font-bold text-[#2E5B88] hover:underline"
            >
              Ibalik sa lahat ng cubbies
            </button>
          </div>
        )}
      </div>

      {/* Classroom Bulletin, MDRRMO Calamity Protocol & Parent-Teacher Quiet Hours Chat */}
      <section className="rounded-2xl bg-[#1F3029] border-4 border-[#8D5B4C] p-5 sm:p-6 shadow-md text-white space-y-5">
        {/* Notice Board Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-900/60">
          <div className="flex items-center gap-2.5">
            <Pin className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Pabatid sa Silid-Aralan, MDRRMO Calamity Protocol at Ugnayang Guro-Magulang
              </h2>
              <p className="text-xs text-emerald-200/90">
                DepEd Order No. 66 (Excursions) & No. 37 (Calamity) • Daine Elementary School, Indang, Cavite
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 text-[11px] font-mono bg-[#284236] text-emerald-200 border border-emerald-700/50 px-2.5 py-1 rounded-lg">
            <Clock className="h-3.5 w-3.5 text-amber-300" />
            <span>Quiet Hours: 5:00 PM – 7:30 AM</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* 1. DepEd School Calendar & DO 66 Excursions */}
          <div className="bg-[#263D33] rounded-xl p-4 border border-emerald-800/60 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-800/60 pb-2">
                <div className="font-bold text-xs text-white flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-amber-400" />
                  <span>DepEd School Calendar & Excursions</span>
                </div>
                <span className="text-[10px] font-bold uppercase text-emerald-100 bg-emerald-800/70 border border-emerald-600/40 px-1.5 py-0.5 rounded">
                  DO 66 s.2017
                </span>
              </div>

              <div className="rounded-xl bg-[#1B2D26] p-3 border border-emerald-800/50 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
                  <span>Oktubre 23, 2026</span>
                  <span className="text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded text-[10px]">Pumirma: {tourSlip?.totalSigned || 10}/{tourSlip?.totalStudents || 12}</span>
                </div>
                <div className="font-bold text-sm text-white">Cavite Educational Heritage Tour</div>
                <div className="text-xs text-emerald-200/90 leading-relaxed">
                  Kawit (Aguinaldo Shrine) at National Museum. Halaga: ₱850 bawat kalahok.
                </div>
              </div>

              <div className="rounded-xl bg-[#1B2D26] p-3 border border-emerald-800/50 space-y-1.5">
                <div className="text-[11px] font-bold text-blue-300">Nobyembre 2026</div>
                <div className="font-bold text-sm text-white">Card Giving Day (DepEd Form 138)</div>
                <div className="text-xs text-emerald-200/90 leading-relaxed">
                  Pormal na pamamahagi ng SF9 report cards at homeroom PTA consultation.
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-emerald-800/60">
              <Link
                href="/teacher/permission-slips"
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200 transition"
              >
                <span>Pamahalaan ang mga Pahintulot (DO 66 Slips)</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* 2. Indang MDRRMO Weather Notice & Calamity Protocol */}
          <div className="bg-[#263D33] rounded-xl p-4 border border-emerald-800/60 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-800/60 pb-2">
                <div className="font-bold text-xs text-white flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span>Indang MDRRMO Weather Advisory</span>
                </div>
                <span className="text-[10px] font-bold uppercase text-rose-100 bg-rose-900/80 border border-rose-700/50 px-1.5 py-0.5 rounded">
                  DO 37 s.2022
                </span>
              </div>

              <div className="rounded-xl bg-rose-950/40 p-3.5 border border-rose-800/50 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-rose-300">
                  <span className="h-2 w-2 rounded-full bg-rose-400 shadow-xs" />
                  <span>Protokol sa Walang Pasok (Calamity Suspension)</span>
                </div>
                <p className="text-xs text-rose-100/90 leading-relaxed">
                  Sa ilalim ng DepEd Order No. 37, kapag itinaas ang TCWS Signal No. 1 o Heavy Rainfall Warning sa Indang, Cavite, awtomatikong inililipat ang klase sa <strong>Asynchronous Modular Distance Learning</strong>.
                </p>
              </div>

              <div className="rounded-xl bg-[#1B2D26] p-3 border border-emerald-800/50 text-xs space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Emergency Hotlines</div>
                <div className="text-white font-mono">MDRRMO Indang: (046) 415-0555 • 911</div>
                <div className="text-emerald-200/80">Barangay Daine I Evacuation Center Desk</div>
              </div>
            </div>

            <div className="text-[11px] font-mono text-emerald-300/80 pt-2 border-t border-emerald-800/60">
              Indang District Station 4 • Cavite Province
            </div>
          </div>

          {/* 3. Parent-Teacher Quiet Hours Chat */}
          <div className="bg-[#263D33] rounded-xl p-4 border border-emerald-800/60 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-emerald-800/60 pb-2">
                <div className="font-bold text-xs text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-emerald-300" />
                  <span>Mensahe sa Magulang</span>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-xs" title="Aktibong Ugnayan" />
              </div>

              <div className="text-xs text-emerald-200/90">
                Kasalukuyang Thread: <strong>{activeConv.parentName}</strong> ({activeConv.studentName})
              </div>

              {/* Message History */}
              <div className="mt-2 space-y-2 max-h-36 overflow-y-auto pr-1">
                {threadMessages.slice(-3).map((msg) => (
                  <div
                    key={msg.id}
                    className={`text-xs p-2.5 rounded-xl leading-relaxed ${
                      msg.senderRole === 'teacher'
                        ? 'bg-[#1E3A5F] text-white ml-4 border border-blue-400/30'
                        : 'bg-[#1B2D26] text-emerald-100 mr-4 border border-emerald-700/50'
                    }`}
                  >
                    <div className="text-[10px] font-semibold text-emerald-200/70 mb-0.5">
                      {msg.senderRole === 'teacher' ? 'Guro' : activeConv.parentName}
                    </div>
                    {msg.content}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-emerald-800/60">
              <div className="flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-950/70 px-2.5 py-1.5 rounded-lg border border-amber-800/60">
                <Clock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>Quiet Hours: 5:00 PM – 7:30 AM (Sasagutin bukas ng 7:30 AM)</span>
              </div>

              <form onSubmit={handleSendChatMessage} className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Sumulat ng mensahe sa magulang..."
                  className="flex-1 rounded-xl bg-[#1B2D26] border border-emerald-700/60 px-3 py-2 text-xs text-white placeholder-emerald-400/60 outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition shrink-0 shadow-xs"
                  aria-label="Ipadala ang mensahe"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
