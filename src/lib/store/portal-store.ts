import { 
  Profile, 
  Classroom, 
  Student, 
  AuthorizedPickup, 
  EmergencyContact, 
  AttendanceRecord, 
  AttendanceStatus,
  AbsenceExcuse, 
  AcademicStandard, 
  StudentGrade, 
  CoreValueEvaluation,
  CoreValueMarking,
  Announcement, 
  Conversation, 
  Message, 
  PermissionSlip, 
  PermissionSlipSignature, 
  InviteToken,
  DepEdSubject,
  DepEdDescriptor,
  DepEdDescriptorCode
} from '@/types/database';

export interface PortalState {
  currentProfile: Profile;
  availableProfiles: Profile[];
  classrooms: Classroom[];
  students: Student[];
  authorizedPickups: AuthorizedPickup[];
  emergencyContacts: EmergencyContact[];
  attendanceRecords: AttendanceRecord[];
  absenceExcuses: AbsenceExcuse[];
  academicStandards: AcademicStandard[];
  studentGrades: StudentGrade[];
  coreValueEvaluations: CoreValueEvaluation[];
  announcements: Announcement[];
  conversations: Conversation[];
  messages: Message[];
  permissionSlips: PermissionSlip[];
  permissionSlipSignatures: PermissionSlipSignature[];
  inviteTokens: InviteToken[];
}

// DepEd Order Grading Descriptor Mapping (Pass mark: 75)
export function getDepEdDescriptor(score: number): { descriptor: DepEdDescriptor; code: DepEdDescriptorCode; passed: boolean } {
  if (score >= 90) return { descriptor: 'Outstanding', code: 'O', passed: true };
  if (score >= 85) return { descriptor: 'Very Satisfactory', code: 'VS', passed: true };
  if (score >= 80) return { descriptor: 'Satisfactory', code: 'S', passed: true };
  if (score >= 75) return { descriptor: 'Fairly Satisfactory', code: 'FS', passed: true };
  return { descriptor: 'Did Not Meet Expectations', code: 'DNME', passed: false };
}

// Lead Personas for Daine Elementary School (DepEd School ID 107985, Indang, Cavite)
export const INITIAL_PROFILES: Profile[] = [
  {
    id: 'prof-teacher-santos',
    role: 'teacher',
    fullName: 'Gng. Maria Elena Santos',
    email: 'mariaelena.santos@deped.gov.ph',
    phone: '+63 917 555 1040',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    title: 'Grade 4 - Narra Adviser, Teacher III, room 104',
    assignedClassroomId: 'class-room-104',
    employeeOrParentId: 'DEPED-T3-107985-04'
  },
  {
    id: 'prof-parent-sarah',
    role: 'parent',
    fullName: 'Gng. Sarah Ramos-Santos',
    email: 'sarah.santos@dainepta.org',
    phone: '+63 918 829 4102',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    title: 'Parent & Homeroom PTA Officer (Juan & Maria - Gr 4)',
    employeeOrParentId: 'PTA-H-2026-012'
  },
  {
    id: 'prof-admin-rivera',
    role: 'admin',
    fullName: 'Dr. Roberto Rivera, EdD',
    email: 'roberto.rivera001@deped.gov.ph',
    phone: '+63 920 392 1001',
    avatarUrl: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=150&auto=format&fit=crop&q=80',
    title: 'Principal IV / Punongguro',
    employeeOrParentId: 'DEPED-P4-107985-01'
  },
  {
    id: 'prof-teacher-chen',
    role: 'teacher',
    fullName: 'G. Marcus Chen',
    email: 'marcus.chen@deped.gov.ph',
    phone: '+63 917 392 2020',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    title: 'Master Teacher I, Grade 4 - Molave, room 202',
    assignedClassroomId: 'class-room-202',
    employeeOrParentId: 'DEPED-MT1-107985-02'
  },
  {
    id: 'prof-parent-miller',
    role: 'parent',
    fullName: 'G. David Miller',
    email: 'david.miller@gptadaine.org',
    phone: '+63 919 912 4011',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    title: 'General PTA President (Ethan - Gr 4)',
    employeeOrParentId: 'PTA-EXEC-2026-001'
  }
];

// Classrooms / Sections in Daine Elementary School
export const INITIAL_CLASSROOMS: Classroom[] = [
  {
    id: 'class-room-104',
    name: 'Grade 4 - Narra',
    gradeLevel: '4',
    sectionName: 'Narra',
    roomNumber: '104',
    leadTeacherId: 'prof-teacher-santos',
    leadTeacherName: 'Gng. Maria Elena Santos',
    totalStudents: 12,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-202',
    name: 'Grade 4 - Molave',
    gradeLevel: '4',
    sectionName: 'Molave',
    roomNumber: '202',
    leadTeacherId: 'prof-teacher-chen',
    leadTeacherName: 'G. Marcus Chen',
    totalStudents: 14,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-3',
    name: 'Grade 3 - Sampaguita',
    gradeLevel: '3',
    sectionName: 'Sampaguita',
    roomNumber: '205',
    leadTeacherId: 'prof-admin-rivera',
    leadTeacherName: 'Gng. Patel',
    totalStudents: 21,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-2',
    name: 'Grade 2 - Rosal',
    gradeLevel: '2',
    sectionName: 'Rosal',
    roomNumber: '108',
    leadTeacherId: 'prof-admin-rivera',
    leadTeacherName: 'G. Henderson',
    totalStudents: 20,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-1',
    name: 'Grade 1 - Ilang-Ilang',
    gradeLevel: '1',
    sectionName: 'Ilang-Ilang',
    roomNumber: '102',
    leadTeacherId: 'prof-admin-rivera',
    leadTeacherName: 'Gng. Gable',
    totalStudents: 18,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-k',
    name: 'Kinder - Gumamela',
    gradeLevel: 'K',
    sectionName: 'Gumamela',
    roomNumber: '101',
    leadTeacherId: 'prof-admin-rivera',
    leadTeacherName: 'Bb. Soriano',
    totalStudents: 18,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-5',
    name: 'Grade 5 - Yakal',
    gradeLevel: '5',
    sectionName: 'Yakal',
    roomNumber: '301',
    leadTeacherId: 'prof-admin-rivera',
    leadTeacherName: 'Gng. Washington',
    totalStudents: 22,
    schoolYear: '2026-2027'
  },
  {
    id: 'class-room-6',
    name: 'Grade 6 - Mabini',
    gradeLevel: '6',
    sectionName: 'Mabini',
    roomNumber: '304',
    leadTeacherId: 'prof-admin-rivera',
    leadTeacherName: 'G. Bautista',
    totalStudents: 24,
    schoolYear: '2026-2027'
  }
];

// 12 Students in Grade 4 - Narra with authentic 12-digit DepEd LRNs & Health Details
export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'stud-juan-santos',
    lrn: '107985240001',
    studentNumber: '107985240001',
    firstName: 'Juan',
    lastName: 'Ramos-Santos',
    middleName: 'Alcantara',
    dob: '2016-04-12',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1543332164-6e82f355badc?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    guardianName: 'Gng. Sarah Ramos-Santos',
    is4PsBeneficiary: true,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None',
    hasEmergencyMeds: false,
    medicalNotes: 'Complete primary immunization record at Daine Rural Health Unit.'
  },
  {
    id: 'stud-maria-santos',
    lrn: '107985240002',
    studentNumber: '107985240002',
    firstName: 'Maria',
    lastName: 'Ramos-Santos',
    middleName: 'Alcantara',
    dob: '2016-04-12',
    gender: 'F',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    guardianName: 'Gng. Sarah Ramos-Santos',
    is4PsBeneficiary: true,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None',
    hasEmergencyMeds: false,
    medicalNotes: 'Vision screening normal (20/20).'
  },
  {
    id: 'stud-angelo-cruz',
    lrn: '107985240003',
    studentNumber: '107985240003',
    firstName: 'Angelo',
    lastName: 'Cruz',
    dob: '2016-06-18',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    guardianName: 'G. Rodrigo Cruz',
    is4PsBeneficiary: true,
    isFeedingProgramBeneficiary: true,
    nutritionalStatus: 'Wasted',
    allergies: 'None',
    hasEmergencyMeds: false,
    medicalNotes: 'Enrolled in 120-day School-Based Feeding Program (SBFP hot meals).'
  },
  {
    id: 'stud-jasmine-dizon',
    lrn: '107985240004',
    studentNumber: '107985240004',
    firstName: 'Jasmine',
    lastName: 'Dizon',
    dob: '2016-02-09',
    gender: 'F',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    guardianName: 'Gng. Teresa Dizon',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'Mild Asthma',
    hasEmergencyMeds: true,
    medicalNotes: 'Salbutamol inhaler kept in classroom red health pouch before PE drills.'
  },
  {
    id: 'stud-bea-bautista',
    lrn: '107985240005',
    studentNumber: '107985240005',
    firstName: 'Bea',
    lastName: 'Bautista',
    dob: '2016-08-11',
    gender: 'F',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Kaytapos, Indang, Cavite',
    guardianName: 'Gng. Elena Bautista',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None'
  },
  {
    id: 'stud-gabriel-mendoza',
    lrn: '107985240006',
    studentNumber: '107985240006',
    firstName: 'Gabriel',
    lastName: 'Mendoza',
    dob: '2016-05-30',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    guardianName: 'G. Manuel Mendoza',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: true,
    nutritionalStatus: 'Wasted',
    allergies: 'None',
    medicalNotes: 'Monitored under DepEd SBFP nutritional recovery plan.'
  },
  {
    id: 'stud-althea-soriano',
    lrn: '107985240007',
    studentNumber: '107985240007',
    firstName: 'Althea',
    lastName: 'Soriano',
    dob: '2016-01-22',
    gender: 'F',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    guardianName: 'Gng. Grace Soriano',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None'
  },
  {
    id: 'stud-johnpaul-reyes',
    lrn: '107985240008',
    studentNumber: '107985240008',
    firstName: 'John Paul',
    lastName: 'Reyes',
    dob: '2016-07-14',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Alulod, Indang, Cavite',
    guardianName: 'G. Danilo Reyes',
    is4PsBeneficiary: true,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None'
  },
  {
    id: 'stud-chloe-delosreyes',
    lrn: '107985240009',
    studentNumber: '107985240009',
    firstName: 'Chloe',
    lastName: 'Delos Reyes',
    dob: '2016-09-02',
    gender: 'F',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    guardianName: 'Gng. Rowena Delos Reyes',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None'
  },
  {
    id: 'stud-mark-castillo',
    lrn: '107985240010',
    studentNumber: '107985240010',
    firstName: 'Mark Nicole',
    lastName: 'Castillo',
    dob: '2016-03-15',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Mataas na Lupa, Indang, Cavite',
    guardianName: 'Gng. Maricel Castillo',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Overweight',
    allergies: 'None',
    medicalNotes: 'Active physical play encouraged in physical fitness tracking.'
  },
  {
    id: 'stud-sophia-villanueva',
    lrn: '107985240011',
    studentNumber: '107985240011',
    firstName: 'Sophia',
    lastName: 'Villanueva',
    dob: '2016-11-20',
    gender: 'F',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    guardianName: 'G. Arnel Villanueva',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None'
  },
  {
    id: 'stud-daniel-aquino',
    lrn: '107985240012',
    studentNumber: '107985240012',
    firstName: 'Daniel',
    lastName: 'Aquino',
    dob: '2016-10-05',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    guardianName: 'Gng. Melinda Aquino',
    is4PsBeneficiary: true,
    isFeedingProgramBeneficiary: true,
    nutritionalStatus: 'Wasted',
    allergies: 'None',
    medicalNotes: 'Enrolled in DepEd SBFP nutrition program.'
  },
  // Grade 4 - Molave Student (Child of General PTA President David Miller)
  {
    id: 'stud-ethan-miller',
    lrn: '107985240013',
    studentNumber: '107985240013',
    firstName: 'Ethan',
    lastName: 'Miller',
    dob: '2016-02-09',
    gender: 'M',
    gradeLevel: '4',
    classroomId: 'class-room-202',
    classroomName: 'Grade 4 - Molave',
    photoUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80',
    barangayAddress: 'Brgy. Poblacion I, Indang, Cavite',
    guardianName: 'G. David Miller',
    is4PsBeneficiary: false,
    isFeedingProgramBeneficiary: false,
    nutritionalStatus: 'Normal',
    allergies: 'None'
  }
];

export const INITIAL_PICKUPS: AuthorizedPickup[] = [
  {
    id: 'pick-sarah',
    studentId: 'stud-juan-santos',
    fullName: 'Gng. Sarah Ramos-Santos',
    relationship: 'Ina / Mother',
    phone: '+63 918 829 4102',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    isAuthorized: true,
    governmentIdType: 'PhilSys National ID',
    idNumber: 'CRN-0019-4820-9182',
    notes: 'Primary homeroom pickup contact and Homeroom PTA Officer.'
  },
  {
    id: 'pick-rodrigo',
    studentId: 'stud-juan-santos',
    fullName: 'G. Rodrigo Ramos-Santos',
    relationship: 'Ama / Father',
    phone: '+63 918 829 4103',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    isAuthorized: true,
    governmentIdType: 'Driver\'s License',
    idNumber: 'D02-18-092811',
    notes: 'Authorized for daily afternoon gate dismissal release.'
  },
  {
    id: 'pick-lola-elena',
    studentId: 'stud-juan-santos',
    fullName: 'Lola Elena Ramos',
    relationship: 'Lola / Grandmother',
    phone: '+63 928 714 9988',
    photoUrl: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?w=150&auto=format&fit=crop&q=80',
    isAuthorized: true,
    governmentIdType: 'Senior Citizen ID / Barangay Daine ID',
    idNumber: 'BRGY-DAINE-SC-401',
    notes: 'Authorized on early dismissal and emergency days.'
  }
];

export const INITIAL_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: 'em-1',
    studentId: 'stud-juan-santos',
    fullName: 'Gng. Sarah Ramos-Santos',
    relationship: 'Ina / Mother',
    phone: '+63 918 829 4102',
    priorityOrder: 1
  },
  {
    id: 'em-2',
    studentId: 'stud-juan-santos',
    fullName: 'G. Rodrigo Ramos-Santos',
    relationship: 'Ama / Father',
    phone: '+63 918 829 4103',
    priorityOrder: 2
  },
  {
    id: 'em-3',
    studentId: 'stud-juan-santos',
    fullName: 'Daine Rural Health Unit (Dr. Evelyn Ramos)',
    relationship: 'Barangay Health Physician',
    phone: '+63 46 415 1200',
    priorityOrder: 3
  }
];

// DepEd SF2 Daily Attendance Records
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att-1', studentId: 'stud-juan-santos', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:12 AM' },
  { id: 'att-2', studentId: 'stud-maria-santos', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:12 AM' },
  { id: 'att-3', studentId: 'stud-angelo-cruz', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:18 AM' },
  { id: 'att-4', studentId: 'stud-jasmine-dizon', classroomId: 'class-room-104', date: '2026-09-18', status: 'tardy', recordedBy: 'Gng. Maria Elena Santos', notes: 'Dumating ng 7:42 AM dahil sa trapiko sa Indang-Alfonso Road', checkInTime: '07:42 AM' },
  { id: 'att-5', studentId: 'stud-bea-bautista', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:10 AM' },
  { id: 'att-6', studentId: 'stud-gabriel-mendoza', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:22 AM' },
  { id: 'att-7', studentId: 'stud-althea-soriano', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:15 AM' },
  { id: 'att-8', studentId: 'stud-johnpaul-reyes', classroomId: 'class-room-104', date: '2026-09-18', status: 'excused', recordedBy: 'Gng. Maria Elena Santos', notes: 'May paumanhin mula sa magulang dahil sa lagnat / Baranggay Health Center slip', checkInTime: '08:00 AM' },
  { id: 'att-9', studentId: 'stud-chloe-delosreyes', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:20 AM' },
  { id: 'att-10', studentId: 'stud-mark-castillo', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:14 AM' },
  { id: 'att-11', studentId: 'stud-sophia-villanueva', classroomId: 'class-room-104', date: '2026-09-18', status: 'present', recordedBy: 'Gng. Maria Elena Santos', checkInTime: '07:19 AM' },
  { id: 'att-12', studentId: 'stud-daniel-aquino', classroomId: 'class-room-104', date: '2026-09-18', status: 'absent', recordedBy: 'Gng. Maria Elena Santos', notes: 'Walang pabatid sa umaga; kokontakin ang magulang sa Daine II' }
];

export const INITIAL_EXCUSES: AbsenceExcuse[] = [
  {
    id: 'excuse-01',
    studentId: 'stud-johnpaul-reyes',
    studentName: 'John Paul Reyes',
    lrn: '107985240008',
    parentId: 'prof-parent-reyes',
    parentName: 'G. Danilo Reyes',
    startDate: '2026-09-18',
    endDate: '2026-09-18',
    reason: 'sickness',
    notes: 'May lagnat at ubo si John Paul. Sinuri sa Daine Rural Health Unit at pinagpapahinga muna sa bahay.',
    doctorNoteUrl: 'daine-rhu-consult-slip-sep18.pdf',
    status: 'approved',
    reviewedBy: 'Gng. Maria Elena Santos',
    reviewedAt: '2026-09-18 07:35 AM',
    reconciliationNotes: 'Napatunayan ang consult slip mula sa RHU. Binago ang tala bilang Excused (May Paumanhin).',
    createdAt: '2026-09-18 06:45 AM'
  },
  {
    id: 'excuse-02',
    studentId: 'stud-daniel-aquino',
    studentName: 'Daniel Aquino',
    lrn: '107985240012',
    parentId: 'prof-parent-aquino',
    parentName: 'Gng. Melinda Aquino',
    startDate: '2026-09-21',
    endDate: '2026-09-21',
    reason: 'medical_clinic',
    notes: 'May nakatakdang dental check-up at check-in para sa feeding program sa Indang RHU.',
    status: 'pending',
    createdAt: '2026-09-18 08:10 AM'
  }
];

// DepEd Learning Areas & Competencies for Grade 4
export const INITIAL_STANDARDS: AcademicStandard[] = [
  {
    id: 'std-fil-q1',
    code: 'FIL4-Q1-01',
    gradeLevel: '4',
    subject: 'Filipino',
    domain: 'Filipino',
    title: 'Pag-unawa sa Binasa at Talasalitaan',
    description: 'Nagagamit ang pahiwatig upang malaman ang kahulugan ng mga salita at natutukoy ang mahahalagang detalye ng teksto.'
  },
  {
    id: 'std-eng-q1',
    code: 'ENG4-Q1-01',
    gradeLevel: '4',
    subject: 'English',
    domain: 'English',
    title: 'Reading Comprehension & Grammar Awareness',
    description: 'Use context clues to find meaning of unfamiliar words and identify story elements, main idea, and supporting details.'
  },
  {
    id: 'std-math-q1',
    code: 'MATH4-Q1-01',
    gradeLevel: '4',
    subject: 'Mathematics',
    domain: 'Mathematics',
    title: 'Number Sense (Multiplication, Division & Word Problems)',
    description: 'Performs operations on whole numbers up to 100,000 and solves multi-step routine and non-routine word problems.'
  },
  {
    id: 'std-sci-q1',
    code: 'SCI4-Q1-01',
    gradeLevel: '4',
    subject: 'Science',
    domain: 'Science',
    title: 'Matter & Properties of Materials',
    description: 'Classifies materials based on their ability to absorb water, float or sink, and undergo decay.'
  },
  {
    id: 'std-ap-q1',
    code: 'AP4-Q1-01',
    gradeLevel: '4',
    subject: 'Araling Panlipunan',
    domain: 'Araling Panlipunan',
    title: 'Ang Pambansang Teritoryo at Heograpiya ng Pilipinas',
    description: 'Natutukoy ang kinalalagyan ng Pilipinas sa mundo gamit ang mapa at globo batay sa absolute at relatibong lokasyon.'
  },
  {
    id: 'std-esp-q1',
    code: 'ESP4-Q1-01',
    gradeLevel: '4',
    subject: 'Edukasyon sa Pagpapakatao',
    domain: 'Edukasyon sa Pagpapakatao',
    title: 'Pananagutan sa Sarili at Kapwa (Maka-Diyos)',
    description: 'Naisasabuhay ang katapatan sa sarili at kapwa sa pamamagitan ng pagiging totoo sa bawat gawain at pakikipagkapwa.'
  },
  {
    id: 'std-mapeh-q1',
    code: 'MAPEH4-Q1-01',
    gradeLevel: '4',
    subject: 'MAPEH',
    domain: 'MAPEH',
    title: 'Musika, Sining, Physical Education at Kalusugan',
    description: 'Nakikilala ang rhythmic patterns sa musika, katutubong disenyo sa sining, pisikal na kasanayan, at nutrisyonal na kalusugan.'
  },
  {
    id: 'std-epp-q1',
    code: 'EPP4-Q1-01',
    gradeLevel: '4',
    subject: 'EPP/TLE',
    domain: 'EPP/TLE',
    title: 'Batayang Agrikultura at Pagnenegosyo (Entrepreneurship)',
    description: 'Naipamamalas ang pang-unawa sa batayang konsepto ng pagnenegosyo, pagtatanim ng halamang ornamental, at wastong pag-aalaga.'
  }
];

// Helper to construct Grade item
function makeGrade(
  id: string,
  studentId: string,
  standard: AcademicStandard,
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4',
  score: number,
  remarks: string
): StudentGrade {
  const { descriptor, code, passed } = getDepEdDescriptor(score);
  return {
    id,
    studentId,
    standardId: standard.id,
    standardCode: standard.code,
    standardTitle: standard.title,
    subject: standard.subject,
    domain: standard.domain,
    quarter,
    score,
    descriptor,
    descriptorCode: code,
    passed,
    developmentalRemarks: remarks,
    updatedAt: '2026-09-18'
  };
}

export const INITIAL_GRADES: StudentGrade[] = [
  // Juan Ramos-Santos
  makeGrade('grd-juan-fil', 'stud-juan-santos', INITIAL_STANDARDS[0], 'Q1', 92, 'Napakahusay sa pagsagot sa mga tanong ukol sa binasang kuwento at malawak ang talasalitaan.'),
  makeGrade('grd-juan-eng', 'stud-juan-santos', INITIAL_STANDARDS[1], 'Q1', 90, 'Demonstrates strong reading comprehension and consistently expresses ideas in complete English sentences.'),
  makeGrade('grd-juan-math', 'stud-juan-santos', INITIAL_STANDARDS[2], 'Q1', 88, 'Mabilis sa mental division at masusing sumasagot sa multi-step word problems.'),
  makeGrade('grd-juan-sci', 'stud-juan-santos', INITIAL_STANDARDS[3], 'Q1', 89, 'Aktibong nakikilahok sa mga eksperimento sa agham ukol sa pagbabago ng materyal.'),
  makeGrade('grd-juan-ap', 'stud-juan-santos', INITIAL_STANDARDS[4], 'Q1', 91, 'Tiyak na natutukoy ang kinalalagyan ng mga lalawigan sa Calabarzon at teritoryo ng bansa.'),
  makeGrade('grd-juan-esp', 'stud-juan-santos', INITIAL_STANDARDS[5], 'Q1', 94, 'Huwarang bata sa pagpapakita ng kababaang-loob, paggalang, at pagiging matapat sa silid-aralan.'),
  makeGrade('grd-juan-mapeh', 'stud-juan-santos', INITIAL_STANDARDS[6], 'Q1', 87, 'Mahusay sa pagsunod sa mga rhythmic pattern at masigla sa mga larong pampalakasan.'),
  makeGrade('grd-juan-epp', 'stud-juan-santos', INITIAL_STANDARDS[7], 'Q1', 86, 'Masipag sa pag-aalaga ng mga halamang gulay sa Gulayan sa Paaralan.'),

  // Maria Ramos-Santos
  makeGrade('grd-maria-fil', 'stud-maria-santos', INITIAL_STANDARDS[0], 'Q1', 93, 'Napakalinaw magbasa at laging nangunguna sa pagsusuri ng mga tula at maikling kuwento.'),
  makeGrade('grd-maria-eng', 'stud-maria-santos', INITIAL_STANDARDS[1], 'Q1', 92, 'Reads with natural expression and shows commendable vocabulary across reading modules.'),
  makeGrade('grd-maria-math', 'stud-maria-santos', INITIAL_STANDARDS[2], 'Q1', 89, 'Mahusay magkuwenta at maayos ang mga solusyon sa kuwaderno.'),
  makeGrade('grd-maria-sci', 'stud-maria-santos', INITIAL_STANDARDS[3], 'Q1', 91, 'Masigasig sa pagtatala ng mga resulta ng hands-on laboratory activities.'),

  // Angelo Cruz
  makeGrade('grd-angelo-fil', 'stud-angelo-cruz', INITIAL_STANDARDS[0], 'Q1', 84, 'Patuloy na umuunlad sa pagbasa nang may gabay sa talasalitaan.'),
  makeGrade('grd-angelo-math', 'stud-angelo-cruz', INITIAL_STANDARDS[2], 'Q1', 82, 'Nangangailangan ng karagdagang pagsasanay sa long division ngunit masigasig mag-aral.'),

  // Jasmine Dizon
  makeGrade('grd-jasmine-fil', 'stud-jasmine-dizon', INITIAL_STANDARDS[0], 'Q1', 88, 'Magaling makisali sa pangkatang talakayan at may malikhaing imahinasyon.'),
  makeGrade('grd-jasmine-math', 'stud-jasmine-dizon', INITIAL_STANDARDS[2], 'Q1', 86, 'Nauunawaan ang mga pangunahing konsepto ng multi-step word problems.'),

  // Bea Bautista
  makeGrade('grd-bea-fil', 'stud-bea-bautista', INITIAL_STANDARDS[0], 'Q1', 89, 'Maingat sa balarila at palaging kumpleto ang mga takdang-aralin.'),
  makeGrade('grd-bea-math', 'stud-bea-bautista', INITIAL_STANDARDS[2], 'Q1', 87, 'Matatag ang pundasyon sa multiplication tables.'),

  // Gabriel Mendoza
  makeGrade('grd-gabriel-fil', 'stud-gabriel-mendoza', INITIAL_STANDARDS[0], 'Q1', 81, 'Nagpapakita ng pagsisikap sa pagbasa; regular na nagbabasa sa reading corner.'),
  makeGrade('grd-gabriel-math', 'stud-gabriel-mendoza', INITIAL_STANDARDS[2], 'Q1', 80, 'Nagpapatuloy ang pagsasanay sa division worksheets.'),

  // Althea Soriano
  makeGrade('grd-althea-fil', 'stud-althea-soriano', INITIAL_STANDARDS[0], 'Q1', 90, 'Napakahusay sa pagsulat ng sariling talata ukol sa sariling karanasan.'),
  makeGrade('grd-althea-math', 'stud-althea-soriano', INITIAL_STANDARDS[2], 'Q1', 88, 'Mabilis mag-isip ng alternatibong solusyon sa matematika.'),

  // John Paul Reyes
  makeGrade('grd-johnpaul-fil', 'stud-johnpaul-reyes', INITIAL_STANDARDS[0], 'Q1', 86, 'Aktibo sa klase at magalang sumagot sa mga tanong ng guro.'),
  makeGrade('grd-johnpaul-math', 'stud-johnpaul-reyes', INITIAL_STANDARDS[2], 'Q1', 84, 'Kailangan lamang ng kaunting patnubay sa kumplikadong division problems.'),

  // Chloe Delos Reyes
  makeGrade('grd-chloe-fil', 'stud-chloe-delosreyes', INITIAL_STANDARDS[0], 'Q1', 88, 'Masigasig sa mga gawain sa pagbasa at pagsusuri ng mga kwento.'),
  makeGrade('grd-chloe-math', 'stud-chloe-delosreyes', INITIAL_STANDARDS[2], 'Q1', 85, 'Maayos ang pagkakahanay ng mga numero sa kuwaderno.'),

  // Mark Nicole Castillo
  makeGrade('grd-mark-fil', 'stud-mark-castillo', INITIAL_STANDARDS[0], 'Q1', 85, 'Maganda ang partisipasyon sa mga dula-dulaan at pagbigkas.'),
  makeGrade('grd-mark-math', 'stud-mark-castillo', INITIAL_STANDARDS[2], 'Q1', 83, 'Patuloy na umuunlad sa paglutas ng mga suliraning pambilang.'),

  // Sophia Villanueva
  makeGrade('grd-sophia-fil', 'stud-sophia-villanueva', INITIAL_STANDARDS[0], 'Q1', 91, 'Matalas ang memorya sa mga tinalakay na aralin at mahilig magbasa.'),
  makeGrade('grd-sophia-math', 'stud-sophia-villanueva', INITIAL_STANDARDS[2], 'Q1', 90, 'Nangunguna sa quarterly math timed quizzes.'),

  // Daniel Aquino
  makeGrade('grd-daniel-fil', 'stud-daniel-aquino', INITIAL_STANDARDS[0], 'Q1', 80, 'Kailangan ng remediation sa pagbasa; binibigyan ng supplemental reading modules.'),
  makeGrade('grd-daniel-math', 'stud-daniel-aquino', INITIAL_STANDARDS[2], 'Q1', 78, 'Fairly Satisfactory; binibigyan ng karagdagang remedial instruction pagkatapos ng klase.')
];

// DepEd Core Values Evaluations (Maka-Diyos, Makatao, Makakalikasan, Makabansa)
export const INITIAL_CORE_VALUES: CoreValueEvaluation[] = [
  {
    id: 'cv-juan-q1',
    studentId: 'stud-juan-santos',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'AO',
    makabansa: 'AO',
    remarks: 'Palaging nangunguna sa pambungad na panalangin at aktibong tumutulong sa pagpapanatili ng kalinisan.'
  },
  {
    id: 'cv-maria-q1',
    studentId: 'stud-maria-santos',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'AO',
    makabansa: 'AO',
    remarks: 'Mabait sa kapwa mag-aaral at nagpapakita ng mataas na antas ng disiplina at pagmamahal sa bayan.'
  },
  {
    id: 'cv-angelo-q1',
    studentId: 'stud-angelo-cruz',
    quarter: 'Q1',
    makaDiyos: 'SO',
    makatao: 'AO',
    makakalikasan: 'SO',
    makabansa: 'AO',
    remarks: 'Masunurin sa guro at palakaibigan sa lahat ng kamag-aral.'
  },
  {
    id: 'cv-jasmine-q1',
    studentId: 'stud-jasmine-dizon',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'AO',
    makabansa: 'SO',
    remarks: 'Palaging maayos ang gamit at nagpapakita ng malasakit sa kapaligiran.'
  },
  {
    id: 'cv-bea-q1',
    studentId: 'stud-bea-bautista',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'AO',
    makabansa: 'AO',
    remarks: 'Mahusay makisama at tapat sa pagtupad ng tungkulin sa silid-aralan.'
  },
  {
    id: 'cv-gabriel-q1',
    studentId: 'stud-gabriel-mendoza',
    quarter: 'Q1',
    makaDiyos: 'SO',
    makatao: 'SO',
    makakalikasan: 'AO',
    makabansa: 'SO',
    remarks: 'Masipag sa proyektong Gulayan sa Paaralan.'
  },
  {
    id: 'cv-althea-q1',
    studentId: 'stud-althea-soriano',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'AO',
    makabansa: 'AO',
    remarks: 'Disiplinadong mag-aaral na huwaran sa buong klase.'
  },
  {
    id: 'cv-johnpaul-q1',
    studentId: 'stud-johnpaul-reyes',
    quarter: 'Q1',
    makaDiyos: 'SO',
    makatao: 'AO',
    makakalikasan: 'SO',
    makabansa: 'SO',
    remarks: 'Magalang at marunong magpasalamat sa kapwa at guro.'
  },
  {
    id: 'cv-chloe-q1',
    studentId: 'stud-chloe-delosreyes',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'SO',
    makabansa: 'AO',
    remarks: 'Laging handang tumulong sa mga gawaing pampaaralan.'
  },
  {
    id: 'cv-mark-q1',
    studentId: 'stud-mark-castillo',
    quarter: 'Q1',
    makaDiyos: 'SO',
    makatao: 'SO',
    makakalikasan: 'SO',
    makabansa: 'SO',
    remarks: 'Masayahin at maayos makitungo sa mga kalaro.'
  },
  {
    id: 'cv-sophia-q1',
    studentId: 'stud-sophia-villanueva',
    quarter: 'Q1',
    makaDiyos: 'AO',
    makatao: 'AO',
    makakalikasan: 'AO',
    makabansa: 'AO',
    remarks: 'Palaging nagpapakita ng pagiging tapat at masikap sa aralin.'
  },
  {
    id: 'cv-daniel-q1',
    studentId: 'stud-daniel-aquino',
    quarter: 'Q1',
    makaDiyos: 'SO',
    makatao: 'SO',
    makakalikasan: 'SO',
    makabansa: 'SO',
    remarks: 'Nagsisikap matuto at sumusunod sa mga paalala ng guro.'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Pambansang Buwan ng Pagbasa at Araw ng Pagbasa Kickoff',
    content: 'Ang Daine Elementary School ay magsasagawa ng Pambansang Buwan ng Pagbasa. Inaanyayahan ang lahat ng magulang na lumahok sa "Drop Everything and Read" (DEAR) session tuwing 1:00 PM.',
    priority: 'pinned',
    audience: 'school_wide',
    authorName: 'Dr. Roberto Rivera, EdD',
    authorTitle: 'Principal IV / Punongguro',
    createdAt: '2026-09-17'
  },
  {
    id: 'ann-2',
    title: 'Grade 4 - Narra: Unang Markahang Pagsusulit at Card Giving Day',
    content: 'Pinaaalalahanan ang lahat ng magulang ng Grade 4 - Narra na ang Unang Markahang Pagsusulit ay gaganapin sa darating na Huwebes at Biyernes. Ang Card Giving Day (Pamamahagi ng Form 138) ay itinakda sa sumusunod na Sabado, 8:00 AM.',
    priority: 'urgent',
    audience: 'classroom',
    gradeLevel: '4',
    classroomId: 'class-room-104',
    authorName: 'Gng. Maria Elena Santos',
    authorTitle: 'Teacher III / Adviser',
    createdAt: '2026-09-16'
  },
  {
    id: 'ann-3',
    title: 'Walang Pasok Advisory: DepEd Indang DRRMO Calamity Protocols',
    content: 'Paalala ukol sa Bagyo at Masamang Panahon: Alinsunod sa DepEd Order No. 37, s. 2022, kapag itinaas ang TCWS Signal No. 1 pataas o may babala mula sa Indang MDRRMO, awtomatikong lumilipat ang klase sa Asynchronous Modular Distance Learning.',
    priority: 'urgent',
    audience: 'school_wide',
    authorName: 'School DRRM Coordinator',
    authorTitle: 'Disaster Risk Reduction Office',
    createdAt: '2026-09-15'
  },
  {
    id: 'ann-4',
    title: 'General PTA Assembly & Induction of Homeroom Officers',
    content: 'Inaanyayahan ang lahat ng mga magulang at guro sa gaganaping Taunang General PTA Assembly sa Daine Covered Court ngayong darating na Biyernes, 2:00 PM.',
    priority: 'normal',
    audience: 'school_wide',
    authorName: 'G. David Miller',
    authorTitle: 'General PTA President',
    createdAt: '2026-09-14'
  }
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-santos-sarah',
    studentId: 'stud-juan-santos',
    studentName: 'Juan Ramos-Santos',
    parentId: 'prof-parent-sarah',
    parentName: 'Gng. Sarah Ramos-Santos',
    teacherId: 'prof-teacher-santos',
    teacherName: 'Gng. Maria Elena Santos',
    lastMessage: 'Maraming salamat po Ma\'am Maria Elena! Kumpleto na po ang lagda namin sa permission slip para sa Cavite Tour.',
    lastMessageAt: '2026-09-18 08:35 AM',
    unreadCount: 0
  },
  {
    id: 'conv-santos-miller',
    studentId: 'stud-ethan-miller',
    studentName: 'Ethan Miller',
    parentId: 'prof-parent-miller',
    parentName: 'G. David Miller',
    teacherId: 'prof-teacher-santos',
    teacherName: 'Gng. Maria Elena Santos',
    lastMessage: 'Good morning Teacher Maria! Nakahanda na po ang logistics coordination para sa GPTA General Assembly.',
    lastMessageAt: '2026-09-18 07:40 AM',
    unreadCount: 0
  }
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-santos-sarah',
    senderId: 'prof-parent-sarah',
    senderName: 'Gng. Sarah Ramos-Santos',
    senderRole: 'parent',
    content: 'Magandang araw po Teacher Maria Elena! Nais ko po sanang itanong kung anong oras po ang assembly sa school para sa darating na Cavite Historical & Science Educational Tour?',
    sentDuringQuietHours: false,
    createdAt: '2026-09-18 07:15 AM'
  },
  {
    id: 'msg-2',
    conversationId: 'conv-santos-sarah',
    senderId: 'prof-teacher-santos',
    senderName: 'Gng. Maria Elena Santos',
    senderRole: 'teacher',
    content: 'Magandang umaga rin po Gng. Sarah! Ang assembly po natin sa Daine ES Quadrangle ay ganap na 5:30 AM para sa roll-call at inspection, at ang alis ng bus ay 6:00 AM sakto. Pakidala na rin po ang official consent form slip.',
    sentDuringQuietHours: false,
    createdAt: '2026-09-18 07:45 AM'
  },
  {
    id: 'msg-3',
    conversationId: 'conv-santos-sarah',
    senderId: 'prof-parent-sarah',
    senderName: 'Gng. Sarah Ramos-Santos',
    senderRole: 'parent',
    content: 'Maraming salamat po Ma\'am Maria Elena! Kumpleto na po ang lagda namin sa permission slip para sa Cavite Tour.',
    sentDuringQuietHours: false,
    createdAt: '2026-09-18 08:35 AM'
  }
];

// DepEd Order No. 66, s. 2017 Educational Tour
export const INITIAL_PERMISSION_SLIPS: PermissionSlip[] = [
  {
    id: 'slip-cavite-tour',
    title: 'Cavite Historical & Science Educational Tour (Aguinaldo Shrine, Kawit & National Museum of Natural History, Manila)',
    depedPermitNumber: 'DEPED-RO4A-CAV-IND-2026-042',
    description: 'Opisyal na educational field exposure alinsunod sa DepEd Order No. 66, s. 2017. Bibisitahin ng mga mag-aaral ang Aguinaldo Shrine sa Kawit, Cavite para sa Kasaysayan ng Himagsikang Pilipino, at ang National Museum of Natural History sa Maynila para sa biodiversity at biological science learning modules.',
    destination: 'Aguinaldo Shrine (Kawit, Cavite) & National Museum of Natural History (Rizal Park, Manila)',
    eventDate: '2026-10-23',
    departureTime: '06:00 AM',
    returnTime: '05:30 PM',
    costPhp: 850,
    chaperonesNeeded: true,
    classroomId: 'class-room-104',
    classroomName: 'Grade 4 - Narra',
    totalSigned: 10,
    totalStudents: 12,
    waiverText: 'Alinsunod sa DepEd Order No. 66, s. 2017 (Implementing Guidelines on the Conduct of Off-Campus Activities), pinahihintulutan ko ang aking anak na sumama sa opisyal na educational tour. Naiintindihan ko na ang pamunuan ng paaralan ay magpapatupad ng kumpletong pag-iingat, accredited tourist bus transportation, first-aid support, at regular faculty supervision.'
  },
  {
    id: 'slip-molave-laguna',
    title: 'Rizal Shrine & Makiling Botanical Ecological Study',
    depedPermitNumber: 'DEPED-RO4A-CAV-IND-2026-043',
    description: 'Off-campus educational study ng Grade 4 - Molave ukol sa buhay ni Gat Jose Rizal sa Calamba at agro-forestry sa Bundok Makiling.',
    destination: 'Rizal Shrine (Calamba, Laguna) & Makiling Botanic Gardens',
    eventDate: '2026-11-06',
    departureTime: '06:30 AM',
    returnTime: '05:00 PM',
    costPhp: 750,
    chaperonesNeeded: true,
    classroomId: 'class-room-202',
    classroomName: 'Grade 4 - Molave',
    totalSigned: 12,
    totalStudents: 14,
    waiverText: 'Alinsunod sa DepEd Order No. 66, s. 2017, pinahihintulutan ko ang aking anak na sumama sa opisyal na educational tour.'
  }
];

export const INITIAL_SIGNATURES: PermissionSlipSignature[] = [
  {
    id: 'sig-01',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-juan-santos',
    parentId: 'prof-parent-sarah',
    signatureName: 'Gng. Sarah Ramos-Santos',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Sarah R. Santos</text></svg>',
    chaperoneVolunteered: true,
    emergencyPhone: '+63 918 829 4102',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    signedAt: '2026-09-14 06:12 PM'
  },
  {
    id: 'sig-02',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-maria-santos',
    parentId: 'prof-parent-sarah',
    signatureName: 'Gng. Sarah Ramos-Santos',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Sarah R. Santos</text></svg>',
    chaperoneVolunteered: false,
    emergencyPhone: '+63 918 829 4102',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    signedAt: '2026-09-14 06:14 PM'
  },
  {
    id: 'sig-03',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-angelo-cruz',
    parentId: 'prof-parent-cruz',
    signatureName: 'G. Rodrigo Cruz',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Rodrigo Cruz</text></svg>',
    chaperoneVolunteered: true,
    emergencyPhone: '+63 921 445 1092',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    signedAt: '2026-09-15 07:30 PM'
  },
  {
    id: 'sig-04',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-jasmine-dizon',
    parentId: 'prof-parent-dizon',
    signatureName: 'Gng. Teresa Dizon',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Teresa Dizon</text></svg>',
    chaperoneVolunteered: false,
    emergencyPhone: '+63 917 223 8810',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    signedAt: '2026-09-15 08:15 PM'
  },
  {
    id: 'sig-05',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-bea-bautista',
    parentId: 'prof-parent-bautista',
    signatureName: 'Gng. Elena Bautista',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Elena Bautista</text></svg>',
    chaperoneVolunteered: false,
    emergencyPhone: '+63 919 334 1120',
    barangayAddress: 'Brgy. Kaytapos, Indang, Cavite',
    signedAt: '2026-09-16 10:00 AM'
  },
  {
    id: 'sig-06',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-gabriel-mendoza',
    parentId: 'prof-parent-mendoza',
    signatureName: 'G. Manuel Mendoza',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Manuel Mendoza</text></svg>',
    chaperoneVolunteered: true,
    emergencyPhone: '+63 920 887 6654',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    signedAt: '2026-09-16 02:40 PM'
  },
  {
    id: 'sig-07',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-althea-soriano',
    parentId: 'prof-parent-soriano',
    signatureName: 'Gng. Grace Soriano',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Grace Soriano</text></svg>',
    chaperoneVolunteered: false,
    emergencyPhone: '+63 918 554 3321',
    barangayAddress: 'Brgy. Daine I, Indang, Cavite',
    signedAt: '2026-09-16 05:10 PM'
  },
  {
    id: 'sig-08',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-johnpaul-reyes',
    parentId: 'prof-parent-reyes',
    signatureName: 'G. Danilo Reyes',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Danilo Reyes</text></svg>',
    chaperoneVolunteered: false,
    emergencyPhone: '+63 917 665 9988',
    barangayAddress: 'Brgy. Alulod, Indang, Cavite',
    signedAt: '2026-09-17 08:30 AM'
  },
  {
    id: 'sig-09',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-chloe-delosreyes',
    parentId: 'prof-parent-delosreyes',
    signatureName: 'Gng. Rowena Delos Reyes',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Rowena Delos Reyes</text></svg>',
    chaperoneVolunteered: true,
    emergencyPhone: '+63 928 332 1199',
    barangayAddress: 'Brgy. Daine II, Indang, Cavite',
    signedAt: '2026-09-17 01:20 PM'
  },
  {
    id: 'sig-10',
    slipId: 'slip-cavite-tour',
    studentId: 'stud-mark-castillo',
    parentId: 'prof-parent-castillo',
    signatureName: 'Gng. Maricel Castillo',
    signatureDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="160" height="40"><text x="10" y="25" font-family="cursive" font-size="18">Maricel Castillo</text></svg>',
    chaperoneVolunteered: false,
    emergencyPhone: '+63 919 778 4433',
    barangayAddress: 'Brgy. Mataas na Lupa, Indang, Cavite',
    signedAt: '2026-09-17 06:45 PM'
  }
];

export const INITIAL_INVITES: InviteToken[] = [
  {
    id: 'inv-1',
    token: 'CLAIM-PARENT-DAINE01',
    email: 'parent.villanueva@dainepta.org',
    role: 'parent',
    studentId: 'stud-sophia-villanueva',
    expiresAt: '2026-10-31'
  },
  {
    id: 'inv-2',
    token: 'CLAIM-TEACHER-DEPED4A',
    email: 'newteacher.indang@deped.gov.ph',
    role: 'teacher',
    classroomId: 'class-room-104',
    expiresAt: '2026-10-31'
  }
];
