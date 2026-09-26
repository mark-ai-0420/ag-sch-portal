'use server';

import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { 
  AttendanceRecord, 
  AttendanceStatus, 
  AbsenceExcuse, 
  ExcuseReason,
  UserRole 
} from '@/types/database';
import { 
  INITIAL_ATTENDANCE, 
  INITIAL_EXCUSES, 
  INITIAL_STUDENTS,
  INITIAL_PROFILES 
} from '@/lib/store/portal-store';

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Ensure in-memory fallback state persists across hot-reloads and requests on server
declare global {
  var __daine_server_attendance: AttendanceRecord[] | undefined;
  var __daine_server_excuses: AbsenceExcuse[] | undefined;
}

function getServerAttendance(): AttendanceRecord[] {
  if (!globalThis.__daine_server_attendance) {
    globalThis.__daine_server_attendance = [...INITIAL_ATTENDANCE];
  }
  return globalThis.__daine_server_attendance;
}

function getServerExcuses(): AbsenceExcuse[] {
  if (!globalThis.__daine_server_excuses) {
    globalThis.__daine_server_excuses = [...INITIAL_EXCUSES];
  }
  return globalThis.__daine_server_excuses;
}

const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('daine-school.supabase.co') &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('dummy')
);

// Helper to authenticate session and enforce allowed roles
async function requireRole(allowedRoles: UserRole[]): Promise<{
  authorized: boolean;
  role?: UserRole;
  profile?: any;
  error?: string;
}> {
  const session = await getServerSession();
  let role = session.role;
  let profile = session.profile;

  // Development fallback to default teacher profile if unauthenticated session
  if (!role && process.env.NODE_ENV !== 'production') {
    role = 'teacher';
    profile = INITIAL_PROFILES[0];
  }

  if (!role) {
    return {
      authorized: false,
      error: 'Hindi nakikilala ang sesyon. Mangyaring mag-log in upang magpatuloy.',
    };
  }

  if (!allowedRoles.includes(role)) {
    return {
      authorized: false,
      role,
      profile,
      error: `Walang pahintulot: Ang gawaing ito ay nakalaan lamang para sa ${allowedRoles.join(' o ')}.`,
    };
  }

  return { authorized: true, role, profile };
}

/**
 * Persists a single student's attendance to Supabase (if configured) or in-memory fallback.
 * Role check: Only 'teacher' or 'admin' may record attendance.
 */
export async function recordAttendanceAction(
  studentId: string,
  classroomId: string,
  status: AttendanceStatus,
  notes?: string
): Promise<ActionResult<AttendanceRecord>> {
  const auth = await requireRole(['teacher', 'admin']);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  if (!studentId?.trim()) {
    return { success: false, error: 'Kailangan ang wastong Student ID.' };
  }
  if (!classroomId?.trim()) {
    return { success: false, error: 'Kailangan ang wastong Classroom ID.' };
  }

  const validStatuses: AttendanceStatus[] = ['present', 'tardy', 'absent', 'excused'];
  if (!validStatuses.includes(status)) {
    return { success: false, error: 'Di-wastong katayuan sa attendance.' };
  }

  const date = '2026-09-18';
  const recorderName = auth.profile?.fullName || 'Guro';

  const memoryRecords = getServerAttendance();
  const existingIdx = memoryRecords.findIndex(
    (a) => a.studentId === studentId && a.date === date
  );

  let updatedRecord: AttendanceRecord;

  if (existingIdx >= 0) {
    updatedRecord = {
      ...memoryRecords[existingIdx],
      classroomId,
      status,
      notes: notes !== undefined ? notes : memoryRecords[existingIdx].notes,
      recordedBy: recorderName,
    };
    memoryRecords[existingIdx] = updatedRecord;
  } else {
    updatedRecord = {
      id: `att-${Date.now()}-${studentId}`,
      studentId,
      classroomId,
      date,
      status,
      recordedBy: recorderName,
      notes: notes || undefined,
      checkInTime: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    memoryRecords.push(updatedRecord);
  }

  // Attempt Supabase persistence if configured
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      await supabase.from('attendance_records').upsert({
        id: updatedRecord.id,
        student_id: updatedRecord.studentId,
        classroom_id: updatedRecord.classroomId,
        date: updatedRecord.date,
        status: updatedRecord.status,
        recorded_by: updatedRecord.recordedBy,
        notes: updatedRecord.notes || null,
        check_in_time: updatedRecord.checkInTime || null,
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[recordAttendanceAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: updatedRecord,
  };
}

/**
 * Marks all students in a section as Present for a specified date (default: 2026-09-18).
 * Keeps already excused absences intact.
 * Role check: Only 'teacher' or 'admin' may execute markAllPresent.
 */
export async function markAllPresentAction(
  classroomId: string,
  date?: string
): Promise<ActionResult<{ count: number; records: AttendanceRecord[] }>> {
  const auth = await requireRole(['teacher', 'admin']);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  if (!classroomId?.trim()) {
    return { success: false, error: 'Kailangan ang Classroom ID.' };
  }

  const targetDate = date || '2026-09-18';
  const recorderName = auth.profile?.fullName || 'Guro';
  const targetStudents = INITIAL_STUDENTS.filter((s) => s.classroomId === classroomId);

  const memoryRecords = getServerAttendance();
  const affectedRecords: AttendanceRecord[] = [];

  for (const st of targetStudents) {
    const idx = memoryRecords.findIndex(
      (a) => a.studentId === st.id && a.date === targetDate
    );

    if (idx >= 0) {
      // Keep excused absences untouched; otherwise mark present
      if (memoryRecords[idx].status !== 'excused') {
        memoryRecords[idx] = {
          ...memoryRecords[idx],
          status: 'present',
          recordedBy: recorderName,
        };
      }
      affectedRecords.push(memoryRecords[idx]);
    } else {
      const newRec: AttendanceRecord = {
        id: `att-${Date.now()}-${st.id}`,
        studentId: st.id,
        classroomId,
        date: targetDate,
        status: 'present',
        recordedBy: recorderName,
        checkInTime: '07:15 AM',
      };
      memoryRecords.push(newRec);
      affectedRecords.push(newRec);
    }
  }

  // Attempt batch Supabase persistence if configured
  if (isSupabaseConfigured && affectedRecords.length > 0) {
    try {
      const supabase = await createClient();
      await supabase.from('attendance_records').upsert(
        affectedRecords.map((rec) => ({
          id: rec.id,
          student_id: rec.studentId,
          classroom_id: rec.classroomId,
          date: rec.date,
          status: rec.status,
          recorded_by: rec.recordedBy,
          notes: rec.notes || null,
          check_in_time: rec.checkInTime || null,
          updated_at: new Date().toISOString(),
        }))
      );
    } catch (err) {
      console.warn('[markAllPresentAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: {
      count: affectedRecords.length,
      records: affectedRecords,
    },
  };
}

/**
 * Submits a new parental absence excuse letter.
 * Role check: Allowed for 'parent', 'teacher', or 'admin'.
 */
export async function submitExcuseAction(
  studentId: string,
  startDate: string,
  endDate: string,
  reason: string,
  notes: string,
  doctorNoteUrl?: string
): Promise<ActionResult<AbsenceExcuse>> {
  const auth = await requireRole(['parent', 'teacher', 'admin']);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  if (!studentId?.trim()) {
    return { success: false, error: 'Pumili ng mag-aaral para sa liham pagliban.' };
  }
  if (!startDate?.trim() || !endDate?.trim()) {
    return { success: false, error: 'Punan ang saklaw ng petsa ng pagliban.' };
  }
  if (!notes?.trim()) {
    return { success: false, error: 'Mangyaring magbigay ng maikling paliwanag ukol sa pagliban.' };
  }

  const validReasons: ExcuseReason[] = [
    'sickness',
    'medical_clinic',
    'calamity_weather',
    'family_emergency',
    'bereavement',
    'other',
  ];
  const verifiedReason = (validReasons.includes(reason as ExcuseReason)
    ? reason
    : 'other') as ExcuseReason;

  const student = INITIAL_STUDENTS.find((s) => s.id === studentId);
  const parentId = auth.profile?.id || 'prof-parent-sarah';
  const parentName = auth.profile?.fullName || 'Gng. Sarah Ramos-Santos';

  const newExcuse: AbsenceExcuse = {
    id: `excuse-${Date.now()}`,
    studentId,
    studentName: student ? `${student.firstName} ${student.lastName}` : 'Mag-aaral',
    lrn: student?.lrn || '',
    parentId,
    parentName,
    startDate,
    endDate,
    reason: verifiedReason,
    notes: notes.trim(),
    doctorNoteUrl: doctorNoteUrl || undefined,
    status: 'pending',
    createdAt: new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  const memoryExcuses = getServerExcuses();
  memoryExcuses.unshift(newExcuse);

  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      await supabase.from('absence_excuses').insert({
        id: newExcuse.id,
        student_id: newExcuse.studentId,
        student_name: newExcuse.studentName,
        lrn: newExcuse.lrn,
        parent_id: newExcuse.parentId,
        parent_name: newExcuse.parentName,
        start_date: newExcuse.startDate,
        end_date: newExcuse.endDate,
        reason: newExcuse.reason,
        notes: newExcuse.notes,
        doctor_note_url: newExcuse.doctorNoteUrl || null,
        status: newExcuse.status,
        created_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[submitExcuseAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: newExcuse,
  };
}

/**
 * Reconciles an absence excuse (approval or rejection) by teacher or admin.
 * If approved, automatically updates SF2 attendance record to 'excused'.
 * Role check: Only 'teacher' or 'admin' may reconcile excuses.
 */
export async function reconcileExcuseAction(
  excuseId: string,
  status: 'approved' | 'rejected',
  notes?: string
): Promise<
  ActionResult<{
    excuse: AbsenceExcuse;
    updatedAttendanceRecord?: AttendanceRecord;
  }>
> {
  const auth = await requireRole(['teacher', 'admin']);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  if (!excuseId?.trim()) {
    return { success: false, error: 'Kailangan ang Excuse ID.' };
  }
  if (status !== 'approved' && status !== 'rejected') {
    return { success: false, error: 'Di-wastong pasya (approved o rejected lamang).' };
  }

  const reviewerName = auth.profile?.fullName || 'Guro / Punong-Guro';
  const memoryExcuses = getServerExcuses();
  const excuseIdx = memoryExcuses.findIndex((e) => e.id === excuseId);

  if (excuseIdx === -1) {
    return { success: false, error: 'Hindi natagpuan ang naturang liham pagliban.' };
  }

  const existingExcuse = memoryExcuses[excuseIdx];
  const updatedExcuse: AbsenceExcuse = {
    ...existingExcuse,
    status,
    reviewedBy: reviewerName,
    reviewedAt: new Date().toLocaleString(),
    reconciliationNotes:
      notes ||
      (status === 'approved'
        ? 'Pinagtibay ang paumanhin ng pamunuan ng paaralan alinsunod sa DepEd SF2 guidelines.'
        : 'Hindi pinagtibay ang isinumiteng paumanhin.'),
  };
  memoryExcuses[excuseIdx] = updatedExcuse;

  let updatedAttendanceRecord: AttendanceRecord | undefined;

  // If approved, update attendance status to excused on startDate
  if (status === 'approved') {
    const memoryAttendance = getServerAttendance();
    const attIdx = memoryAttendance.findIndex(
      (a) => a.studentId === updatedExcuse.studentId && a.date === updatedExcuse.startDate
    );

    if (attIdx >= 0) {
      updatedAttendanceRecord = {
        ...memoryAttendance[attIdx],
        status: 'excused',
        notes: `Pinahintulutan: ${updatedExcuse.reason}`,
      };
      memoryAttendance[attIdx] = updatedAttendanceRecord;
    } else {
      const student = INITIAL_STUDENTS.find((s) => s.id === updatedExcuse.studentId);
      updatedAttendanceRecord = {
        id: `att-exc-${Date.now()}`,
        studentId: updatedExcuse.studentId,
        classroomId: student?.classroomId || 'class-room-104',
        date: updatedExcuse.startDate,
        status: 'excused',
        recordedBy: reviewerName,
        notes: `Opisyal na paumanhin mula sa magulang: ${updatedExcuse.reason}`,
      };
      memoryAttendance.push(updatedAttendanceRecord);
    }
  }

  // Attempt Supabase updates if configured
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      await supabase
        .from('absence_excuses')
        .update({
          status: updatedExcuse.status,
          reviewed_by: updatedExcuse.reviewedBy,
          reviewed_at: updatedExcuse.reviewedAt,
          reconciliation_notes: updatedExcuse.reconciliationNotes,
        })
        .eq('id', updatedExcuse.id);

      if (updatedAttendanceRecord) {
        await supabase.from('attendance_records').upsert({
          id: updatedAttendanceRecord.id,
          student_id: updatedAttendanceRecord.studentId,
          classroom_id: updatedAttendanceRecord.classroomId,
          date: updatedAttendanceRecord.date,
          status: updatedAttendanceRecord.status,
          recorded_by: updatedAttendanceRecord.recordedBy,
          notes: updatedAttendanceRecord.notes || null,
          check_in_time: updatedAttendanceRecord.checkInTime || null,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn('[reconcileExcuseAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: {
      excuse: updatedExcuse,
      updatedAttendanceRecord,
    },
  };
}

/**
 * Getter action for browser reload and synchronization.
 */
export async function getAttendanceRecordsAction(): Promise<ActionResult<AttendanceRecord[]>> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .order('date', { ascending: false });

      if (!error && data && data.length > 0) {
        const records: AttendanceRecord[] = data.map((d: any) => ({
          id: d.id,
          studentId: d.student_id,
          classroomId: d.classroom_id,
          date: d.date,
          status: d.status,
          recordedBy: d.recorded_by,
          notes: d.notes || undefined,
          checkInTime: d.check_in_time || undefined,
        }));
        // Update server cache
        globalThis.__daine_server_attendance = records;
        return { success: true, data: records };
      }
    } catch (err) {
      console.warn('[getAttendanceRecordsAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: getServerAttendance(),
  };
}

/**
 * Getter action for absence excuses for synchronization.
 */
export async function getAbsenceExcusesAction(): Promise<ActionResult<AbsenceExcuse[]>> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('absence_excuses')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const excuses: AbsenceExcuse[] = data.map((d: any) => ({
          id: d.id,
          studentId: d.student_id,
          studentName: d.student_name,
          lrn: d.lrn,
          parentId: d.parent_id,
          parentName: d.parent_name,
          startDate: d.start_date,
          endDate: d.end_date,
          reason: d.reason,
          notes: d.notes,
          doctorNoteUrl: d.doctor_note_url || undefined,
          status: d.status,
          reviewedBy: d.reviewed_by || undefined,
          reviewedAt: d.reviewed_at || undefined,
          reconciliationNotes: d.reconciliation_notes || undefined,
          createdAt: d.created_at,
        }));
        globalThis.__daine_server_excuses = excuses;
        return { success: true, data: excuses };
      }
    } catch (err) {
      console.warn('[getAbsenceExcusesAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: getServerExcuses(),
  };
}
