export type UserRole = 'admin' | 'teacher' | 'parent';

export interface Profile {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  title?: string;
  assignedClassroomId?: string;
  employeeOrParentId?: string;
}

export type GradeLevel = 'K' | '1' | '2' | '3' | '4' | '5' | '6';

export interface Classroom {
  id: string;
  name: string; // e.g. "Grade 4 - Narra"
  gradeLevel: GradeLevel;
  sectionName: string; // e.g. "Narra", "Molave", "Sampaguita", "Rosal", "Ilang-Ilang", "Gumamela", "Yakal", "Mabini"
  roomNumber: string;
  leadTeacherId: string;
  leadTeacherName: string;
  totalStudents: number;
  schoolYear: string;
}

export interface Student {
  id: string;
  lrn: string; // 12-digit DepEd Learner Reference Number (e.g. 107985240001)
  firstName: string;
  lastName: string;
  middleName?: string;
  studentNumber: string; // LRN or registration number
  dob: string;
  gender: 'M' | 'F';
  gradeLevel: GradeLevel;
  classroomId: string;
  classroomName: string;
  photoUrl: string;
  barangayAddress?: string;
  guardianName?: string;
  // DepEd Health & Welfare Tracking (SF8 / SBFP / 4Ps)
  is4PsBeneficiary: boolean;
  isFeedingProgramBeneficiary: boolean; // School-Based Feeding Program (SBFP)
  nutritionalStatus: 'Normal' | 'Wasted' | 'Severely Wasted' | 'Overweight';
  allergies?: string;
  hasEmergencyMeds?: boolean; // Emergency health protocol / inhaler / antihistamine
  medicalNotes?: string;
  healthCenterContact?: string;
}

export interface AuthorizedPickup {
  id: string;
  studentId: string;
  fullName: string;
  relationship: string; // e.g. "Ina", "Ama", "Lola", "Tiyo", "Legal Guardian"
  phone: string;
  photoUrl: string;
  isAuthorized: boolean;
  governmentIdType: string; // e.g. "PhilSys National ID", "Barangay Daine ID", "Driver's License", "Voter's ID"
  idNumber?: string;
  notes?: string;
}

export interface EmergencyContact {
  id: string;
  studentId: string;
  fullName: string;
  relationship: string;
  phone: string;
  priorityOrder: number;
}

export type AttendanceStatus = 'present' | 'tardy' | 'absent' | 'excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classroomId: string;
  date: string;
  status: AttendanceStatus;
  recordedBy: string;
  notes?: string;
  checkInTime?: string;
}

export type ExcuseReason = 
  | 'sickness' 
  | 'medical_clinic' 
  | 'calamity_weather' 
  | 'family_emergency' 
  | 'bereavement' 
  | 'other';

export type ExcuseStatus = 'pending' | 'approved' | 'rejected';

export interface AbsenceExcuse {
  id: string;
  studentId: string;
  studentName: string;
  lrn: string;
  parentId: string;
  parentName: string;
  startDate: string;
  endDate: string;
  reason: ExcuseReason;
  notes: string;
  doctorNoteUrl?: string; // Barangay Health Center consult slip or medical cert
  status: ExcuseStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reconciliationNotes?: string;
  createdAt: string;
}

// DepEd K to 12 & MATATAG Learning Areas
export type DepEdSubject = 
  | 'Filipino'
  | 'English'
  | 'Mathematics'
  | 'Science'
  | 'Araling Panlipunan'
  | 'Edukasyon sa Pagpapakatao'
  | 'MAPEH'
  | 'EPP/TLE';

export type DepEdDescriptor = 
  | 'Outstanding' 
  | 'Very Satisfactory' 
  | 'Satisfactory' 
  | 'Fairly Satisfactory' 
  | 'Did Not Meet Expectations';

export type DepEdDescriptorCode = 'O' | 'VS' | 'S' | 'FS' | 'DNME';

export interface AcademicStandard {
  id: string;
  code: string;
  gradeLevel: GradeLevel;
  subject: DepEdSubject;
  domain: string;
  title: string;
  description: string;
}

export interface StudentGrade {
  id: string;
  studentId: string;
  standardId: string;
  standardCode: string;
  standardTitle: string;
  subject: DepEdSubject;
  domain: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  score: number; // Statutory 60-100 numerical grade, passing 75
  descriptor: DepEdDescriptor;
  descriptorCode: DepEdDescriptorCode;
  passed: boolean;
  developmentalRemarks?: string;
  updatedAt: string;
}

// DepEd Core Values (Maka-Diyos, Makatao, Makakalikasan, Makabansa)
export type CoreValueMarking = 'AO' | 'SO' | 'RO' | 'NO'; // Always Observed, Sometimes Observed, Rarely Observed, Not Observed

export interface CoreValueEvaluation {
  id: string;
  studentId: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  makaDiyos: CoreValueMarking;
  makatao: CoreValueMarking;
  makakalikasan: CoreValueMarking;
  makabansa: CoreValueMarking;
  remarks?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'normal' | 'urgent' | 'pinned';
  audience: 'school_wide' | 'grade_level' | 'classroom';
  gradeLevel?: string;
  classroomId?: string;
  authorName: string;
  authorTitle?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  sentDuringQuietHours: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  studentId: string;
  studentName: string;
  parentId: string;
  parentName: string;
  teacherId: string;
  teacherName: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

// DepEd Order No. 66, s. 2017 (Off-Campus Activities / Educational Tours)
export interface PermissionSlip {
  id: string;
  title: string;
  depedPermitNumber: string; // e.g. "DEPED-RO4A-CAV-IND-2026-042"
  description: string;
  destination: string; // e.g. "Aguinaldo Shrine & National Museum of Natural History"
  eventDate: string;
  departureTime: string;
  returnTime: string;
  costPhp: number; // Cost in Philippine Pesos (PHP)
  chaperonesNeeded: boolean;
  classroomId: string;
  classroomName: string;
  totalSigned: number;
  totalStudents: number;
  waiverText: string;
}

export interface PermissionSlipSignature {
  id: string;
  slipId: string;
  studentId: string;
  parentId: string;
  signatureName: string;
  signatureDataUrl: string;
  chaperoneVolunteered: boolean;
  emergencyPhone: string;
  barangayAddress?: string;
  signedAt: string;
}

export interface InviteToken {
  id: string;
  token: string;
  email: string;
  role: 'teacher' | 'parent';
  studentId?: string;
  classroomId?: string;
  expiresAt: string;
  claimedAt?: string;
}
