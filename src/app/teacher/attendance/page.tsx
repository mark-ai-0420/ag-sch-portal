'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  CheckCircle2, 
  Calendar, 
  FileText, 
  Check, 
  Info,
  CloudRain,
  Download,
  Printer,
  AlertCircle,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { AttendanceStatus } from '@/types/database';
import { MetricBar } from '@/components/ui/metric-bar';
import { NoticeBanner } from '@/components/ui/notice-banner';

export default function TeacherAttendancePage() {
  const { 
    currentProfile,
    students, 
    attendanceRecords, 
    markAttendance, 
    markAllPresent, 
    absenceExcuses, 
    reconcileExcuse 
  } = usePortal();

  const [notesDrafts, setNotesDrafts] = useState<Record<string, string>>({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [isWeatherDismissed, setIsWeatherDismissed] = useState(false);

  const roomStudents = students.filter(s => s.classroomId === 'class-room-104');
  const today = '2026-09-18';

  // Compute status tallies for Grade 4 - Narra
  const presentCount = roomStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return !att || att.status === 'present';
  }).length;
  const tardyCount = roomStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return att?.status === 'tardy';
  }).length;
  const absentCount = roomStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return att?.status === 'absent';
  }).length;
  const excusedCount = roomStudents.filter(s => {
    const att = attendanceRecords.find(a => a.studentId === s.id && a.date === today);
    return att?.status === 'excused';
  }).length;

  const maleStudents = roomStudents.filter(s => s.gender === 'M');
  const femaleStudents = roomStudents.filter(s => s.gender === 'F');

  const attendanceRate = roomStudents.length > 0 
    ? Math.round(((presentCount + excusedCount) / roomStudents.length) * 100) 
    : 100;

  const pendingExcuses = absenceExcuses.filter(e => e.status === 'pending');

  const handleStatusClick = (studentId: string, status: AttendanceStatus) => {
    markAttendance(studentId, 'class-room-104', status, notesDrafts[studentId]);
    const label = status === 'present' ? 'Narito (Present)' :
                  status === 'tardy' ? 'Huli (Tardy)' :
                  status === 'absent' ? 'Liban (Absent)' : 'May Paumanhin (Excused)';
    toast.success(`Naitakda ang katayuan bilang ${label}`);
  };

  const handleMarkAll = () => {
    markAllPresent('class-room-104');
    toast.success('Minarkahang Narito (Present) ang lahat ng mag-aaral!');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Controls Bar: DepEd SF2 Context */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              DepEd School Form 2 (SF2) Daily Attendance Muster
            </h1>
            <span className="rounded-full bg-[#EBF3FA] text-[#2E5B88] border border-[#2E5B88]/20 px-2.5 py-0.5 text-xs font-bold">
              Grade 4 - Narra • Room 104
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 flex flex-wrap items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>Biyernes, Setyembre 18, 2026 • Gurong Tagapayo: <strong>{currentProfile.fullName}</strong> • Cut-off: 8:00 AM</span>
          </p>
        </div>

        {/* Action Buttons & Quick Mark All */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleMarkAll}
            className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            <span>Markahang Narito ang Lahat</span>
          </button>
          <Link
            href="/teacher/attendance/export"
            className="flex items-center gap-1.5 rounded-md bg-white hover:bg-[#F8F7F4] text-slate-700 border border-[#D6D3CB] px-3.5 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Printer className="h-4 w-4 text-[#0B2240]" />
            <span>DepEd SF2 Export (Print)</span>
          </Link>
        </div>
      </div>

      {/* Weather / Calamity Suspension Alert Notice: Institutional Announcement */}
      {!isWeatherDismissed && (
        <div className="rounded-md bg-[#F8F7F4] border border-[#E2E1DC] px-4 py-3 flex items-center justify-between gap-3 text-slate-800 shadow-2xs animate-in fade-in duration-150">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-8 w-8 rounded-md bg-white border border-[#E2E1DC] flex items-center justify-center shrink-0">
              <CloudRain className="h-4 w-4 text-[#0B2240]" />
            </div>
            <div className="text-xs leading-relaxed">
              <strong className="font-bold text-[#0B2240]">Indang MDRRMO & DepEd Calamity Protocol:</strong>{' '}
              <span className="text-slate-700">
                Alinsunod sa DO No. 37, s. 2022, sa suspensiyon dahil sa sama ng panahon, awtomatikong lumilipat sa Asynchronous Modular Distance Learning na may Excused buffer.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex text-[10px] font-mono font-bold text-[#0B2240] bg-white border border-[#E2E1DC] px-2 py-0.5 rounded">
              Station 4 • Indang
            </span>
            <button
              type="button"
              onClick={() => setIsWeatherDismissed(true)}
              className="p-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition"
              aria-label="Isara ang pabatid"
              title="Isara ang pabatid"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Summary Metric Bar: Consolidated Horizontal Description List */}
      <MetricBar
        columns={5}
        items={[
          {
            label: 'Total Enrolment',
            value: (
              <>
                {roomStudents.length} <span className="text-xs font-normal text-slate-600">(L: {maleStudents.length}, B: {femaleStudents.length})</span>
              </>
            ),
            description: 'Grade 4 - Narra Learners',
          },
          {
            label: 'Narito (Present)',
            dot: 'present',
            value: presentCount,
            description: 'Nasa silid-aralan',
          },
          {
            label: 'Huli (Tardy)',
            dot: 'tardy',
            value: tardyCount,
            description: 'Lumampas sa 7:30 AM',
          },
          {
            label: 'Liban (Absent)',
            dot: 'absent',
            value: absentCount,
            description: 'Walang pabatid',
          },
          {
            label: 'May Paumanhin / Rate',
            dot: 'excused',
            value: (
              <>
                {excusedCount} <span className="text-xs font-semibold text-slate-600">({attendanceRate}%)</span>
              </>
            ),
            description: 'May liham/medikal',
          },
        ]}
      />

      {/* Pending Parent Absence Excuse Notification Banner */}
      {pendingExcuses.length > 0 && (
        <div className="rounded-md bg-[#F8F7F4] border border-[#E2E1DC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-md bg-white border border-[#E2E1DC] text-[#0B2240] flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-[#0B2240] flex items-center gap-2">
                <span>Nakabinbing Liham Paumanhin mula sa Magulang</span>
                <span className="text-[10px] font-bold uppercase bg-white text-[#0B2240] border border-[#E2E1DC] px-2 py-0.5 rounded">
                  Kailangan ng Aksyon
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {pendingExcuses[0].studentName} (LRN: <span className="tabular-nums">{pendingExcuses[0].lrn}</span>) • Dahilan: <strong className="capitalize">{pendingExcuses[0].reason.replace('_', ' ')}</strong> - "{pendingExcuses[0].notes}"
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => {
                reconcileExcuse(pendingExcuses[0].id, 'approved');
                toast.success(`Pinagtibay ang paumanhin para kay ${pendingExcuses[0].studentName}. Minarkahan bilang Excused.`);
              }}
              className="rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
            >
              Aprubahan (Excused)
            </button>
            <button
              type="button"
              onClick={() => {
                reconcileExcuse(pendingExcuses[0].id, 'rejected', 'Kailangan ng karagdagang medikal na sertipiko mula sa RHU.');
                toast.error(`Hindi pinagtibay ang liham. Nangangailangan ng RHU certificate.`);
              }}
              className="rounded-md bg-white hover:bg-[#F8F7F4] text-slate-700 border border-[#D6D3CB] px-3.5 py-2 text-xs font-medium transition"
            >
              Humiling ng RHU Note
            </button>
          </div>
        </div>
      )}

      {/* Learners SF2 Roll-Call Table: Clean Institutional Roster */}
      <div className="overflow-hidden bg-white border border-[#E2E1DC] rounded-md shadow-2xs">
        <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2240]">
              Opisyal na Talaan ng Pagpasok sa Klase (SF2 Roll-Call Roster)
            </span>
            <span className="text-xs text-slate-600 block sm:inline sm:ml-2">
              • 12 Mag-aaral sa Grade 4 - Narra
            </span>
          </div>
          <span className="text-[11px] text-slate-600">
            Piliin ang katayuan sa segmented toggle upang itala sa real-time
          </span>
        </div>

        <div className="divide-y divide-[#E2E1DC] overflow-x-auto">
          {roomStudents.map((student) => {
            const att = attendanceRecords.find(a => a.studentId === student.id && a.date === today);
            const currentStatus = att?.status || 'present';
            const isEditingNote = editingNoteId === student.id;

            return (
              <div 
                key={student.id}
                className="py-3.5 px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FBFBFA] transition"
              >
                {/* Student Info with Photo & LRN Plaque */}
                <div className="flex items-center gap-3.5 min-w-[260px]">
                  <img
                    src={student.photoUrl}
                    alt={student.firstName}
                    className="h-11 w-11 rounded-md object-cover ring-1 ring-slate-200 shadow-xs shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/students/${student.id}`}
                        className="font-bold text-sm text-slate-900 hover:text-[#0B2240] hover:underline"
                      >
                        {student.lastName}, {student.firstName} {student.middleName ? `${student.middleName.charAt(0)}.` : ''}
                      </Link>
                      <span className="text-[10px] font-bold text-slate-600 px-1.5 py-0.5 bg-slate-100 rounded">
                        {student.gender === 'M' ? 'Lalaki' : 'Babae'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="inline-block rounded bg-[#F8F7F4] border border-[#E2E1DC] px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-700 tabular-nums">
                        LRN {student.lrn}
                      </span>
                      {student.is4PsBeneficiary && (
                        <span className="text-[10px] font-bold text-[#0B2240] bg-[#EBF3FA] border border-[#BFD5EA] px-1.5 py-0.5 rounded">
                          4Ps
                        </span>
                      )}
                      {student.isFeedingProgramBeneficiary && (
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded">
                          SBFP
                        </span>
                      )}
                      {student.nutritionalStatus !== 'Normal' && (
                        <span className="text-[10px] font-bold text-rose-900 bg-rose-50 border border-rose-200/60 px-1.5 py-0.5 rounded">
                          {student.nutritionalStatus}
                        </span>
                      )}
                    </div>

                    {att?.checkInTime && (
                      <div className="text-[10px] text-slate-500 mt-1 font-medium">
                        Pumasok ng: <span className="tabular-nums">{att.checkInTime}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Toggle: Unified Segmented Control Group */}
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-md border border-[#D6D3CB] bg-white divide-x divide-[#D6D3CB] overflow-hidden shadow-2xs" role="group" aria-label={`Attendance para kay ${student.firstName} ${student.lastName}`}>
                    <button
                      type="button"
                      onClick={() => handleStatusClick(student.id, 'present')}
                      className={`min-h-[38px] text-xs px-3 py-1.5 transition flex items-center justify-center gap-1.5 ${
                        currentStatus === 'present'
                          ? 'bg-[#0B2240] text-white font-semibold'
                          : 'text-slate-700 hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                      <span>Narito</span>
                      <span className={`text-[10px] ${currentStatus === 'present' ? 'text-slate-300' : 'text-slate-500'}`}>(Present)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusClick(student.id, 'tardy')}
                      className={`min-h-[38px] text-xs px-3 py-1.5 transition flex items-center justify-center gap-1.5 ${
                        currentStatus === 'tardy'
                          ? 'bg-[#0B2240] text-white font-semibold'
                          : 'text-slate-700 hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                      <span>Huli</span>
                      <span className={`text-[10px] ${currentStatus === 'tardy' ? 'text-slate-300' : 'text-slate-500'}`}>(Tardy)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusClick(student.id, 'absent')}
                      className={`min-h-[38px] text-xs px-3 py-1.5 transition flex items-center justify-center gap-1.5 ${
                        currentStatus === 'absent'
                          ? 'bg-[#0B2240] text-white font-semibold'
                          : 'text-slate-700 hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />
                      <span>Liban</span>
                      <span className={`text-[10px] ${currentStatus === 'absent' ? 'text-slate-300' : 'text-slate-500'}`}>(Absent)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusClick(student.id, 'excused')}
                      className={`min-h-[38px] text-xs px-3 py-1.5 transition flex items-center justify-center gap-1.5 ${
                        currentStatus === 'excused'
                          ? 'bg-[#0B2240] text-white font-semibold'
                          : 'text-slate-700 hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" aria-hidden="true" />
                      <span>May Paumanhin</span>
                      <span className={`text-[10px] ${currentStatus === 'excused' ? 'text-slate-300' : 'text-slate-500'}`}>(Excused)</span>
                    </button>
                  </div>

                  {/* Note input/view button */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setEditingNoteId(isEditingNote ? null : student.id)}
                      className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-md text-xs transition border ${
                        att?.notes
                          ? 'bg-[#F8F7F4] text-[#0B2240] font-bold border-[#0B2240]'
                          : 'bg-white hover:bg-[#F8F7F4] text-slate-600 hover:text-slate-900 border-[#D6D3CB]'
                      }`}
                      title={att?.notes || 'Magtala ng dahilan o paalala'}
                      aria-label="Tala sa Attendance"
                    >
                      <FileText className="h-4 w-4" />
                    </button>
                    
                    {isEditingNote && (
                      <div className="absolute right-0 top-11 z-20 w-64 p-3 bg-white rounded-md shadow-lg border border-[#E2E1DC] animate-in fade-in zoom-in-95 duration-150">
                        <textarea
                          value={notesDrafts[student.id] ?? att?.notes ?? ''}
                          onChange={(e) => setNotesDrafts({ ...notesDrafts, [student.id]: e.target.value })}
                          placeholder="Dahilan ng pagkahuli o pagliban..."
                          className="w-full text-xs p-2 rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#0B2240] h-20"
                        />
                        <div className="mt-2 flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(null)}
                            className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2.5 py-1 rounded-md hover:bg-slate-200"
                          >
                            Kanselahin
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              markAttendance(student.id, 'class-room-104', currentStatus, notesDrafts[student.id]);
                              setEditingNoteId(null);
                              toast.success('Nai-save ang tala sa attendance');
                            }}
                            className="bg-[#0B2240] text-white text-[11px] font-semibold px-2.5 py-1 rounded-md hover:bg-[#1B365D]"
                          >
                            I-save ang Tala
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Confirmation Bar */}
        <div className="p-4 bg-[#F8F7F4] border-t border-[#E2E1DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Info className="h-4 w-4 text-[#0B2240] shrink-0" />
            <span>Ang mga pagbabago ay awtomatikong naitatala sa DepEd LIS Daily Attendance Database.</span>
          </div>
          <button
            type="button"
            onClick={() => toast.success('Matagumpay na naitala ang SF2 Morning Muster para sa Grade 4 - Narra!')}
            className="flex items-center justify-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-5 py-2.5 text-xs font-semibold transition shadow-xs"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Tapusin at Isumite ang SF2 Muster</span>
          </button>
        </div>

      </div>

    </div>
  );
}
