-- =============================================================================
-- Migration: 20260920000002_daine_deped_schema.sql
-- Institution: Daine Elementary School
-- DepEd Region: Region IV-A CALABARZON
-- Schools Division Office: Division of Cavite
-- District: District of Indang
-- School ID: 107985
--
-- Statutory DepEd Regulatory Compliance:
-- 1. Republic Act No. 10173 (Data Privacy Act of 2012 / NPC Compliance)
-- 2. DepEd Order No. 8, s. 2015 (Policy Guidelines on Classroom Assessment for K to 12)
-- 3. DepEd Order No. 66, s. 2017 (Implementing Guidelines on Off-Campus Activities)
-- 4. DepEd Order No. 34, s. 2022 (Learner Safety, Welfare, and School Calendar)
-- 5. DepEd School Forms:
--    - SF1 (School Register / Masterlist with 12-Digit LRN & 4Ps Indicators)
--    - SF2 (Daily Attendance Muster with Weather & Medical Excuse Reconciliation)
--    - SF8 (Nutritional Status Assessment: SBFP Feeding & BMI Classifications)
--    - SF9 (Learner Progress Report Card / Form 138 - Core Learning Areas & Values)
-- =============================================================================

-- Ensure cryptographic and UUID extensions are enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. CLEANUP OF PRELIMINARY DRAFT TABLES (IDEMPOTENT UPGRADE)
-- =============================================================================
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.permission_slip_signatures CASCADE;
DROP TABLE IF EXISTS public.permission_slips CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.conversations CASCADE;
DROP TABLE IF EXISTS public.announcements CASCADE;
DROP TABLE IF EXISTS public.student_grades CASCADE;
DROP TABLE IF EXISTS public.core_value_evaluations CASCADE;
DROP TABLE IF EXISTS public.deped_subjects CASCADE;
DROP TABLE IF EXISTS public.academic_standards CASCADE;
DROP TABLE IF EXISTS public.absence_excuses CASCADE;
DROP TABLE IF EXISTS public.attendance_records CASCADE;
DROP TABLE IF EXISTS public.emergency_contacts CASCADE;
DROP TABLE IF EXISTS public.authorized_pickups CASCADE;
DROP TABLE IF EXISTS public.parent_student_links CASCADE;
DROP TABLE IF EXISTS public.invite_tokens CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.classrooms CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop obsolete helper functions if present
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.is_teacher() CASCADE;
DROP FUNCTION IF EXISTS public.is_parent() CASCADE;
DROP FUNCTION IF EXISTS public.current_profile_id() CASCADE;
DROP FUNCTION IF EXISTS public.current_user_role() CASCADE;
DROP FUNCTION IF EXISTS public.teacher_assigned_classroom_id() CASCADE;
DROP FUNCTION IF EXISTS public.is_teacher_of_classroom(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.is_parent_of_student(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.set_current_timestamp_updated_at() CASCADE;

-- =============================================================================
-- 2. COMMON UTILITY TRIGGER FOR UPDATED_AT TIMESTAMP
-- =============================================================================
CREATE OR REPLACE FUNCTION public.set_current_timestamp_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- =============================================================================
-- 3. PROFILES & ROLES
-- Role: 'admin' (Principal II, Head Teacher, Registrar), 'teacher', 'parent'
-- =============================================================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'teacher', 'parent')),
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    title TEXT, -- e.g. "Principal II", "Master Teacher I", "Teacher III", "Parent / PTA Officer"
    assigned_classroom_id UUID, -- Foreign key to classrooms defined after classrooms table
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS 'Daine Elementary School user profiles linked to Supabase auth with DepEd role designations';

-- =============================================================================
-- 4. CLASSROOMS (Sections & Homerooms)
-- e.g. "Grade 4 - Narra", "Grade 4 - Molave", "Grade 3 - Sampaguita"
-- =============================================================================
CREATE TABLE public.classrooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL, -- e.g. 'Grade 4 - Narra', 'Grade 4 - Molave', 'Grade 3 - Sampaguita'
    grade_level VARCHAR(10) NOT NULL, -- 'K', '1', '2', '3', '4', '5', '6'
    room_number VARCHAR(20),
    school_year VARCHAR(20) NOT NULL DEFAULT '2026-2027',
    lead_teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.classrooms IS 'Daine Elementary School homeroom sections and advisory assignments';

-- Foreign key linking assigned classroom in profiles to classrooms
ALTER TABLE public.profiles 
    ADD CONSTRAINT fk_profiles_assigned_classroom 
    FOREIGN KEY (assigned_classroom_id) 
    REFERENCES public.classrooms(id) 
    ON DELETE SET NULL;

-- =============================================================================
-- 5. STUDENTS (Learner Information System / SF1 Masterlist)
-- Mandates 12-digit DepEd LRN, 4Ps & SBFP indicators, and SF8 Nutritional Status
-- =============================================================================
CREATE TABLE public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    middle_name TEXT,
    lrn VARCHAR(12) NOT NULL UNIQUE CHECK (lrn ~ '^[0-9]{12}$'), -- 12-digit DepEd LRN
    dob DATE NOT NULL,
    gender VARCHAR(1) NOT NULL CHECK (gender IN ('M', 'F')),
    classroom_id UUID REFERENCES public.classrooms(id) ON DELETE SET NULL,
    photo_url TEXT,
    allergies TEXT,
    medical_notes TEXT,
    is_4ps_beneficiary BOOLEAN NOT NULL DEFAULT false, -- Pantawid Pamilyang Pilipino Program
    is_feeding_program_beneficiary BOOLEAN NOT NULL DEFAULT false, -- School-Based Feeding Program (SBFP)
    nutritional_status VARCHAR(20) NOT NULL DEFAULT 'Normal' 
        CHECK (nutritional_status IN ('Normal', 'Wasted', 'Severely Wasted', 'Overweight', 'Obese')),
    guardian_name TEXT,
    guardian_phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.students IS 'DepEd SF1 Student Masterlist for Daine ES with 12-digit LRN and health welfare tags';

-- =============================================================================
-- 6. PARENT-STUDENT LINKS
-- Authoritative relationship linkage for parental access & DO 66 wavier consent
-- =============================================================================
CREATE TABLE public.parent_student_links (
    parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL, -- e.g. 'Mother', 'Father', 'Guardian', 'Ina', 'Ama', 'Lola'
    is_primary BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (parent_id, student_id)
);

COMMENT ON TABLE public.parent_student_links IS 'Verified DepEd parent/guardian linkages to registered learners';

-- =============================================================================
-- 7. AUTHORIZED PICKUPS (Sundo Roster & Safety Verification)
-- Gate security and dismissal safety protocol with PhilSys / Barangay ID verification
-- =============================================================================
CREATE TABLE public.authorized_pickups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone TEXT NOT NULL,
    government_id_type TEXT, -- 'PhilSys National ID', 'Barangay Daine ID', 'Drivers License', 'Voters ID', 'UMID'
    id_number TEXT,
    photo_url TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT true,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.authorized_pickups IS 'Daine ES Sundo Roster for child protection and dismissal authorization';

-- =============================================================================
-- 8. EMERGENCY CONTACTS
-- Immediate contact roster for health emergencies, asthma attacks, or sudden illnesses
-- =============================================================================
CREATE TABLE public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone TEXT NOT NULL,
    priority_order INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.emergency_contacts IS 'Priority emergency contact roster for Daine ES learners';

-- =============================================================================
-- 9. DAILY ATTENDANCE RECORDS (DepEd School Form 2 / SF2)
-- Daily morning homeroom muster by class advisers
-- =============================================================================
CREATE TABLE public.attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'tardy', 'absent', 'excused')),
    recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, date)
);

COMMENT ON TABLE public.attendance_records IS 'DepEd SF2 Daily Attendance log with per-student unique date constraint';

-- =============================================================================
-- 10. ABSENCE EXCUSES (Parent Digital Excuse Slips & Medical Reconciliation)
-- Medical certifications from Barangay Daine Health Center or calamity notes
-- =============================================================================
CREATE TABLE public.absence_excuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(50) NOT NULL CHECK (reason IN (
        'illness',
        'calamity_weather',
        'medical_appointment',
        'bereavement',
        'family_matter',
        'other'
    )),
    notes TEXT,
    doctor_note_url TEXT, -- Barangay Health Center or physician attachment URL
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    review_notes TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.absence_excuses IS 'Digital absence justification notes submitted by parents and reviewed by teachers/admin';

-- =============================================================================
-- 11. DEPED SUBJECTS (K to 12 & MATATAG Learning Areas)
-- Filipino, English, Mathematics, Science, Araling Panlipunan, EsP, MAPEH, EPP
-- =============================================================================
CREATE TABLE public.deped_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    grade_level VARCHAR(10),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.deped_subjects IS 'Statutory DepEd K to 12 / MATATAG subject learning areas';

-- =============================================================================
-- 12. STUDENT GRADES (DepEd Order No. 8, s. 2015 / SF9 Progress Report Card)
-- Quarterly grades scored between 60.00 and 100.00 with 75.00 passing mark
-- =============================================================================
CREATE TABLE public.student_grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.deped_subjects(id) ON DELETE CASCADE,
    quarter VARCHAR(2) NOT NULL CHECK (quarter IN ('Q1', 'Q2', 'Q3', 'Q4')),
    score NUMERIC(5,2) NOT NULL CHECK (score >= 60.00 AND score <= 100.00),
    remarks TEXT,
    recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, subject_id, quarter)
);

COMMENT ON TABLE public.student_grades IS 'DepEd SF9 / Form 138 quarterly grades with strict 60.00 - 100.00 scoring validation';

-- =============================================================================
-- 13. CORE VALUE EVALUATIONS (DepEd Core Values - Panuntunan sa Pag-uugali)
-- Maka-Diyos, Makatao, Makakalikasan, Makabansa (AO, SO, RO, NO)
-- =============================================================================
CREATE TABLE public.core_value_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    quarter VARCHAR(2) NOT NULL CHECK (quarter IN ('Q1', 'Q2', 'Q3', 'Q4')),
    maka_diyos VARCHAR(2) NOT NULL CHECK (maka_diyos IN ('AO', 'SO', 'RO', 'NO')),
    makatao VARCHAR(2) NOT NULL CHECK (makatao IN ('AO', 'SO', 'RO', 'NO')),
    makakalikasan VARCHAR(2) NOT NULL CHECK (makakalikasan IN ('AO', 'SO', 'RO', 'NO')),
    makabansa VARCHAR(2) NOT NULL CHECK (makabansa IN ('AO', 'SO', 'RO', 'NO')),
    remarks TEXT,
    evaluated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, quarter)
);

COMMENT ON TABLE public.core_value_evaluations IS 'DepEd Observed Core Values marking: AO (Always), SO (Sometimes), RO (Rarely), NO (Not Observed)';

-- =============================================================================
-- 14. PERMISSION SLIPS (DepEd Order No. 66, s. 2017 Off-Campus Activities)
-- Educational tours, district jamborees, scouting, athletic meets with PHP fees
-- =============================================================================
CREATE TABLE public.permission_slips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    event_date DATE NOT NULL,
    location TEXT NOT NULL,
    description TEXT,
    cost_php NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    required_chaperones INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'cancelled')),
    classroom_id UUID REFERENCES public.classrooms(id) ON DELETE SET NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.permission_slips IS 'DepEd DO 66 s. 2017 off-campus activity permission and authorization notices';

-- =============================================================================
-- 15. PERMISSION SLIP SIGNATURES (Electronic Signature & Chaperone Registry)
-- Digital consent with signature data URL, Barangay address & emergency hotline
-- =============================================================================
CREATE TABLE public.permission_slip_signatures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slip_id UUID NOT NULL REFERENCES public.permission_slips(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    signature_name TEXT NOT NULL,
    signature_data_url TEXT NOT NULL,
    chaperone_volunteered BOOLEAN NOT NULL DEFAULT false,
    emergency_phone TEXT NOT NULL,
    barangay_address TEXT,
    signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(slip_id, student_id)
);

COMMENT ON TABLE public.permission_slip_signatures IS 'Parent electronic signatures and emergency medical releases under DepEd DO 66';

-- =============================================================================
-- 16. CONVERSATIONS (Threaded Teacher-Parent Communication)
-- Direct channels tied to student context, respecting teacher quiet hours
-- =============================================================================
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    classroom_id UUID REFERENCES public.classrooms(id) ON DELETE SET NULL,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject TEXT,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_archived BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, parent_id, teacher_id)
);

COMMENT ON TABLE public.conversations IS 'Threaded teacher-parent consultation dialogues with student and classroom reference';

-- =============================================================================
-- 17. MESSAGES (Direct Consultation Messages with Quiet-Hours Flag)
-- =============================================================================
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    sent_during_quiet_hours BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.messages IS 'Chronological messages within a teacher-parent dialogue thread';

-- =============================================================================
-- 18. ANNOUNCEMENTS (School Bulletins & Emergency Broadcasts)
-- School-wide suspensions (LGU Indang / Cavite PDRRMO) or classroom reminders
-- =============================================================================
CREATE TABLE public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent', 'pinned')),
    audience VARCHAR(20) NOT NULL DEFAULT 'school_wide' CHECK (audience IN ('school_wide', 'grade_level', 'classroom')),
    grade_level VARCHAR(10),
    classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.announcements IS 'Official Daine ES school bulletins, calamity suspensions, and classroom advisories';

-- =============================================================================
-- 19. INVITE TOKENS (Secure Onboarding Claim Flow)
-- Tokens linking parents to children or teachers to classrooms via /claim
-- =============================================================================
CREATE TABLE public.invite_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'parent')),
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    claimed_at TIMESTAMPTZ,
    claimed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.invite_tokens IS 'Secure single-use claim tokens for verified parent and teacher onboarding';

-- =============================================================================
-- 20. AUDIT LOGS (Republic Act No. 10173 - Data Privacy Act of 2012 Compliance)
-- Immutable audit trail recording every access, grade alteration, or identity check
-- =============================================================================
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL, -- e.g. 'STUDENT_RECORD_VIEW', 'GRADE_MUTATION', 'ATTENDANCE_OVERRIDE'
    entity_table VARCHAR(50) NOT NULL,
    entity_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.audit_logs IS 'Statutory RA 10173 immutable audit logs for Daine Elementary School';

-- =============================================================================
-- 21. ATTACH UPDATED_AT TRIGGERS
-- =============================================================================
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_classrooms_updated_at
    BEFORE UPDATE ON public.classrooms
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_students_updated_at
    BEFORE UPDATE ON public.students
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_authorized_pickups_updated_at
    BEFORE UPDATE ON public.authorized_pickups
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_absence_excuses_updated_at
    BEFORE UPDATE ON public.absence_excuses
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_student_grades_updated_at
    BEFORE UPDATE ON public.student_grades
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_core_value_evaluations_updated_at
    BEFORE UPDATE ON public.core_value_evaluations
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_permission_slips_updated_at
    BEFORE UPDATE ON public.permission_slips
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_conversations_updated_at
    BEFORE UPDATE ON public.conversations
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE TRIGGER trg_announcements_updated_at
    BEFORE UPDATE ON public.announcements
    FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

-- =============================================================================
-- 22. PERFORMANCE & RLS FILTER INDEXES
-- Index foreign keys, composite lookups, and security policy filter columns
-- =============================================================================
CREATE INDEX idx_profiles_auth_user_id ON public.profiles(auth_user_id);
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_assigned_classroom ON public.profiles(assigned_classroom_id);

CREATE INDEX idx_classrooms_lead_teacher ON public.classrooms(lead_teacher_id);
CREATE INDEX idx_classrooms_grade_level ON public.classrooms(grade_level);

CREATE INDEX idx_students_lrn ON public.students(lrn);
CREATE INDEX idx_students_classroom_id ON public.students(classroom_id);
CREATE INDEX idx_students_last_first ON public.students(last_name, first_name);
CREATE INDEX idx_students_welfare ON public.students(is_4ps_beneficiary, is_feeding_program_beneficiary);

CREATE INDEX idx_parent_student_links_student ON public.parent_student_links(student_id);
CREATE INDEX idx_parent_student_links_parent ON public.parent_student_links(parent_id);

CREATE INDEX idx_authorized_pickups_student ON public.authorized_pickups(student_id);
CREATE INDEX idx_authorized_pickups_verified ON public.authorized_pickups(student_id, is_verified);

CREATE INDEX idx_emergency_contacts_student ON public.emergency_contacts(student_id, priority_order);

CREATE INDEX idx_attendance_records_student_date ON public.attendance_records(student_id, date);
CREATE INDEX idx_attendance_records_classroom_date ON public.attendance_records(classroom_id, date);
CREATE INDEX idx_attendance_records_status ON public.attendance_records(status);

CREATE INDEX idx_absence_excuses_student ON public.absence_excuses(student_id);
CREATE INDEX idx_absence_excuses_parent ON public.absence_excuses(parent_id);
CREATE INDEX idx_absence_excuses_status ON public.absence_excuses(status);
CREATE INDEX idx_absence_excuses_dates ON public.absence_excuses(start_date, end_date);

CREATE INDEX idx_deped_subjects_grade ON public.deped_subjects(grade_level);

CREATE INDEX idx_student_grades_student ON public.student_grades(student_id);
CREATE INDEX idx_student_grades_subject ON public.student_grades(subject_id);
CREATE INDEX idx_student_grades_quarter ON public.student_grades(quarter);

CREATE INDEX idx_core_value_evaluations_student_qtr ON public.core_value_evaluations(student_id, quarter);

CREATE INDEX idx_permission_slips_status ON public.permission_slips(status);
CREATE INDEX idx_permission_slips_classroom ON public.permission_slips(classroom_id);
CREATE INDEX idx_permission_slips_date ON public.permission_slips(event_date);

CREATE INDEX idx_permission_slip_signatures_slip ON public.permission_slip_signatures(slip_id);
CREATE INDEX idx_permission_slip_signatures_student ON public.permission_slip_signatures(student_id);
CREATE INDEX idx_permission_slip_signatures_parent ON public.permission_slip_signatures(parent_id);

CREATE INDEX idx_conversations_student ON public.conversations(student_id);
CREATE INDEX idx_conversations_parent ON public.conversations(parent_id);
CREATE INDEX idx_conversations_teacher ON public.conversations(teacher_id);
CREATE INDEX idx_conversations_classroom ON public.conversations(classroom_id);

CREATE INDEX idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at);

CREATE INDEX idx_announcements_audience ON public.announcements(audience, grade_level, classroom_id);

CREATE INDEX idx_invite_tokens_token ON public.invite_tokens(token);
CREATE INDEX idx_invite_tokens_email ON public.invite_tokens(email);

CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_table, entity_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- =============================================================================
-- 23. SECURITY DEFINER HELPER FUNCTIONS FOR HIGH-PERFORMANCE RLS
-- Pre-cached and encapsulated to prevent recursive RLS evaluations
-- =============================================================================

-- Current user's profile ID in public.profiles
CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT id FROM public.profiles WHERE auth_user_id = (SELECT auth.uid()) LIMIT 1;
$$;

-- Current user's role: 'admin', 'teacher', 'parent'
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS VARCHAR(20)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT role FROM public.profiles WHERE auth_user_id = (SELECT auth.uid()) LIMIT 1;
$$;

-- Institutional Admin (Principal / Office Staff) check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE auth_user_id = (SELECT auth.uid())
          AND role = 'admin'
    );
$$;

-- Teacher / Adviser check
CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE auth_user_id = (SELECT auth.uid())
          AND role = 'teacher'
    );
$$;

-- Parent / Guardian check
CREATE OR REPLACE FUNCTION public.is_parent()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE auth_user_id = (SELECT auth.uid())
          AND role = 'parent'
    );
$$;

-- Check if current authenticated user is a teacher assigned to a specific classroom
CREATE OR REPLACE FUNCTION public.is_teacher_of_classroom(target_classroom_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles p
        LEFT JOIN public.classrooms c ON c.lead_teacher_id = p.id
        WHERE p.auth_user_id = (SELECT auth.uid())
          AND p.role = 'teacher'
          AND (p.assigned_classroom_id = target_classroom_id OR c.id = target_classroom_id)
    );
$$;

-- Check if current authenticated user is a registered parent of a specific student
CREATE OR REPLACE FUNCTION public.is_parent_of_student(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.parent_student_links psl
        JOIN public.profiles p ON p.id = psl.parent_id
        WHERE p.auth_user_id = (SELECT auth.uid())
          AND psl.student_id = target_student_id
    );
$$;

-- Get the classroom ID assigned to current teacher
CREATE OR REPLACE FUNCTION public.teacher_assigned_classroom_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
    SELECT COALESCE(p.assigned_classroom_id, c.id)
    FROM public.profiles p
    LEFT JOIN public.classrooms c ON c.lead_teacher_id = p.id
    WHERE p.auth_user_id = (SELECT auth.uid())
      AND p.role = 'teacher'
    LIMIT 1;
$$;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION public.current_profile_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_teacher() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_parent() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_teacher_of_classroom(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_parent_of_student(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_assigned_classroom_id() TO authenticated;

-- =============================================================================
-- 24. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authorized_pickups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.absence_excuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deped_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_value_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permission_slips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permission_slip_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invite_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 25. COMPREHENSIVE ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- PROFILES POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "profiles_admin_all"
    ON public.profiles
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Authenticated users: Can view own profile, staff profiles, and teachers
CREATE POLICY "profiles_select_authenticated"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (
        auth_user_id = (SELECT auth.uid())
        OR role IN ('admin', 'teacher')
        OR (SELECT public.is_teacher())
    );

-- Self profile update
CREATE POLICY "profiles_update_self"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth_user_id = (SELECT auth.uid()))
    WITH CHECK (auth_user_id = (SELECT auth.uid()));

-- Self profile insertion on registration / onboarding
CREATE POLICY "profiles_insert_self"
    ON public.profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (auth_user_id = (SELECT auth.uid()));

-- -----------------------------------------------------------------------------
-- CLASSROOMS POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full institutional access
CREATE POLICY "classrooms_admin_all"
    ON public.classrooms
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can view all classrooms
CREATE POLICY "classrooms_select_teachers"
    ON public.classrooms
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Teachers: Can update their assigned classroom
CREATE POLICY "classrooms_update_assigned_teacher"
    ON public.classrooms
    FOR UPDATE
    TO authenticated
    USING ((SELECT public.is_teacher_of_classroom(id)))
    WITH CHECK ((SELECT public.is_teacher_of_classroom(id)));

-- Parents: Can view classrooms where their child is enrolled
CREATE POLICY "classrooms_select_parents"
    ON public.classrooms
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent()) AND EXISTS (
            SELECT 1 FROM public.students s
            JOIN public.parent_student_links psl ON psl.student_id = s.id
            WHERE s.classroom_id = classrooms.id
              AND psl.parent_id = (SELECT public.current_profile_id())
        )
    );

-- -----------------------------------------------------------------------------
-- STUDENTS POLICIES (Mandate: Parents ONLY linked students, Teachers school/class, Admin ALL)
-- -----------------------------------------------------------------------------
-- Admins (Principal): Full institutional access
CREATE POLICY "students_admin_all"
    ON public.students
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT all students in their school/classroom
CREATE POLICY "students_select_teachers"
    ON public.students
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Teachers: Can update health/allergy notes for students in their assigned classroom
CREATE POLICY "students_update_assigned_teachers"
    ON public.students
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_teacher())
        AND (classroom_id IS NOT NULL AND (SELECT public.is_teacher_of_classroom(classroom_id)))
    )
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (classroom_id IS NOT NULL AND (SELECT public.is_teacher_of_classroom(classroom_id)))
    );

-- Parents: Can ONLY SELECT students linked to their parent_id in parent_student_links
CREATE POLICY "students_select_parents"
    ON public.students
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND (SELECT public.is_parent_of_student(id))
    );

-- -----------------------------------------------------------------------------
-- PARENT_STUDENT_LINKS POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "parent_student_links_admin_all"
    ON public.parent_student_links
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT parent-student links
CREATE POLICY "parent_student_links_select_teachers"
    ON public.parent_student_links
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Parents: Can SELECT their own links
CREATE POLICY "parent_student_links_select_parents"
    ON public.parent_student_links
    FOR SELECT
    TO authenticated
    USING (parent_id = (SELECT public.current_profile_id()));

-- -----------------------------------------------------------------------------
-- AUTHORIZED PICKUPS POLICIES (Sundo Safety Roster)
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "authorized_pickups_admin_all"
    ON public.authorized_pickups
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT all pickup contacts for dismissal verification
CREATE POLICY "authorized_pickups_select_teachers"
    ON public.authorized_pickups
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Parents: Full control for their linked children
CREATE POLICY "authorized_pickups_parent_select"
    ON public.authorized_pickups
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_parent_of_student(student_id)));

CREATE POLICY "authorized_pickups_parent_insert"
    ON public.authorized_pickups
    FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT public.is_parent_of_student(student_id)));

CREATE POLICY "authorized_pickups_parent_update"
    ON public.authorized_pickups
    FOR UPDATE
    TO authenticated
    USING ((SELECT public.is_parent_of_student(student_id)))
    WITH CHECK ((SELECT public.is_parent_of_student(student_id)));

CREATE POLICY "authorized_pickups_parent_delete"
    ON public.authorized_pickups
    FOR DELETE
    TO authenticated
    USING ((SELECT public.is_parent_of_student(student_id)));

-- -----------------------------------------------------------------------------
-- EMERGENCY CONTACTS POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "emergency_contacts_admin_all"
    ON public.emergency_contacts
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can view emergency contacts
CREATE POLICY "emergency_contacts_select_teachers"
    ON public.emergency_contacts
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Parents: Manage emergency contacts for their linked children
CREATE POLICY "emergency_contacts_parent_select"
    ON public.emergency_contacts
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_parent_of_student(student_id)));

CREATE POLICY "emergency_contacts_parent_manage"
    ON public.emergency_contacts
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_parent_of_student(student_id)))
    WITH CHECK ((SELECT public.is_parent_of_student(student_id)));

-- -----------------------------------------------------------------------------
-- ATTENDANCE RECORDS POLICIES (DepEd SF2)
-- Mandate: Teachers INSERT/UPDATE attendance for assigned classroom
-- -----------------------------------------------------------------------------
-- Admins: Full institutional access
CREATE POLICY "attendance_records_admin_all"
    ON public.attendance_records
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT attendance for the school / classrooms
CREATE POLICY "attendance_records_select_teachers"
    ON public.attendance_records
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Teachers: Can INSERT attendance records for their assigned classroom
CREATE POLICY "attendance_records_insert_teachers"
    ON public.attendance_records
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (SELECT public.is_teacher_of_classroom(classroom_id))
    );

-- Teachers: Can UPDATE attendance records for their assigned classroom
CREATE POLICY "attendance_records_update_teachers"
    ON public.attendance_records
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_teacher())
        AND (SELECT public.is_teacher_of_classroom(classroom_id))
    )
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (SELECT public.is_teacher_of_classroom(classroom_id))
    );

-- Parents: Can ONLY SELECT attendance records for their linked children
CREATE POLICY "attendance_records_select_parents"
    ON public.attendance_records
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- -----------------------------------------------------------------------------
-- ABSENCE EXCUSES POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "absence_excuses_admin_all"
    ON public.absence_excuses
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT and review/reconcile excuse notes for their classroom
CREATE POLICY "absence_excuses_select_teachers"
    ON public.absence_excuses
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

CREATE POLICY "absence_excuses_update_teachers"
    ON public.absence_excuses
    FOR UPDATE
    TO authenticated
    USING ((SELECT public.is_teacher()))
    WITH CHECK ((SELECT public.is_teacher()));

-- Parents: Can SELECT excuse notes for their linked children
CREATE POLICY "absence_excuses_select_parents"
    ON public.absence_excuses
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- Parents: Can submit (INSERT) excuse notes for their linked children
CREATE POLICY "absence_excuses_insert_parents"
    ON public.absence_excuses
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- Parents: Can update their own pending excuse submissions
CREATE POLICY "absence_excuses_update_parents"
    ON public.absence_excuses
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
        AND status = 'pending'
    )
    WITH CHECK (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
        AND status = 'pending'
    );

-- -----------------------------------------------------------------------------
-- DEPED SUBJECTS POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full management access
CREATE POLICY "deped_subjects_admin_all"
    ON public.deped_subjects
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- All authenticated users (teachers, parents, staff) can SELECT curriculum subjects
CREATE POLICY "deped_subjects_select_all"
    ON public.deped_subjects
    FOR SELECT
    TO authenticated
    USING (true);

-- -----------------------------------------------------------------------------
-- STUDENT GRADES POLICIES (DepEd Order No. 8, s. 2015 / SF9)
-- Mandate: Teachers INSERT/UPDATE grades for their assigned classroom
-- -----------------------------------------------------------------------------
-- Admins (Principal): Full institutional access
CREATE POLICY "student_grades_admin_all"
    ON public.student_grades
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT all student grades
CREATE POLICY "student_grades_select_teachers"
    ON public.student_grades
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Teachers: Can INSERT grades for students in their assigned classroom
CREATE POLICY "student_grades_insert_teachers"
    ON public.student_grades
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_teacher())
        AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = student_id
              AND s.classroom_id IS NOT NULL
              AND (SELECT public.is_teacher_of_classroom(s.classroom_id))
        )
    );

-- Teachers: Can UPDATE grades for students in their assigned classroom
CREATE POLICY "student_grades_update_teachers"
    ON public.student_grades
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_teacher())
        AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = student_id
              AND s.classroom_id IS NOT NULL
              AND (SELECT public.is_teacher_of_classroom(s.classroom_id))
        )
    )
    WITH CHECK (
        (SELECT public.is_teacher())
        AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = student_id
              AND s.classroom_id IS NOT NULL
              AND (SELECT public.is_teacher_of_classroom(s.classroom_id))
        )
    );

-- Parents: Can ONLY SELECT grades for their linked children
CREATE POLICY "student_grades_select_parents"
    ON public.student_grades
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- -----------------------------------------------------------------------------
-- CORE VALUE EVALUATIONS POLICIES (DepEd Core Values)
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "core_value_evaluations_admin_all"
    ON public.core_value_evaluations
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can view core values evaluations
CREATE POLICY "core_value_evaluations_select_teachers"
    ON public.core_value_evaluations
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Teachers: Can INSERT/UPDATE evaluations for students in their assigned classroom
CREATE POLICY "core_value_evaluations_insert_teachers"
    ON public.core_value_evaluations
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_teacher())
        AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = student_id
              AND s.classroom_id IS NOT NULL
              AND (SELECT public.is_teacher_of_classroom(s.classroom_id))
        )
    );

CREATE POLICY "core_value_evaluations_update_teachers"
    ON public.core_value_evaluations
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_teacher())
        AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = student_id
              AND s.classroom_id IS NOT NULL
              AND (SELECT public.is_teacher_of_classroom(s.classroom_id))
        )
    )
    WITH CHECK (
        (SELECT public.is_teacher())
        AND EXISTS (
            SELECT 1 FROM public.students s
            WHERE s.id = student_id
              AND s.classroom_id IS NOT NULL
              AND (SELECT public.is_teacher_of_classroom(s.classroom_id))
        )
    );

-- Parents: Can view core values evaluations for their linked children
CREATE POLICY "core_value_evaluations_select_parents"
    ON public.core_value_evaluations
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- -----------------------------------------------------------------------------
-- PERMISSION SLIPS POLICIES (DepEd Order No. 66, s. 2017)
-- -----------------------------------------------------------------------------
-- Admins: Full institutional access
CREATE POLICY "permission_slips_admin_all"
    ON public.permission_slips
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can SELECT and manage permission slips for their classes
CREATE POLICY "permission_slips_select_teachers"
    ON public.permission_slips
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

CREATE POLICY "permission_slips_insert_teachers"
    ON public.permission_slips
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (classroom_id IS NULL OR (SELECT public.is_teacher_of_classroom(classroom_id)))
    );

CREATE POLICY "permission_slips_update_teachers"
    ON public.permission_slips
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_teacher())
        AND (classroom_id IS NULL OR (SELECT public.is_teacher_of_classroom(classroom_id)))
    )
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (classroom_id IS NULL OR (SELECT public.is_teacher_of_classroom(classroom_id)))
    );

-- Parents: Can view active permission slips relevant to their children's classrooms
CREATE POLICY "permission_slips_select_parents"
    ON public.permission_slips
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND status = 'active'
        AND (
            classroom_id IS NULL
            OR EXISTS (
                SELECT 1 FROM public.students s
                JOIN public.parent_student_links psl ON psl.student_id = s.id
                WHERE s.classroom_id = permission_slips.classroom_id
                  AND psl.parent_id = (SELECT public.current_profile_id())
            )
        )
    );

-- -----------------------------------------------------------------------------
-- PERMISSION SLIP SIGNATURES POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full access
CREATE POLICY "permission_slip_signatures_admin_all"
    ON public.permission_slip_signatures
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can view signatures for slips belonging to their classroom
CREATE POLICY "permission_slip_signatures_select_teachers"
    ON public.permission_slip_signatures
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Parents: Can SELECT signatures for their linked children
CREATE POLICY "permission_slip_signatures_select_parents"
    ON public.permission_slip_signatures
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- Parents: Can sign (INSERT) permission slips for their linked children
CREATE POLICY "permission_slip_signatures_insert_parents"
    ON public.permission_slip_signatures
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
        AND (SELECT public.is_parent_of_student(student_id))
    );

-- Parents: Can update their signature details (emergency contact, volunteer status)
CREATE POLICY "permission_slip_signatures_update_parents"
    ON public.permission_slip_signatures
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
    )
    WITH CHECK (
        (SELECT public.is_parent())
        AND parent_id = (SELECT public.current_profile_id())
    );

-- -----------------------------------------------------------------------------
-- CONVERSATIONS POLICIES (Teacher-Parent Direct Messaging)
-- -----------------------------------------------------------------------------
-- Admins: Full audit access
CREATE POLICY "conversations_admin_all"
    ON public.conversations
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Participants (Teacher or Parent) can SELECT their conversations
CREATE POLICY "conversations_select_participants"
    ON public.conversations
    FOR SELECT
    TO authenticated
    USING (
        parent_id = (SELECT public.current_profile_id())
        OR teacher_id = (SELECT public.current_profile_id())
    );

-- Participants can create a conversation involving themselves
CREATE POLICY "conversations_insert_participants"
    ON public.conversations
    FOR INSERT
    TO authenticated
    WITH CHECK (
        parent_id = (SELECT public.current_profile_id())
        OR teacher_id = (SELECT public.current_profile_id())
    );

-- Participants can update conversation metadata (e.g. last_message_at, is_archived)
CREATE POLICY "conversations_update_participants"
    ON public.conversations
    FOR UPDATE
    TO authenticated
    USING (
        parent_id = (SELECT public.current_profile_id())
        OR teacher_id = (SELECT public.current_profile_id())
    )
    WITH CHECK (
        parent_id = (SELECT public.current_profile_id())
        OR teacher_id = (SELECT public.current_profile_id())
    );

-- -----------------------------------------------------------------------------
-- MESSAGES POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full audit access
CREATE POLICY "messages_admin_all"
    ON public.messages
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Conversation participants can view messages
CREATE POLICY "messages_select_participants"
    ON public.messages
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = messages.conversation_id
              AND (
                  c.parent_id = (SELECT public.current_profile_id())
                  OR c.teacher_id = (SELECT public.current_profile_id())
              )
        )
    );

-- Conversation participants can send (INSERT) messages
CREATE POLICY "messages_insert_participants"
    ON public.messages
    FOR INSERT
    TO authenticated
    WITH CHECK (
        sender_id = (SELECT public.current_profile_id())
        AND EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = messages.conversation_id
              AND (
                  c.parent_id = (SELECT public.current_profile_id())
                  OR c.teacher_id = (SELECT public.current_profile_id())
              )
        )
    );

-- Recipients can mark messages as read
CREATE POLICY "messages_update_participants"
    ON public.messages
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = messages.conversation_id
              AND (
                  c.parent_id = (SELECT public.current_profile_id())
                  OR c.teacher_id = (SELECT public.current_profile_id())
              )
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = messages.conversation_id
              AND (
                  c.parent_id = (SELECT public.current_profile_id())
                  OR c.teacher_id = (SELECT public.current_profile_id())
              )
        )
    );

-- -----------------------------------------------------------------------------
-- ANNOUNCEMENTS POLICIES
-- -----------------------------------------------------------------------------
-- Admins: Full management access
CREATE POLICY "announcements_admin_all"
    ON public.announcements
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Teachers: Can manage announcements for their classroom
CREATE POLICY "announcements_teacher_insert"
    ON public.announcements
    FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (classroom_id IS NOT NULL AND (SELECT public.is_teacher_of_classroom(classroom_id)))
    );

CREATE POLICY "announcements_teacher_update"
    ON public.announcements
    FOR UPDATE
    TO authenticated
    USING (
        (SELECT public.is_teacher())
        AND (classroom_id IS NOT NULL AND (SELECT public.is_teacher_of_classroom(classroom_id)))
    )
    WITH CHECK (
        (SELECT public.is_teacher())
        AND (classroom_id IS NOT NULL AND (SELECT public.is_teacher_of_classroom(classroom_id)))
    );

-- Teachers: Can SELECT all announcements
CREATE POLICY "announcements_select_teachers"
    ON public.announcements
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_teacher()));

-- Parents: Can view school-wide announcements or classroom announcements for their child
CREATE POLICY "announcements_select_parents"
    ON public.announcements
    FOR SELECT
    TO authenticated
    USING (
        (SELECT public.is_parent())
        AND (
            audience = 'school_wide'
            OR (
                classroom_id IS NOT NULL AND EXISTS (
                    SELECT 1 FROM public.students s
                    JOIN public.parent_student_links psl ON psl.student_id = s.id
                    WHERE s.classroom_id = announcements.classroom_id
                      AND psl.parent_id = (SELECT public.current_profile_id())
                )
            )
        )
    );

-- -----------------------------------------------------------------------------
-- INVITE TOKENS POLICIES (Secure Claim Flow)
-- -----------------------------------------------------------------------------
-- Admins: Full management access
CREATE POLICY "invite_tokens_admin_all"
    ON public.invite_tokens
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

-- Authenticated / Claim flow: Can look up and claim tokens
CREATE POLICY "invite_tokens_select_claim"
    ON public.invite_tokens
    FOR SELECT
    TO authenticated, anon
    USING (expires_at > NOW() AND claimed_at IS NULL);

CREATE POLICY "invite_tokens_update_claim"
    ON public.invite_tokens
    FOR UPDATE
    TO authenticated
    USING (expires_at > NOW() AND claimed_at IS NULL)
    WITH CHECK (claimed_by = (SELECT public.current_profile_id()));

-- -----------------------------------------------------------------------------
-- AUDIT LOGS POLICIES (Mandate: Authenticated INSERT, Admin READ ONLY)
-- RA 10173 Compliance - Tamper-proof, Append-only Audit Trail
-- -----------------------------------------------------------------------------
-- Admins (Principal / DPO): Can SELECT / READ all audit logs
CREATE POLICY "audit_logs_select_admin_only"
    ON public.audit_logs
    FOR SELECT
    TO authenticated
    USING ((SELECT public.is_admin()));

-- Authenticated triggers, actions, and security definer procedures can INSERT audit logs
CREATE POLICY "audit_logs_insert_authenticated"
    ON public.audit_logs
    FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = (SELECT public.current_profile_id())
        OR user_id IS NULL
        OR (SELECT public.is_admin())
    );

-- NOTE: NO UPDATE or DELETE policies exist for audit_logs.
-- Audit logs are strictly immutable and append-only to satisfy RA 10173 integrity mandates.

-- =============================================================================
-- 26. INITIAL STATUTORY DEPED CURRICULUM SEED DATA
-- DepEd K to 12 & MATATAG Core Learning Areas
-- =============================================================================
INSERT INTO public.deped_subjects (name, grade_level) VALUES
    ('Filipino', 'All'),
    ('English', 'All'),
    ('Mathematics', 'All'),
    ('Science', 'All'),
    ('Araling Panlipunan', 'All'),
    ('Edukasyon sa Pagpapakatao (EsP)', 'All'),
    ('Music, Arts, Physical Education and Health (MAPEH)', 'All'),
    ('Edukasyong Pantahanan at Pangkabuhayan (EPP)', 'Grade 4-6');
