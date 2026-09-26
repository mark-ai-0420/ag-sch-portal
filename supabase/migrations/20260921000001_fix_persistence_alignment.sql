-- =============================================================================
-- Migration: 20260921000001_fix_persistence_alignment.sql
-- Description: Schema alignment fixes to match TypeScript types, Server Actions,
--              and DepEd portal requirements. Resolves column name mismatches,
--              missing fields, and indexing gaps identified in production readiness audit.
-- Author: Daine Elementary School Portal - Production Readiness Remediation
-- Date: 2026-09-21
-- =============================================================================

-- -------------------------------------------------------------------------
-- 1. Table: students — Add missing columns
-- -------------------------------------------------------------------------
ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS barangay_address TEXT,
  ADD COLUMN IF NOT EXISTS has_emergency_meds BOOLEAN NOT NULL DEFAULT false;

-- -------------------------------------------------------------------------
-- 2. Table: attendance_records — Add missing columns
-- -------------------------------------------------------------------------
ALTER TABLE public.attendance_records
  ADD COLUMN IF NOT EXISTS check_in_time TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Auto-update updated_at on row modification
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS attendance_records_set_updated_at ON public.attendance_records;
CREATE TRIGGER attendance_records_set_updated_at
  BEFORE UPDATE ON public.attendance_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -------------------------------------------------------------------------
-- 3. Table: absence_excuses — Relax reason CHECK constraint
--    Accept both DepEd legacy codes and normalized codes
-- -------------------------------------------------------------------------
ALTER TABLE public.absence_excuses
  DROP CONSTRAINT IF EXISTS absence_excuses_reason_check;

ALTER TABLE public.absence_excuses
  ADD CONSTRAINT absence_excuses_reason_check CHECK (
    reason IN (
      -- Normalized codes (preferred)
      'illness',
      'calamity_weather',
      'medical_appointment',
      'family_matter',
      'bereavement',
      'other',
      -- Legacy/alternative codes accepted for backwards compatibility
      'sickness',
      'medical_clinic',
      'family_emergency'
    )
  );

-- -------------------------------------------------------------------------
-- 4. Table: permission_slips — Add missing columns from TypeScript type
-- -------------------------------------------------------------------------
ALTER TABLE public.permission_slips
  ADD COLUMN IF NOT EXISTS deped_permit_number TEXT,
  ADD COLUMN IF NOT EXISTS departure_time TEXT,
  ADD COLUMN IF NOT EXISTS return_time TEXT,
  ADD COLUMN IF NOT EXISTS waiver_text TEXT;

-- -------------------------------------------------------------------------
-- 5. Add missing composite indexes for performance
-- -------------------------------------------------------------------------

-- Messages: optimize thread + timeline queries
DROP INDEX IF EXISTS public.idx_messages_thread;
CREATE INDEX IF NOT EXISTS idx_messages_thread
  ON public.messages(conversation_id, created_at ASC);

-- Conversations: optimize per-parent and per-teacher inbox ordering
DROP INDEX IF EXISTS public.idx_conversations_parent_recent;
CREATE INDEX IF NOT EXISTS idx_conversations_parent_recent
  ON public.conversations(parent_id, last_message_at DESC);

DROP INDEX IF EXISTS public.idx_conversations_teacher_recent;
CREATE INDEX IF NOT EXISTS idx_conversations_teacher_recent
  ON public.conversations(teacher_id, last_message_at DESC);

-- Foreign key performance: attendance recorded_by
CREATE INDEX IF NOT EXISTS idx_attendance_recorded_by
  ON public.attendance_records(recorded_by);

-- Foreign key performance: student_grades recorded_by
CREATE INDEX IF NOT EXISTS idx_student_grades_recorded_by
  ON public.student_grades(recorded_by);

-- -------------------------------------------------------------------------
-- 6. Ensure students.nutritional_status CHECK includes 'Obese'
-- -------------------------------------------------------------------------
ALTER TABLE public.students
  DROP CONSTRAINT IF EXISTS students_nutritional_status_check;

ALTER TABLE public.students
  ADD CONSTRAINT students_nutritional_status_check CHECK (
    nutritional_status IN ('Normal', 'Wasted', 'Severely Wasted', 'Overweight', 'Obese')
  );

-- -------------------------------------------------------------------------
-- 7. Comments for documentation
-- -------------------------------------------------------------------------
COMMENT ON COLUMN public.students.barangay_address IS
  'Residential barangay address. Used for DepEd SF1 School Register learner address field.';

COMMENT ON COLUMN public.students.has_emergency_meds IS
  'Flag: true if learner has prescribed emergency medication (e.g. EpiPen, inhaler) stored at the clinic.';

COMMENT ON COLUMN public.attendance_records.check_in_time IS
  'Time of learner check-in (for Tardy tracking). Format: HH:MM AM/PM.';

COMMENT ON COLUMN public.attendance_records.updated_at IS
  'Timestamp of last attendance record update. Auto-managed by trigger.';

COMMENT ON COLUMN public.permission_slips.deped_permit_number IS
  'DepEd SDO Cavite Off-Campus Activity Permit Number (DO 66, s. 2017). Format: DEPED-RO4A-CAV-IND-YYYY-NNN.';

COMMENT ON COLUMN public.permission_slips.departure_time IS
  'Assembly and departure time for the educational excursion. Format: HH:MM AM/PM.';

COMMENT ON COLUMN public.permission_slips.return_time IS
  'Expected return time for the educational excursion. Format: HH:MM AM/PM.';

COMMENT ON COLUMN public.permission_slips.waiver_text IS
  'Full text of the Pahintulot ng Magulang at Pagtalikod sa Pananagutan (Parent Consent and Liability Waiver).';
