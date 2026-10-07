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
import { schoolConfig } from '@/config/school';
import { MetricBar } from '@/components/ui/metric-bar';
import { SegmentedControl } from '@/components/ui/segmented-control';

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

  const filters: { key: typeof selectedFilter; label: string }[] = [
    { key: 'all', label: `Lahat (${displayStudents.length})` },
    { key: '4ps', label: `4Ps (${displayStudents.filter(s => s.is4PsBeneficiary).length})` },
    { key: 'sbfp', label: `SBFP (${displayStudents.filter(s => s.isFeedingProgramBeneficiary).length})` },
    { key: 'health', label: 'Kalusugan' },
    { key: 'tardy_absent', label: 'Huli / Liban' },
  ];

  return (
    <div className="space-y-10 pb-10">

      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 pb-6 border-b border-[#E2E1DC]">
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#0B2240]">
            {activeSection.gradeLevel} - {activeSection.name}
          </h1>
          <p className="text-sm text-slate-700">
            Homeroom ni {currentProfile.fullName} &middot; {displayStudents.length} mag-aaral &middot; Biyernes, Set. 18, T.P. 2026-2027
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/teacher/attendance"
            className="inline-flex items-center gap-2 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-sm font-semibold transition"
          >
            <ClipboardCheck className="h-4 w-4" />
            SF2 Roll-Call
          </Link>
          <Link href="/teacher/gradebook" className="text-sm font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240]">
            E-Class Record
          </Link>
          <Link href="/teacher/permission-slips" className="text-sm font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240]">
            DO 66 Slips
          </Link>
        </div>
      </header>

      <section aria-label="Pagpili ng seksyon at tally ng attendance" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist">
          {sections.map((sec) => {
            const isSelected = selectedSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedSectionId(sec.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition border ${
                  isSelected
                    ? 'bg-[#0B2240] text-white border-[#0B2240]'
                    : 'bg-white text-slate-700 border-[#D6D3CB] hover:bg-[#F8F7F4]'
                }`}
              >
                {sec.name}
                <span className={`ml-1.5 text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>Silid {sec.room.replace(/^\D+/, '')}</span>
              </button>
            );
          })}
        </div>
        <MetricBar
          columns={5}
          items={[
            { label: 'Nakatala', value: displayStudents.length },
            { label: 'Narito', value: presentCount },
            { label: 'Huli', value: tardyCount },
            { label: 'Liban', value: absentCount },
            { label: 'Excused', value: excusedCount },
          ]}
        />
      </section>

      <section aria-label="Talaan ng mga mag-aaral" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-[#0B2240]">
            Talaan ng Klase
            <span className="ml-2 text-sm font-normal text-slate-600 tabular-nums">
              {filteredStudents.length} sa {displayStudents.length}
            </span>
          </h2>
          <SegmentedControl
            ariaLabel="I-filter ang talaan"
            value={selectedFilter}
            onChange={(val) => setSelectedFilter(val as any)}
            options={filters.map((f) => ({ value: f.key, label: f.label }))}
          />
        </div>

        <div className="overflow-x-auto rounded-md border border-[#E2E1DC] bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8F7F4] text-left text-xs text-slate-700 border-b border-[#E2E1DC]">
                <th scope="col" className="px-4 py-3 font-semibold">Mag-aaral</th>
                <th scope="col" className="px-4 py-3 font-semibold">LRN</th>
                <th scope="col" className="px-4 py-3 font-semibold">Attendance</th>
                <th scope="col" className="px-4 py-3 font-semibold text-right">Q1</th>
                <th scope="col" className="px-4 py-3 font-semibold">Programa at Kalusugan</th>
                <th scope="col" className="relative px-4 py-3"><span className="sr-only">Buksan</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEEEA]">
              {filteredStudents.map((student) => {
                const att = attendanceRecords.find(a => a.studentId === student.id && a.date === today);
                const isTardy = att?.status === 'tardy';
                const isAbsent = att?.status === 'absent';
                const isExcused = att?.status === 'excused';
                const statusLabel = isTardy ? 'Huli' : isAbsent ? 'Liban' : isExcused ? 'Excused' : 'Narito';
                const statusClass = isAbsent ? 'text-[#8A1C2B] font-semibold' : isTardy ? 'text-[#0B2240] font-semibold' : 'text-slate-700';

                const q1Grades = studentGrades.filter(g => g.studentId === student.id && g.quarter === 'Q1');
                const validScores = q1Grades.map(g => g.score).filter(sc => typeof sc === 'number');
                const avgScore = validScores.length > 0
                  ? Math.round(validScores.reduce((sum, g) => sum + g, 0) / validScores.length)
                  : 88;
                const { code: descriptorCode } = getDepEdDescriptor(avgScore);

                const flags: string[] = [];
                if (student.is4PsBeneficiary) flags.push('4Ps');
                if (student.isFeedingProgramBeneficiary) flags.push('SBFP');
                if (!!student.allergies && student.allergies !== 'None') flags.push(student.allergies);

                return (
                  <tr key={student.id} className="hover:bg-[#FBFBFA] transition-colors">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/admin/students/${student.id}`}
                        className="flex items-center gap-3 font-semibold text-slate-900 hover:text-[#1B365D] focus-visible:outline-none focus-visible:underline"
                        aria-label={`Rekord ni ${student.firstName} ${student.lastName}, LRN ${student.lrn}`}
                      >
                        <span aria-hidden className="h-8 w-8 shrink-0 rounded-full bg-[#EBF3FA] text-[#1B365D] text-xs font-semibold flex items-center justify-center">
                          {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                        </span>
                        <span>{student.firstName} {student.lastName}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-700">{student.lrn}</td>
                    <td className="px-4 py-3.5">
                      <span className={statusClass}>{statusLabel}</span>
                      <span className="ml-2 text-xs text-slate-500 tabular-nums">{att?.checkInTime ? att.checkInTime : '07:15 AM'}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      <span className="font-semibold text-slate-900" title={`Unang Markahan average ${avgScore} (${descriptorCode})`}>{avgScore}</span>
                      <span className="ml-1 text-xs text-slate-600">{descriptorCode}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{flags.length > 0 ? flags.join(', ') : <span className="text-slate-400">&#8203;</span>}</td>
                    <td className="px-4 py-3.5 text-right">
                      <ChevronRight className="h-4 w-4 text-slate-400 inline" aria-hidden />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-10 space-y-2">
            <p className="text-sm text-slate-700">Walang mag-aaral na tumutugma sa filter para sa seksyong ito.</p>
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className="text-sm font-semibold text-[#1B365D] underline underline-offset-4"
            >
              Ipakita ang lahat
            </button>
          </div>
        )}
      </section>

      {/* Classroom Bulletin, MDRRMO Calamity Protocol & Parent-Teacher Quiet Hours Chat */}
      <section className="space-y-6 pt-4 border-t border-[#E2E1DC]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-[#0B2240]">
              Pabatid, Calamity Protocol, at Mensahe
            </h2>
            <p className="text-sm text-slate-600">
              DepEd Order No. 66 (Excursions) &middot; No. 37 (Calamity) &middot; {schoolConfig.schoolName}
            </p>
          </div>
          <p className="text-xs text-slate-600 tabular-nums">
            Quiet Hours: 5:00 PM - 7:30 AM
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 1. DepEd School Calendar & DO 66 Excursions */}
          <div className="border border-[#E2E1DC] rounded-md bg-white p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E1DC] pb-2">
                <h3 className="font-semibold text-sm text-[#0B2240]">
                  DepEd School Calendar & Excursions
                </h3>
                <span className="text-xs text-slate-600 font-medium">DO 66 s.2017</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Oktubre 23, 2026</span>
                  <span className="tabular-nums">Pumirma: {tourSlip?.totalSigned || 10}/{tourSlip?.totalStudents || 12}</span>
                </div>
                <div className="font-semibold text-sm text-slate-900">Cavite Educational Heritage Tour</div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Kawit (Aguinaldo Shrine) at National Museum. Halaga: &#8369;850 bawat kalahok.
                </p>
              </div>

              <div className="space-y-1 pt-3 border-t border-[#E2E1DC]">
                <span className="text-xs font-semibold text-slate-900">Nobyembre 2026</span>
                <div className="font-semibold text-sm text-slate-900">Card Giving Day (DepEd Form 138)</div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Pormal na pamamahagi ng SF9 report cards at homeroom PTA consultation.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E2E1DC]">
              <Link
                href="/teacher/permission-slips"
                className="text-xs font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240]"
              >
                Pamahalaan ang mga Pahintulot (DO 66 Slips) &rarr;
              </Link>
            </div>
          </div>

          {/* 2. Indang MDRRMO Weather Notice & Calamity Protocol */}
          <div className="border border-[#E2E1DC] rounded-md bg-white p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E1DC] pb-2">
                <h3 className="font-semibold text-sm text-[#0B2240]">
                  {schoolConfig.municipality} MDRRMO Weather Advisory
                </h3>
                <span className="text-xs text-slate-600 font-medium">DO 37 s.2022</span>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-900">
                  Protokol sa Walang Pasok (Calamity Suspension)
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Sa ilalim ng DepEd Order No. 37, kapag itinaas ang TCWS Signal No. 1 o Heavy Rainfall Warning sa {schoolConfig.municipality}, {schoolConfig.province}, awtomatikong inililipat ang klase sa <strong>Asynchronous Modular Distance Learning</strong>.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E2E1DC] text-xs space-y-1 text-slate-700">
                <p className="font-semibold text-slate-900">Emergency Hotlines</p>
                <p className="tabular-nums">MDRRMO {schoolConfig.municipality}: (046) 415-0555 &middot; 911</p>
                <p>{schoolConfig.barangay} Evacuation Center Desk</p>
              </div>
            </div>

            <div className="text-xs text-slate-500 pt-2 border-t border-[#E2E1DC]">
              {schoolConfig.district} &middot; {schoolConfig.division}
            </div>
          </div>

          {/* 3. Parent-Teacher Quiet Hours Chat */}
          <div className="border border-[#E2E1DC] rounded-md bg-white p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2E1DC] pb-2">
                <h3 className="font-semibold text-sm text-[#0B2240]">
                  Mensahe sa Magulang
                </h3>
                <span className="text-xs text-slate-600">Aktibo</span>
              </div>

              <p className="text-xs text-slate-700">
                Kasalukuyang Thread: <strong>{activeConv.parentName}</strong> ({activeConv.studentName})
              </p>

              {/* Message History */}
              <div className="mt-2 space-y-2 max-h-36 overflow-y-auto pr-1">
                {threadMessages.slice(-3).map((msg) => (
                  <div
                    key={msg.id}
                    className={`text-xs p-2.5 rounded-md leading-relaxed border ${
                      msg.senderRole === 'teacher'
                        ? 'bg-[#F8F7F4] text-slate-900 border-[#D6D3CB] ml-4'
                        : 'bg-white text-slate-900 border-[#E2E1DC] mr-4'
                    }`}
                  >
                    <div className="text-[11px] font-semibold mb-0.5 text-[#0B2240]">
                      {msg.senderRole === 'teacher' ? 'Guro' : activeConv.parentName}
                    </div>
                    {msg.content}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E2E1DC]">
              <p className="text-xs text-slate-600">
                Quiet Hours: 5:00 PM - 7:30 AM (Sasagutin bukas ng 7:30 AM)
              </p>

              <form onSubmit={handleSendChatMessage} className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Sumulat ng mensahe sa magulang..."
                  className="flex-1 rounded-md bg-white border border-[#E2E1DC] px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0B2240]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white text-xs font-semibold transition shrink-0"
                  aria-label="Ipadala ang mensahe"
                >
                  Ipadala
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
