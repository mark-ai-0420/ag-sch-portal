'use server';

import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { 
  StudentGrade, 
  CoreValueEvaluation, 
  CoreValueMarking, 
  DepEdSubject,
  UserRole 
} from '@/types/database';
import { 
  INITIAL_GRADES, 
  INITIAL_CORE_VALUES, 
  INITIAL_STANDARDS, 
  INITIAL_PROFILES, 
  getDepEdDescriptor 
} from '@/lib/store/portal-store';

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// In-memory server fallback storage across requests and hot-reloads
declare global {
  var __daine_server_grades: StudentGrade[] | undefined;
  var __daine_server_core_values: CoreValueEvaluation[] | undefined;
}

function getServerGrades(): StudentGrade[] {
  if (!globalThis.__daine_server_grades) {
    globalThis.__daine_server_grades = [...INITIAL_GRADES];
  }
  return globalThis.__daine_server_grades;
}

function getServerCoreValues(): CoreValueEvaluation[] {
  if (!globalThis.__daine_server_core_values) {
    globalThis.__daine_server_core_values = [...INITIAL_CORE_VALUES];
  }
  return globalThis.__daine_server_core_values;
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
 * Saves or updates a student's grade for a specific subject or learning standard.
 * Statutory validation: score must be between 60 and 100, passing mark is 75.
 * Role check: Only 'teacher' or 'admin' may record grades.
 */
export async function saveGradeAction(
  studentId: string,
  standardIdOrSubject: string,
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4',
  score: number,
  remarks?: string
): Promise<ActionResult<StudentGrade>> {
  const auth = await requireRole(['teacher', 'admin']);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  if (!studentId?.trim()) {
    return { success: false, error: 'Kailangan ang wastong Student ID.' };
  }
  if (!standardIdOrSubject?.trim()) {
    return { success: false, error: 'Kailangan ang Standard ID o Asignatura.' };
  }

  const validQuarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  if (!validQuarters.includes(quarter)) {
    return { success: false, error: 'Di-wastong grading quarter (Q1-Q4 lamang).' };
  }

  // Statutory DepEd score range verification
  if (typeof score !== 'number' || isNaN(score) || score < 60 || score > 100) {
    return {
      success: false,
      error: 'Ang marka ay dapat nasa pagitan ng 60 at 100 (passing mark: 75) alinsunod sa DepEd Order No. 8, s. 2015.',
    };
  }

  // Lookup standard metadata if available
  const std = INITIAL_STANDARDS.find(
    (s) =>
      s.id === standardIdOrSubject ||
      s.code === standardIdOrSubject ||
      s.subject.toLowerCase() === standardIdOrSubject.toLowerCase()
  );

  const { descriptor, code, passed } = getDepEdDescriptor(score);

  const resolvedStandardId = std?.id || standardIdOrSubject;
  const resolvedStandardCode = std?.code || standardIdOrSubject;
  const resolvedStandardTitle = std?.title || standardIdOrSubject;
  const resolvedSubject: DepEdSubject = (std?.subject || 'Filipino') as DepEdSubject;
  const resolvedDomain = std?.domain || 'Kasanayan sa Pagkatuto';

  const memoryGrades = getServerGrades();
  const existingIdx = memoryGrades.findIndex(
    (g) =>
      g.studentId === studentId &&
      (g.standardId === resolvedStandardId || g.standardId === standardIdOrSubject) &&
      g.quarter === quarter
  );

  const gradeEntry: StudentGrade = {
    id:
      existingIdx >= 0
        ? memoryGrades[existingIdx].id
        : `grd-${Date.now()}-${studentId}-${resolvedStandardId}`,
    studentId,
    standardId: resolvedStandardId,
    standardCode: resolvedStandardCode,
    standardTitle: resolvedStandardTitle,
    subject: resolvedSubject,
    domain: resolvedDomain,
    quarter,
    score,
    descriptor,
    descriptorCode: code,
    passed,
    developmentalRemarks: remarks,
    updatedAt: '2026-09-18',
  };

  if (existingIdx >= 0) {
    memoryGrades[existingIdx] = gradeEntry;
  } else {
    memoryGrades.push(gradeEntry);
  }

  // Attempt Supabase persistence if configured
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      await supabase.from('student_grades').upsert({
        id: gradeEntry.id,
        student_id: gradeEntry.studentId,
        standard_id: gradeEntry.standardId,
        standard_code: gradeEntry.standardCode,
        standard_title: gradeEntry.standardTitle,
        subject: gradeEntry.subject,
        domain: gradeEntry.domain,
        quarter: gradeEntry.quarter,
        score: gradeEntry.score,
        descriptor: gradeEntry.descriptor,
        descriptor_code: gradeEntry.descriptorCode,
        passed: gradeEntry.passed,
        developmental_remarks: gradeEntry.developmentalRemarks || null,
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[saveGradeAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: gradeEntry,
  };
}

/**
 * Saves or updates DepEd Core Values evaluation (Maka-Diyos, Makatao, Makakalikasan, Makabansa).
 * Role check: Only 'teacher' or 'admin' may record Core Values.
 */
export async function saveCoreValuesAction(
  studentId: string,
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4',
  values: {
    makaDiyos: CoreValueMarking;
    makatao: CoreValueMarking;
    makakalikasan: CoreValueMarking;
    makabansa: CoreValueMarking;
    remarks?: string;
  }
): Promise<ActionResult<CoreValueEvaluation>> {
  const auth = await requireRole(['teacher', 'admin']);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  if (!studentId?.trim()) {
    return { success: false, error: 'Kailangan ang wastong Student ID.' };
  }

  const validQuarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  if (!validQuarters.includes(quarter)) {
    return { success: false, error: 'Di-wastong quarter.' };
  }

  const validMarkings: CoreValueMarking[] = ['AO', 'SO', 'RO', 'NO'];
  if (
    !validMarkings.includes(values.makaDiyos) ||
    !validMarkings.includes(values.makatao) ||
    !validMarkings.includes(values.makakalikasan) ||
    !validMarkings.includes(values.makabansa)
  ) {
    return {
      success: false,
      error: 'Di-wastong marking para sa Core Values. Dapat ay AO, SO, RO, o NO lamang.',
    };
  }

  const memoryCV = getServerCoreValues();
  const existingIdx = memoryCV.findIndex(
    (cv) => cv.studentId === studentId && cv.quarter === quarter
  );

  const cvEntry: CoreValueEvaluation = {
    id: existingIdx >= 0 ? memoryCV[existingIdx].id : `cv-${Date.now()}-${studentId}`,
    studentId,
    quarter,
    makaDiyos: values.makaDiyos,
    makatao: values.makatao,
    makakalikasan: values.makakalikasan,
    makabansa: values.makabansa,
    remarks: values.remarks,
  };

  if (existingIdx >= 0) {
    memoryCV[existingIdx] = cvEntry;
  } else {
    memoryCV.push(cvEntry);
  }

  // Attempt Supabase persistence if configured
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      await supabase.from('core_value_evaluations').upsert({
        id: cvEntry.id,
        student_id: cvEntry.studentId,
        quarter: cvEntry.quarter,
        maka_diyos: cvEntry.makaDiyos,
        makatao: cvEntry.makatao,
        makakalikasan: cvEntry.makakalikasan,
        makabansa: cvEntry.makabansa,
        remarks: cvEntry.remarks || null,
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn('[saveCoreValuesAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: cvEntry,
  };
}

/**
 * Getter action for student grades for synchronization.
 */
export async function getStudentGradesAction(): Promise<ActionResult<StudentGrade[]>> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('student_grades')
        .select('*');

      if (!error && data && data.length > 0) {
        const grades: StudentGrade[] = data.map((d: any) => ({
          id: d.id,
          studentId: d.student_id,
          standardId: d.standard_id,
          standardCode: d.standard_code,
          standardTitle: d.standard_title,
          subject: d.subject,
          domain: d.domain,
          quarter: d.quarter,
          score: d.score,
          descriptor: d.descriptor,
          descriptorCode: d.descriptor_code,
          passed: d.passed,
          developmentalRemarks: d.developmental_remarks || undefined,
          updatedAt: d.updated_at || '2026-09-18',
        }));
        globalThis.__daine_server_grades = grades;
        return { success: true, data: grades };
      }
    } catch (err) {
      console.warn('[getStudentGradesAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: getServerGrades(),
  };
}

/**
 * Getter action for Core Value evaluations for synchronization.
 */
export async function getCoreValueEvaluationsAction(): Promise<ActionResult<CoreValueEvaluation[]>> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('core_value_evaluations')
        .select('*');

      if (!error && data && data.length > 0) {
        const evaluations: CoreValueEvaluation[] = data.map((d: any) => ({
          id: d.id,
          studentId: d.student_id,
          quarter: d.quarter,
          makaDiyos: d.maka_diyos,
          makatao: d.makatao,
          makakalikasan: d.makakalikasan,
          makabansa: d.makabansa,
          remarks: d.remarks || undefined,
        }));
        globalThis.__daine_server_core_values = evaluations;
        return { success: true, data: evaluations };
      }
    } catch (err) {
      console.warn('[getCoreValueEvaluationsAction:supabase] Fallback to in-memory store:', err);
    }
  }

  return {
    success: true,
    data: getServerCoreValues(),
  };
}
