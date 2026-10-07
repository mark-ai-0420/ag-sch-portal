'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  Printer, 
  ArrowLeft, 
  CheckCircle2, 
  FileSpreadsheet, 
  Calendar,
  Building2,
  ShieldCheck,
  Info
} from 'lucide-react';
import { schoolConfig } from '@/config/school';

export default function SF2AttendanceExportPage() {
  const { students, attendanceRecords, classrooms, currentProfile } = usePortal();

  // Target Grade 4 - Narra
  const targetClassroomId = 'class-room-104';
  const targetClassroom = classrooms.find(c => c.id === targetClassroomId) || {
    name: 'Grade 4 - Narra',
    gradeLevel: '4',
    sectionName: 'Narra',
    schoolYear: '2026-2027',
    leadTeacherName: 'Gng. Maria Elena Santos'
  };

  const roomStudents = useMemo(() => {
    return students
      .filter(s => s.classroomId === targetClassroomId)
      .sort((a, b) => a.lastName.localeCompare(b.lastName));
  }, [students, targetClassroomId]);

  const maleStudents = useMemo(() => roomStudents.filter(s => s.gender === 'M'), [roomStudents]);
  const femaleStudents = useMemo(() => roomStudents.filter(s => s.gender === 'F'), [roomStudents]);

  // School days for September 2026 (Mondays through Fridays)
  const schoolDays = useMemo(() => [
    { day: 1, dow: 'T', isPastOrToday: true },
    { day: 2, dow: 'W', isPastOrToday: true },
    { day: 3, dow: 'TH', isPastOrToday: true },
    { day: 4, dow: 'F', isPastOrToday: true },
    { day: 7, dow: 'M', isPastOrToday: true },
    { day: 8, dow: 'T', isPastOrToday: true },
    { day: 9, dow: 'W', isPastOrToday: true },
    { day: 10, dow: 'TH', isPastOrToday: true },
    { day: 11, dow: 'F', isPastOrToday: true },
    { day: 14, dow: 'M', isPastOrToday: true },
    { day: 15, dow: 'T', isPastOrToday: true },
    { day: 16, dow: 'W', isPastOrToday: true },
    { day: 17, dow: 'TH', isPastOrToday: true },
    { day: 18, dow: 'F', isPastOrToday: true }, // Current muster date
    { day: 21, dow: 'M', isPastOrToday: false },
    { day: 22, dow: 'T', isPastOrToday: false },
    { day: 23, dow: 'W', isPastOrToday: false },
    { day: 24, dow: 'TH', isPastOrToday: false },
    { day: 25, dow: 'F', isPastOrToday: false },
    { day: 28, dow: 'M', isPastOrToday: false },
    { day: 29, dow: 'T', isPastOrToday: false },
    { day: 30, dow: 'W', isPastOrToday: false },
  ], []);

  // Compute daily status per student for all school days
  const getStudentDailyStatus = (studentId: string, day: number) => {
    // For Sept 18 (today), read directly from live portal attendanceRecords
    if (day === 18) {
      const rec = attendanceRecords.find(a => a.studentId === studentId && a.date === '2026-09-18');
      if (!rec) return { symbol: '✓', status: 'present', isPresent: true };
      if (rec.status === 'present') return { symbol: '✓', status: 'present', isPresent: true };
      if (rec.status === 'tardy') return { symbol: 'T', status: 'tardy', isPresent: true };
      if (rec.status === 'excused') return { symbol: 'E', status: 'excused', isPresent: true };
      return { symbol: 'X', status: 'absent', isPresent: false };
    }

    // Historical simulation for past school days up to Sept 17
    if (day <= 17) {
      // Deterministic realistic attendance patterns
      if (studentId === 'stud-johnpaul-reyes' && day === 17) {
        return { symbol: 'E', status: 'excused', isPresent: true }; // RHU consult slip
      }
      if (studentId === 'stud-jasmine-dizon' && day === 8) {
        return { symbol: 'T', status: 'tardy', isPresent: true };
      }
      if (studentId === 'stud-daniel-aquino' && day === 11) {
        return { symbol: 'X', status: 'absent', isPresent: false };
      }
      return { symbol: '✓', status: 'present', isPresent: true };
    }

    // Days 21-30 are upcoming school days
    return { symbol: '-', status: 'upcoming', isPresent: false };
  };

  // Computations for attendance summaries
  // Elapsed school days up to today (Sept 1 to Sept 18 = 14 school days)
  const elapsedSchoolDays = 14;
  const totalSchoolDays = schoolDays.length; // 22

  const calculateStudentStats = (studentId: string) => {
    let presentCount = 0;
    let absentCount = 0;
    let tardyCount = 0;

    for (const d of schoolDays) {
      if (d.isPastOrToday) {
        const stat = getStudentDailyStatus(studentId, d.day);
        if (stat.status === 'absent') absentCount++;
        else if (stat.status === 'tardy') {
          tardyCount++;
          presentCount++;
        } else if (stat.status === 'present' || stat.status === 'excused') {
          presentCount++;
        }
      }
    }

    return { presentCount, absentCount, tardyCount };
  };

  // Daily attendance sums per gender and total
  const dailyAttendanceSums = useMemo(() => {
    return schoolDays.map(d => {
      if (!d.isPastOrToday) return { day: d.day, male: 0, female: 0, total: 0 };
      
      const malePresent = maleStudents.filter(s => getStudentDailyStatus(s.id, d.day).isPresent).length;
      const femalePresent = femaleStudents.filter(s => getStudentDailyStatus(s.id, d.day).isPresent).length;
      return {
        day: d.day,
        male: malePresent,
        female: femalePresent,
        total: malePresent + femalePresent
      };
    });
  }, [schoolDays, maleStudents, femaleStudents, attendanceRecords]);

  // Aggregate stats across elapsed days
  const totalMaleDailyAttendance = dailyAttendanceSums.reduce((acc, cur) => acc + cur.male, 0);
  const totalFemaleDailyAttendance = dailyAttendanceSums.reduce((acc, cur) => acc + cur.female, 0);
  const totalCombinedDailyAttendance = totalMaleDailyAttendance + totalFemaleDailyAttendance;

  const maleEnrolment = maleStudents.length;
  const femaleEnrolment = femaleStudents.length;
  const totalEnrolment = roomStudents.length;

  // Average Daily Attendance (ADA) = Total Daily Attendance / Number of School Days
  const maleADA = maleEnrolment > 0 ? (totalMaleDailyAttendance / elapsedSchoolDays) : 0;
  const femaleADA = femaleEnrolment > 0 ? (totalFemaleDailyAttendance / elapsedSchoolDays) : 0;
  const totalADA = totalEnrolment > 0 ? (totalCombinedDailyAttendance / elapsedSchoolDays) : 0;

  // Percentage of Attendance = (ADA / Enrolment) * 100
  const malePercentage = maleEnrolment > 0 ? ((maleADA / maleEnrolment) * 100) : 0;
  const femalePercentage = femaleEnrolment > 0 ? ((femaleADA / femaleEnrolment) * 100) : 0;
  const totalPercentage = totalEnrolment > 0 ? ((totalADA / totalEnrolment) * 100) : 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-2 px-2 sm:px-4">
      
      {/* Screen Controls Header (Hidden during Print) */}
      <div className="no-print bg-white rounded-2xl border border-[#E2E1DC] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              href="/teacher/attendance"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B365D] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Bumalik sa Daily Muster</span>
            </Link>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-bold text-slate-700">DepEd Statutory Report</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>School Form 2 (SF2) Daily Attendance Printable Export</span>
          </h1>
          <p className="text-xs text-slate-600">
            Alinsunod sa DepEd Order No. 4, s. 2014 & DO 37, s. 2022 &middot; {schoolConfig.schoolName} (School ID: {schoolConfig.schoolId})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0B2240] hover:bg-[#1B365D] text-white px-5 py-2.5 text-xs font-semibold transition shadow-xs cursor-pointer min-h-[44px]"
          >
            <Printer className="h-4 w-4 text-[#C29B38]" />
            <span>I-print ang SF2 (A4 / PDF)</span>
          </button>
        </div>
      </div>

      {/* Screen Print Guidance Alert (Hidden during Print) */}
      <div className="no-print rounded-xl bg-[#F8F7F4] border border-[#E2E1DC] p-3 text-xs text-slate-700 flex items-start gap-2.5 shadow-2xs">
        <Info className="h-4 w-4 text-[#1B365D] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Gabay sa Pag-print:</strong> Ang layout na ito ay kinalibrate para sa <strong>A4 Landscape</strong>. Pindutin ang <em>I-print ang SF2</em> sa itaas at piliin ang <strong>Save as PDF</strong> o inyong opisyal na DepEd printer. Awtomatikong itinatago ang navigation bar at buttons.
        </div>
      </div>

      {/* Printable SF2 Sheet Document Container */}
      <div className="bg-white text-black p-4 sm:p-6 rounded-xl border border-slate-300 shadow-sm print:shadow-none print:border-none print:p-0 print:m-0 print:w-full">
        
        {/* DepEd Official Header */}
        <div className="text-center border-b-2 border-black pb-3 space-y-1">
          <div className="flex items-center justify-between px-2 sm:px-6">
            {/* DepEd Seal Symbol */}
            <div className="h-14 w-14 rounded-full border border-black flex items-center justify-center text-[9px] font-bold text-center leading-tight">
              DEPED<br/>SEAL
            </div>
            
            <div className="text-center space-y-0.5 flex-1 mx-2">
              <p className="text-[11px] font-medium tracking-wide uppercase">Republic of the Philippines &middot; Department of Education</p>
              <p className="text-[10px] font-medium uppercase">{schoolConfig.region} &middot; {schoolConfig.division} &middot; {schoolConfig.district}</p>
              <h2 className="text-base sm:text-lg font-extrabold uppercase tracking-tight text-black">
                School Form 2 (SF2) Daily Attendance Report of Learners
              </h2>
              <p className="text-[9px] italic text-slate-700 print:text-black">
                (Pursuant to DepEd Order No. 4, s. 2014 & DO 37, s. 2022 / Basic Education Information System)
              </p>
            </div>

            {/* School Logo Symbol */}
            <div className="h-14 w-14 rounded-full border border-black flex items-center justify-center text-[8px] font-bold text-center leading-tight">
              {schoolConfig.shortName.substring(0, 5).toUpperCase()}<br/>{schoolConfig.schoolId}
            </div>
          </div>

          {/* Institutional Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[10px] text-left border-t border-black mt-2 font-mono">
            <div>
              <span className="font-sans font-bold">School Name: </span>
              <span className="font-bold">{schoolConfig.schoolName.toUpperCase()}</span>
            </div>
            <div>
              <span className="font-sans font-bold">School ID: </span>
              <span className="font-bold">{schoolConfig.schoolId}</span>
            </div>
            <div>
              <span className="font-sans font-bold">District: </span>
              <span>{schoolConfig.district.replace(/^District of /i, '').toUpperCase()}</span>
            </div>
            <div>
              <span className="font-sans font-bold">Division: </span>
              <span>{schoolConfig.division.replace(/^Division of /i, '').toUpperCase()}</span>
            </div>
            <div>
              <span className="font-sans font-bold">Grade Level: </span>
              <span className="font-bold">Grade 4</span>
            </div>
            <div>
              <span className="font-sans font-bold">Section: </span>
              <span className="font-bold">Narra</span>
            </div>
            <div>
              <span className="font-sans font-bold">School Year: </span>
              <span>2026-2027</span>
            </div>
            <div>
              <span className="font-sans font-bold">Month of: </span>
              <span className="font-bold uppercase">September (Setyembre) 2026</span>
            </div>
          </div>
        </div>

        {/* Attendance Roster Table */}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse border border-black text-[9px]">
            <thead>
              <tr className="bg-slate-100 print:bg-slate-100">
                <th rowSpan={2} className="border border-black px-1.5 py-1 text-center w-8">No.</th>
                <th rowSpan={2} className="border border-black px-2 py-1 text-left min-w-[170px]">
                  LEARNER'S NAME<br/>
                  <span className="text-[8px] font-normal italic">(Last Name, First Name, Middle Name)</span>
                </th>
                <th rowSpan={2} className="border border-black px-1.5 py-1 text-center min-w-[90px]">
                  12-Digit LRN
                </th>
                <th colSpan={schoolDays.length} className="border border-black px-1 py-0.5 text-center font-bold">
                  DATES FOR THE MONTH OF SEPTEMBER 2026 (1 - 30)
                </th>
                <th colSpan={3} className="border border-black px-1 py-0.5 text-center font-bold">
                  TOTAL FOR MONTH
                </th>
                <th rowSpan={2} className="border border-black px-2 py-1 text-left min-w-[110px]">
                  REMARKS / HEALTH / 4Ps
                </th>
              </tr>
              <tr className="bg-slate-50 print:bg-slate-50">
                {schoolDays.map((d) => (
                  <th key={d.day} className="border border-black px-0.5 py-0.5 text-center w-5">
                    <span className="block font-bold">{d.day}</span>
                    <span className="block text-[7px] text-slate-600 print:text-black">{d.dow}</span>
                  </th>
                ))}
                <th className="border border-black px-1 py-0.5 text-center w-8 font-bold" title="Absent">ABS</th>
                <th className="border border-black px-1 py-0.5 text-center w-8 font-bold" title="Tardy">TAR</th>
                <th className="border border-black px-1 py-0.5 text-center w-8 font-bold" title="Present">PRS</th>
              </tr>
            </thead>
            <tbody>
              
              {/* Male Learners Header */}
              <tr className="bg-slate-200/80 print:bg-slate-200 font-bold">
                <td colSpan={schoolDays.length + 6} className="border border-black px-2 py-1 uppercase text-[9px] tracking-wider">
                  MALE / LALAKI ({maleStudents.length} Learners)
                </td>
              </tr>

              {/* Male Learners Rows */}
              {maleStudents.map((student, idx) => {
                const stats = calculateStudentStats(student.id);
                return (
                  <tr key={student.id} className="hover:bg-slate-50 print:hover:bg-white">
                    <td className="border border-black text-center py-1">{idx + 1}</td>
                    <td className="border border-black px-2 py-1 font-semibold whitespace-nowrap">
                      {student.lastName.toUpperCase()}, {student.firstName} {student.middleName ? `${student.middleName.charAt(0)}.` : ''}
                    </td>
                    <td className="border border-black px-1 py-1 text-center font-mono text-[8.5px]">
                      {student.lrn}
                    </td>
                    
                    {/* Day Marks */}
                    {schoolDays.map((d) => {
                      const stat = getStudentDailyStatus(student.id, d.day);
                      return (
                        <td 
                          key={d.day} 
                          className={`border border-black text-center p-0 font-bold text-[8.5px] ${
                            stat.status === 'absent' ? 'text-rose-700 print:text-black bg-rose-50/50 print:bg-white' :
                            stat.status === 'tardy' ? 'text-amber-700 print:text-black bg-amber-50/50 print:bg-white' :
                            stat.status === 'excused' ? 'text-blue-700 print:text-black bg-blue-50/50 print:bg-white' :
                            ''
                          }`}
                        >
                          {stat.symbol}
                        </td>
                      );
                    })}

                    <td className="border border-black text-center font-bold">{stats.absentCount}</td>
                    <td className="border border-black text-center font-medium">{stats.tardyCount}</td>
                    <td className="border border-black text-center font-bold text-[#0B2240] print:text-black">{stats.presentCount}</td>
                    
                    {/* Remarks */}
                    <td className="border border-black px-1.5 py-0.5 text-[8px] leading-tight">
                      {student.is4PsBeneficiary && <span className="mr-1 font-bold">[4Ps]</span>}
                      {student.isFeedingProgramBeneficiary && <span className="mr-1 font-bold">[SBFP]</span>}
                      {student.nutritionalStatus !== 'Normal' && <span className="mr-1 font-semibold text-rose-800 print:text-black">[{student.nutritionalStatus}]</span>}
                      {student.allergies && student.allergies !== 'None' && <span className="mr-1">Allergy: {student.allergies}</span>}
                      {student.id === 'stud-johnpaul-reyes' && <span>RHU consult slip</span>}
                      {!student.is4PsBeneficiary && !student.isFeedingProgramBeneficiary && student.nutritionalStatus === 'Normal' && <span>Regular</span>}
                    </td>
                  </tr>
                );
              })}

              {/* Subtotal Male */}
              <tr className="bg-slate-100 font-bold">
                <td colSpan={3} className="border border-black px-2 py-0.5 text-right">
                  MALE TOTAL ATTENDANCE PER DAY:
                </td>
                {dailyAttendanceSums.map(d => (
                  <td key={d.day} className="border border-black text-center py-0.5 text-[8.5px]">
                    {schoolDays.find(sd => sd.day === d.day)?.isPastOrToday ? d.male : '-'}
                  </td>
                ))}
                <td colSpan={4} className="border border-black px-1 text-center text-[8px]">
                  Total: {totalMaleDailyAttendance}
                </td>
              </tr>

              {/* Female Learners Header */}
              <tr className="bg-slate-200/80 print:bg-slate-200 font-bold">
                <td colSpan={schoolDays.length + 6} className="border border-black px-2 py-1 uppercase text-[9px] tracking-wider">
                  FEMALE / BABAE ({femaleStudents.length} Learners)
                </td>
              </tr>

              {/* Female Learners Rows */}
              {femaleStudents.map((student, idx) => {
                const stats = calculateStudentStats(student.id);
                return (
                  <tr key={student.id} className="hover:bg-slate-50 print:hover:bg-white">
                    <td className="border border-black text-center py-1">{idx + 1}</td>
                    <td className="border border-black px-2 py-1 font-semibold whitespace-nowrap">
                      {student.lastName.toUpperCase()}, {student.firstName} {student.middleName ? `${student.middleName.charAt(0)}.` : ''}
                    </td>
                    <td className="border border-black px-1 py-1 text-center font-mono text-[8.5px]">
                      {student.lrn}
                    </td>
                    
                    {/* Day Marks */}
                    {schoolDays.map((d) => {
                      const stat = getStudentDailyStatus(student.id, d.day);
                      return (
                        <td 
                          key={d.day} 
                          className={`border border-black text-center p-0 font-bold text-[8.5px] ${
                            stat.status === 'absent' ? 'text-rose-700 print:text-black bg-rose-50/50 print:bg-white' :
                            stat.status === 'tardy' ? 'text-amber-700 print:text-black bg-amber-50/50 print:bg-white' :
                            stat.status === 'excused' ? 'text-blue-700 print:text-black bg-blue-50/50 print:bg-white' :
                            ''
                          }`}
                        >
                          {stat.symbol}
                        </td>
                      );
                    })}

                    <td className="border border-black text-center font-bold">{stats.absentCount}</td>
                    <td className="border border-black text-center font-medium">{stats.tardyCount}</td>
                    <td className="border border-black text-center font-bold text-[#0B2240] print:text-black">{stats.presentCount}</td>
                    
                    {/* Remarks */}
                    <td className="border border-black px-1.5 py-0.5 text-[8px] leading-tight">
                      {student.is4PsBeneficiary && <span className="mr-1 font-bold">[4Ps]</span>}
                      {student.isFeedingProgramBeneficiary && <span className="mr-1 font-bold">[SBFP]</span>}
                      {student.nutritionalStatus !== 'Normal' && <span className="mr-1 font-semibold text-rose-800 print:text-black">[{student.nutritionalStatus}]</span>}
                      {student.allergies && student.allergies !== 'None' && <span className="mr-1">Allergy: {student.allergies}</span>}
                      {student.id === 'stud-jasmine-dizon' && <span>Trapiko / Indang Road</span>}
                      {!student.is4PsBeneficiary && !student.isFeedingProgramBeneficiary && student.nutritionalStatus === 'Normal' && <span>Regular</span>}
                    </td>
                  </tr>
                );
              })}

              {/* Subtotal Female */}
              <tr className="bg-slate-100 font-bold">
                <td colSpan={3} className="border border-black px-2 py-0.5 text-right">
                  FEMALE TOTAL ATTENDANCE PER DAY:
                </td>
                {dailyAttendanceSums.map(d => (
                  <td key={d.day} className="border border-black text-center py-0.5 text-[8.5px]">
                    {schoolDays.find(sd => sd.day === d.day)?.isPastOrToday ? d.female : '-'}
                  </td>
                ))}
                <td colSpan={4} className="border border-black px-1 text-center text-[8px]">
                  Total: {totalFemaleDailyAttendance}
                </td>
              </tr>

              {/* Combined Grand Total Row */}
              <tr className="bg-slate-200 font-extrabold">
                <td colSpan={3} className="border border-black px-2 py-1 text-right text-[9.5px]">
                  COMBINED DAILY ATTENDANCE TOTAL (Lalaki + Babae):
                </td>
                {dailyAttendanceSums.map(d => (
                  <td key={d.day} className="border border-black text-center py-1 text-[9px]">
                    {schoolDays.find(sd => sd.day === d.day)?.isPastOrToday ? d.total : '-'}
                  </td>
                ))}
                <td colSpan={4} className="border border-black px-1 text-center text-[9px]">
                  Grand Total: {totalCombinedDailyAttendance}
                </td>
              </tr>

            </tbody>
          </table>
        </div>

        {/* Legend / Codes Note */}
        <div className="flex flex-wrap items-center gap-4 text-[8px] text-slate-700 print:text-black mt-2 font-medium">
          <span><strong>Legend:</strong></span>
          <span>( ✓ / blank ) Narito (Present)</span>
          <span>( X ) Liban (Absent)</span>
          <span>( T ) Huli sa Klase (Tardy)</span>
          <span>( E ) May Paumanhin / Liham Medikal (Excused)</span>
          <span>( - ) Hindi Pa Naitatala (Upcoming Date)</span>
        </div>

        {/* Automated Summary Table & Signatures Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-3 border-t border-black">
          
          {/* Official SF2 Summary Table */}
          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-wider mb-1">
              Automated Attendance Summary Report (Buwan ng Setyembre 2026)
            </h3>
            <table className="w-full border-collapse border border-black text-[9px]">
              <thead>
                <tr className="bg-slate-100 print:bg-slate-100">
                  <th className="border border-black px-2 py-1 text-left">STATISTICAL INDICATOR</th>
                  <th className="border border-black px-2 py-1 text-center w-14">MALE</th>
                  <th className="border border-black px-2 py-1 text-center w-14">FEMALE</th>
                  <th className="border border-black px-2 py-1 text-center w-16 font-bold">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black px-2 py-1">1. Registered Enrolment as of 1st Friday</td>
                  <td className="border border-black text-center font-mono">{maleEnrolment}</td>
                  <td className="border border-black text-center font-mono">{femaleEnrolment}</td>
                  <td className="border border-black text-center font-bold font-mono">{totalEnrolment}</td>
                </tr>
                <tr>
                  <td className="border border-black px-2 py-1">2. Total Daily Attendance (Accumulated)</td>
                  <td className="border border-black text-center font-mono">{totalMaleDailyAttendance}</td>
                  <td className="border border-black text-center font-mono">{totalFemaleDailyAttendance}</td>
                  <td className="border border-black text-center font-bold font-mono">{totalCombinedDailyAttendance}</td>
                </tr>
                <tr>
                  <td className="border border-black px-2 py-1">3. Number of School Days in Month (Elapsed)</td>
                  <td className="border border-black text-center font-mono">{elapsedSchoolDays}</td>
                  <td className="border border-black text-center font-mono">{elapsedSchoolDays}</td>
                  <td className="border border-black text-center font-bold font-mono">{elapsedSchoolDays}</td>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <td className="border border-black px-2 py-1">
                    4. Average Daily Attendance (ADA) = <span className="font-normal italic">Total / School Days</span>
                  </td>
                  <td className="border border-black text-center font-mono">{maleADA.toFixed(2)}</td>
                  <td className="border border-black text-center font-mono">{femaleADA.toFixed(2)}</td>
                  <td className="border border-black text-center font-bold font-mono text-[#0B2240] print:text-black">{totalADA.toFixed(2)}</td>
                </tr>
                <tr className="bg-slate-100 font-extrabold">
                  <td className="border border-black px-2 py-1">
                    5. Percentage of Attendance for the Month = <span className="font-normal italic">(ADA / Enrolment) × 100</span>
                  </td>
                  <td className="border border-black text-center font-mono">{malePercentage.toFixed(2)}%</td>
                  <td className="border border-black text-center font-mono">{femalePercentage.toFixed(2)}%</td>
                  <td className="border border-black text-center font-bold font-mono text-[#0B2240] print:text-black">{totalPercentage.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="border border-black px-2 py-0.5 text-[8.5px]">6. Learners with 5 Consecutive Days Absent (SARDO)</td>
                  <td className="border border-black text-center font-mono text-[8.5px]">0</td>
                  <td className="border border-black text-center font-mono text-[8.5px]">0</td>
                  <td className="border border-black text-center font-mono text-[8.5px]">0</td>
                </tr>
                <tr>
                  <td className="border border-black px-2 py-0.5 text-[8.5px]">7. Dropped Out / Transferred Out / Transferred In</td>
                  <td className="border border-black text-center font-mono text-[8.5px]">0</td>
                  <td className="border border-black text-center font-mono text-[8.5px]">0</td>
                  <td className="border border-black text-center font-mono text-[8.5px]">0</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Official Certifications & Signature Blocks */}
          <div className="flex flex-col justify-between space-y-4">
            
            {/* Adviser Certification */}
            <div className="border border-black p-3 bg-white text-[9px] space-y-2">
              <p className="leading-relaxed">
                <strong>CERTIFICATION:</strong> I hereby certify that this is a true and correct report on the attendance of learners for Grade 4 - Narra for the month of September 2026, prepared pursuant to DepEd Order No. 4, s. 2014, and verified in the Daily Homeroom Roll-Call Muster.
              </p>
              <div className="pt-4 text-center">
                <p className="font-extrabold text-sm uppercase tracking-wide">
                  GNG. MARIA ELENA SANTOS
                </p>
                <p className="text-[9px] text-slate-700 print:text-black">
                  Teacher III / Gurong Tagapayo, Grade 4 - Narra
                </p>
                <p className="text-[8px] text-slate-500 print:text-black mt-0.5">
                  Petsa ng Pagpapatunay: Setyembre 18, 2026
                </p>
              </div>
            </div>

            {/* Principal Attestation */}
            <div className="border border-black p-3 bg-white text-[9px] space-y-2">
              <p className="leading-relaxed">
                <strong>ATTESTATION & APPROVAL:</strong> Reviewed, checked, and attested true and correct for institutional filing and inclusion in the DepEd Basic Education Information System (BEIS) / Learner Information System (LIS) monthly muster.
              </p>
              <div className="pt-4 text-center">
                <p className="font-extrabold text-sm uppercase tracking-wide">
                  {schoolConfig.principal.name.toUpperCase()}
                </p>
                <p className="text-[9px] text-slate-700 print:text-black">
                  {schoolConfig.principal.title} &middot; School ID: {schoolConfig.schoolId}
                </p>
                <p className="text-[8px] text-slate-500 print:text-black mt-0.5">
                  {schoolConfig.schoolName} &middot; DepEd {schoolConfig.division}
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* Footer Note */}
        <div className="pt-3 mt-3 border-t border-black flex flex-col sm:flex-row items-center justify-between text-[8px] text-slate-500 print:text-black">
          <span>DepEd School Form 2 (SF2) &middot; {schoolConfig.schoolName} &middot; {schoolConfig.district}</span>
          <span>Inilimbag mula sa {schoolConfig.platformName} Community Portal &middot; Petsa: Setyembre 18, 2026</span>
        </div>

      </div>

    </div>
  );
}
