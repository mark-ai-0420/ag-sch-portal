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
            className="flex items-center gap-1.5 rounded-xl bg-[#2E5B88] hover:bg-[#244b70] text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Check className="h-4 w-4 text-amber-300" />
            <span>Markahang Narito ang Lahat</span>
          </button>
          <Link
            href="/teacher/attendance/export"
            className="flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-3.5 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Printer className="h-4 w-4 text-[#2E5B88]" />
            <span>DepEd SF2 Export (Print)</span>
          </Link>
        </div>
      </div>

      {/* Weather / Calamity Suspension Alert Notice: Sleek Dismissible Top Announcement */}
      {!isWeatherDismissed && (
        <div className="rounded-xl bg-amber-50/95 border border-amber-200/90 px-4 py-3 flex items-center justify-between gap-3 text-amber-950 shadow-2xs animate-in fade-in duration-150">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
              <CloudRain className="h-4 w-4 text-amber-800" />
            </div>
            <div className="text-xs leading-relaxed">
              <strong className="font-bold text-amber-950">Indang MDRRMO & DepEd Calamity Protocol:</strong>{' '}
              <span className="text-amber-900/90">
                Alinsunod sa DO No. 37, s. 2022, sa suspensiyon dahil sa sama ng panahon, awtomatikong lumilipat sa Asynchronous Modular Distance Learning na may Excused buffer.
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex text-[10px] font-mono font-bold text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded">
              Station 4 • Indang
            </span>
            <button
              type="button"
              onClick={() => setIsWeatherDismissed(true)}
              className="p-1 rounded-lg text-amber-800 hover:text-amber-950 hover:bg-amber-200/60 transition"
              aria-label="Isara ang pabatid"
              title="Isara ang pabatid"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Monthly Attendance & SF2 Counter Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-white border border-[#E5E0D8] shadow-xs">
          <div className="text-[10px] uppercase font-bold text-slate-500">Total Enrolment</div>
          <div className="text-xl font-bold text-slate-900 mt-0.5">
            {roomStudents.length} <span className="text-xs font-normal text-slate-500">(L: {maleStudents.length}, B: {femaleStudents.length})</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Grade 4 - Narra Learners</div>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-emerald-800">Narito (Present)</div>
          <div className="text-xl font-bold text-emerald-700 mt-0.5">{presentCount}</div>
          <div className="text-[11px] text-emerald-800 mt-0.5">Nasa silid-aralan</div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-amber-800">Huli (Tardy)</div>
          <div className="text-xl font-bold text-amber-700 mt-0.5">{tardyCount}</div>
          <div className="text-[11px] text-amber-800 mt-0.5">Lumampas sa 7:30 AM</div>
        </div>

        <div className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-rose-800">Liban (Absent)</div>
          <div className="text-xl font-bold text-rose-700 mt-0.5">{absentCount}</div>
          <div className="text-[11px] text-rose-800 mt-0.5">Walang pabatid</div>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-blue-800">May Paumanhin / Rate</div>
          <div className="text-xl font-bold text-blue-700 mt-0.5">
            {excusedCount} <span className="text-xs font-bold text-slate-700">({attendanceRate}%)</span>
          </div>
          <div className="text-[11px] text-blue-800 mt-0.5">May liham/medikal</div>
        </div>
      </div>

      {/* Pending Parent Absence Excuse Notification Banner */}
      {pendingExcuses.length > 0 && (
        <div className="rounded-2xl bg-amber-50/90 border border-amber-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
                <span>Nakabinbing Liham Paumanhin mula sa Magulang</span>
                <span className="text-[10px] font-bold uppercase bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full">
                  Kailangan ng Aksyon
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {pendingExcuses[0].studentName} (LRN: {pendingExcuses[0].lrn}) • Dahilan: <strong className="capitalize">{pendingExcuses[0].reason.replace('_', ' ')}</strong> — "{pendingExcuses[0].notes}"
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
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
            >
              Aprubahan (Excused)
            </button>
            <button
              type="button"
              onClick={() => {
                reconcileExcuse(pendingExcuses[0].id, 'rejected', 'Kailangan ng karagdagang medikal na sertipiko mula sa RHU.');
                toast.error(`Hindi pinagtibay ang liham. Nangangailangan ng RHU certificate.`);
              }}
              className="rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 text-xs font-medium transition"
            >
              Humiling ng RHU Note
            </button>
          </div>
        </div>
      )}

      {/* Learners SF2 Roll-Call Table: Widened Row Spacing (py-4) for Rapid Scanning */}
      <div className="cubby-card overflow-hidden bg-white border-[#E5E0D8]">
        <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Opisyal na Talaan ng Pagpasok sa Klase (SF2 Roll-Call Roster)
            </span>
            <span className="text-xs text-slate-500 block sm:inline sm:ml-2">
              • 12 Mag-aaral sa Grade 4 - Narra
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            I-click ang status pill upang itala ang katayuan sa real-time
          </span>
        </div>

        <div className="divide-y divide-slate-100 overflow-x-auto">
          {roomStudents.map((student) => {
            const att = attendanceRecords.find(a => a.studentId === student.id && a.date === today);
            const currentStatus = att?.status || 'present';
            const isEditingNote = editingNoteId === student.id;

            return (
              <div 
                key={student.id}
                className="py-4 px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF6EE]/40 transition"
              >
                {/* Student Info with Photo & LRN Plaque */}
                <div className="flex items-center gap-3.5 min-w-[260px]">
                  <img
                    src={student.photoUrl}
                    alt={student.firstName}
                    className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200 shadow-xs shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/students/${student.id}`}
                        className="font-bold text-sm text-slate-900 hover:text-[#2E5B88] hover:underline"
                      >
                        {student.lastName}, {student.firstName} {student.middleName ? `${student.middleName.charAt(0)}.` : ''}
                      </Link>
                      <span className="text-[10px] font-bold text-slate-600 px-1.5 py-0.5 bg-slate-100 rounded">
                        {student.gender === 'M' ? 'Lalaki' : 'Babae'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="inline-block rounded bg-[#F2EDE4] border border-[#D5CEBF] px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-700">
                        LRN {student.lrn}
                      </span>
                      {student.is4PsBeneficiary && (
                        <span className="text-[10px] font-bold text-blue-900 bg-blue-50 border border-blue-200/60 px-1.5 py-0.2 rounded">
                          4Ps
                        </span>
                      )}
                      {student.isFeedingProgramBeneficiary && (
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-50 border border-amber-200/60 px-1.5 py-0.2 rounded">
                          SBFP
                        </span>
                      )}
                      {student.nutritionalStatus !== 'Normal' && (
                        <span className="text-[10px] font-bold text-rose-900 bg-rose-50 border border-rose-200/60 px-1.5 py-0.2 rounded">
                          {student.nutritionalStatus}
                        </span>
                      )}
                    </div>

                    {att?.checkInTime && (
                      <div className="text-[10px] text-slate-500 mt-1 font-medium">
                        Pumasok ng: {att.checkInTime}
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Toggle Pills: Generous Touch Targets (>= 44px) */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStatusClick(student.id, 'present')}
                    className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs ${
                      currentStatus === 'present'
                        ? 'bg-emerald-700 text-white ring-2 ring-emerald-400 font-black'
                        : 'bg-white hover:bg-emerald-50 text-emerald-800 hover:text-emerald-950 border border-slate-200 hover:border-emerald-200'
                    }`}
                  >
                    <span>Narito</span>
                    <span className="text-[10px] font-normal opacity-90">(Present)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusClick(student.id, 'tardy')}
                    className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs ${
                      currentStatus === 'tardy'
                        ? 'bg-amber-600 text-white ring-2 ring-amber-400 font-black'
                        : 'bg-white hover:bg-amber-50 text-amber-800 hover:text-amber-950 border border-slate-200 hover:border-amber-200'
                    }`}
                  >
                    <span>Huli</span>
                    <span className="text-[10px] font-normal opacity-90">(Tardy)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusClick(student.id, 'absent')}
                    className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs ${
                      currentStatus === 'absent'
                        ? 'bg-rose-600 text-white ring-2 ring-rose-400 font-black'
                        : 'bg-white hover:bg-rose-50 text-rose-800 hover:text-rose-950 border border-slate-200 hover:border-rose-200'
                    }`}
                  >
                    <span>Liban</span>
                    <span className="text-[10px] font-normal opacity-90">(Absent)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusClick(student.id, 'excused')}
                    className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs ${
                      currentStatus === 'excused'
                        ? 'bg-blue-600 text-white ring-2 ring-blue-400 font-black'
                        : 'bg-white hover:bg-blue-50 text-blue-800 hover:text-blue-950 border border-slate-200 hover:border-blue-200'
                    }`}
                  >
                    <span>May Paumanhin</span>
                    <span className="text-[10px] font-normal opacity-90">(Excused)</span>
                  </button>

                  {/* Note input/view with >= 44px touch target */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setEditingNoteId(isEditingNote ? null : student.id)}
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-xs transition border ${
                        att?.notes
                          ? 'bg-amber-100 text-amber-950 font-bold border-amber-300'
                          : 'bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border-slate-200'
                      }`}
                      title={att?.notes || 'Magtala ng dahilan o paalala'}
                      aria-label="Tala sa Attendance"
                    >
                      <FileText className="h-4 w-4" />
                    </button>
                    
                    {isEditingNote && (
                      <div className="absolute right-0 top-12 z-20 w-64 p-3 bg-white rounded-xl shadow-lg border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
                        <textarea
                          value={notesDrafts[student.id] ?? att?.notes ?? ''}
                          onChange={(e) => setNotesDrafts({ ...notesDrafts, [student.id]: e.target.value })}
                          placeholder="Dahilan ng pagkahuli o pagliban..."
                          className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#2E5B88] h-20"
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
                            className="bg-[#2E5B88] text-white text-[11px] font-semibold px-2.5 py-1 rounded-md hover:bg-[#244b70]"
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
        <div className="p-4 bg-[#FAF6EE] border-t border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Info className="h-4 w-4 text-[#2E5B88] shrink-0" />
            <span>Ang mga pagbabago ay awtomatikong naitatala sa DepEd LIS Daily Attendance Database.</span>
          </div>
          <button
            type="button"
            onClick={() => toast.success('Matagumpay na naitala ang SF2 Morning Muster para sa Grade 4 - Narra!')}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 text-xs font-semibold transition shadow-sm"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            <span>Tapusin at Isumite ang SF2 Muster</span>
          </button>
        </div>

      </div>

    </div>
  );
}
