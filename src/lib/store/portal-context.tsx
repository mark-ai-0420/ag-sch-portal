'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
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
  DepEdDescriptor,
  DepEdDescriptorCode
} from '@/types/database';
import {
  INITIAL_PROFILES,
  INITIAL_CLASSROOMS,
  INITIAL_STUDENTS,
  INITIAL_PICKUPS,
  INITIAL_EMERGENCY_CONTACTS,
  INITIAL_ATTENDANCE,
  INITIAL_EXCUSES,
  INITIAL_STANDARDS,
  INITIAL_GRADES,
  INITIAL_CORE_VALUES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_PERMISSION_SLIPS,
  INITIAL_SIGNATURES,
  INITIAL_INVITES,
  getDepEdDescriptor
} from './portal-store';
import { schoolConfig } from '@/config/school';
import {
  recordAttendanceAction,
  markAllPresentAction,
  submitExcuseAction,
  reconcileExcuseAction,
  getAttendanceRecordsAction,
  getAbsenceExcusesAction
} from '@/lib/actions/attendance';
import {
  saveGradeAction,
  saveCoreValuesAction,
  getStudentGradesAction,
  getCoreValueEvaluationsAction
} from '@/lib/actions/grades';

interface PortalContextType {
  currentProfile: Profile;
  availableProfiles: Profile[];
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  setCurrentProfile: React.Dispatch<React.SetStateAction<Profile>>;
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
  
  // Actions
  markAttendance: (studentId: string, classroomId: string, status: AttendanceStatus, notes?: string) => Promise<void> | void;
  markAllPresent: (classroomId: string) => Promise<void> | void;
  submitExcuse: (studentId: string, startDate: string, endDate: string, reason: AbsenceExcuse['reason'], notes: string, doctorNoteUrl?: string) => Promise<void> | void;
  reconcileExcuse: (excuseId: string, status: 'approved' | 'rejected', notes?: string) => Promise<void> | void;
  saveGrade: (studentId: string, standardId: string, quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4', score: number, remarks?: string) => Promise<void> | void;
  saveCoreValues: (studentId: string, quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4', values: { makaDiyos: CoreValueMarking; makatao: CoreValueMarking; makakalikasan: CoreValueMarking; makabansa: CoreValueMarking; remarks?: string }) => Promise<void> | void;
  sendMessage: (conversationId: string, content: string) => void;
  signPermissionSlip: (slipId: string, studentId: string, signatureName: string, signatureDataUrl: string, chaperoneVolunteered: boolean, emergencyPhone: string, barangayAddress?: string) => void;
  createInviteToken: (email: string, role: 'teacher' | 'parent', studentId?: string, classroomId?: string) => InviteToken;
  claimInviteToken: (token: string, fullName: string) => { success: boolean; message: string; profile?: Profile };
  createAnnouncement: (title: string, content: string, priority: Announcement['priority'], audience: Announcement['audience'], gradeLevel?: string, classroomId?: string) => void;
  createPermissionSlip: (slipData: Omit<PermissionSlip, 'id' | 'totalSigned'>) => PermissionSlip;
  addAuthorizedPickup: (studentId: string, fullName: string, relationship: string, phone: string, notes?: string, governmentIdType?: string, idNumber?: string) => void;
  resetToDemo: () => void;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

const STORAGE_KEY = 'daine_elementary_portal_state_v3';

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [currentProfile, setCurrentProfile] = useState<Profile>(INITIAL_PROFILES[0]); // Gng. Santos (teacher) default
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [classrooms, setClassrooms] = useState<Classroom[]>(INITIAL_CLASSROOMS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [authorizedPickups, setAuthorizedPickups] = useState<AuthorizedPickup[]>(INITIAL_PICKUPS);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(INITIAL_EMERGENCY_CONTACTS);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [absenceExcuses, setAbsenceExcuses] = useState<AbsenceExcuse[]>(INITIAL_EXCUSES);
  const [academicStandards, setAcademicStandards] = useState<AcademicStandard[]>(INITIAL_STANDARDS);
  const [studentGrades, setStudentGrades] = useState<StudentGrade[]>(INITIAL_GRADES);
  const [coreValueEvaluations, setCoreValueEvaluations] = useState<CoreValueEvaluation[]>(INITIAL_CORE_VALUES);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [permissionSlips, setPermissionSlips] = useState<PermissionSlip[]>(INITIAL_PERMISSION_SLIPS);
  const [permissionSlipSignatures, setPermissionSlipSignatures] = useState<PermissionSlipSignature[]>(INITIAL_SIGNATURES);
  const [inviteTokens, setInviteTokens] = useState<InviteToken[]>(INITIAL_INVITES);
  const [hydrated, setHydrated] = useState(false);

  // Sync authenticated session from Supabase / server session
  const refreshSession = async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.profile) {
          setCurrentProfile(data.profile);
          setIsAuthenticated(true);
          return;
        }
      }
      setIsAuthenticated(false);
    } catch {
      // Offline / fallback
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  // Hydrate additional local state from localStorage if available
  useEffect(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.attendanceRecords) setAttendanceRecords(parsed.attendanceRecords);
        if (parsed.absenceExcuses) setAbsenceExcuses(parsed.absenceExcuses);
        if (parsed.studentGrades) setStudentGrades(parsed.studentGrades);
        if (parsed.coreValueEvaluations) setCoreValueEvaluations(parsed.coreValueEvaluations);
        if (parsed.messages) setMessages(parsed.messages);
        if (parsed.permissionSlipSignatures) setPermissionSlipSignatures(parsed.permissionSlipSignatures);
        if (parsed.inviteTokens) setInviteTokens(parsed.inviteTokens);
        if (parsed.authorizedPickups) setAuthorizedPickups(parsed.authorizedPickups);
        if (parsed.announcements) setAnnouncements(parsed.announcements);
      }
    } catch {
      // Fall back to initial memory state
    }
    setHydrated(true);
  }, []);

  // Sync to localStorage (without hijacking user profile)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        attendanceRecords,
        absenceExcuses,
        studentGrades,
        coreValueEvaluations,
        messages,
        permissionSlipSignatures,
        inviteTokens,
        authorizedPickups,
        announcements
      }));
    } catch {
      // Ignore storage write quota limits
    }
  }, [hydrated, attendanceRecords, absenceExcuses, studentGrades, coreValueEvaluations, messages, permissionSlipSignatures, inviteTokens, authorizedPickups, announcements]);

  // Graceful server synchronization: preserves server-persisted state across browser reloads
  useEffect(() => {
    let isMounted = true;
    const syncFromServer = async () => {
      try {
        const [attRes, excRes, grdRes, cvRes] = await Promise.allSettled([
          getAttendanceRecordsAction(),
          getAbsenceExcusesAction(),
          getStudentGradesAction(),
          getCoreValueEvaluationsAction(),
        ]);

        if (!isMounted) return;

        if (attRes.status === 'fulfilled' && attRes.value.success && attRes.value.data?.length) {
          const serverRecords = attRes.value.data;
          setAttendanceRecords((prev) => {
            const map = new Map(prev.map((a) => [`${a.studentId}-${a.date}`, a]));
            serverRecords.forEach((sr) => map.set(`${sr.studentId}-${sr.date}`, sr));
            return Array.from(map.values());
          });
        }

        if (excRes.status === 'fulfilled' && excRes.value.success && excRes.value.data?.length) {
          const serverExcuses = excRes.value.data;
          setAbsenceExcuses((prev) => {
            const map = new Map(prev.map((e) => [e.id, e]));
            serverExcuses.forEach((se) => map.set(se.id, se));
            return Array.from(map.values());
          });
        }

        if (grdRes.status === 'fulfilled' && grdRes.value.success && grdRes.value.data?.length) {
          const serverGrades = grdRes.value.data;
          setStudentGrades((prev) => {
            const map = new Map(prev.map((g) => [`${g.studentId}-${g.standardId}-${g.quarter}`, g]));
            serverGrades.forEach((sg) => map.set(`${sg.studentId}-${sg.standardId}-${sg.quarter}`, sg));
            return Array.from(map.values());
          });
        }

        if (cvRes.status === 'fulfilled' && cvRes.value.success && cvRes.value.data?.length) {
          const serverCV = cvRes.value.data;
          setCoreValueEvaluations((prev) => {
            const map = new Map(prev.map((c) => [`${c.studentId}-${c.quarter}`, c]));
            serverCV.forEach((sc) => map.set(`${sc.studentId}-${sc.quarter}`, sc));
            return Array.from(map.values());
          });
        }
      } catch (err) {
        console.warn('[portal-context:syncFromServer] Graceful server synchronization:', err);
      }
    };

    syncFromServer();
    return () => {
      isMounted = false;
    };
  }, []);

  const markAttendance = async (
    studentId: string, 
    classroomId: string, 
    status: AttendanceStatus, 
    notes?: string
  ) => {
    const today = '2026-09-18';
    const tempId = `att-${Date.now()}-${studentId}`;

    // 1. Tactile optimistic update
    setAttendanceRecords((prev) => {
      const existingIdx = prev.findIndex((a) => a.studentId === studentId && a.date === today);
      const newRecord: AttendanceRecord = {
        id: existingIdx >= 0 ? prev[existingIdx].id : tempId,
        studentId,
        classroomId,
        date: today,
        status,
        recordedBy: currentProfile.fullName,
        notes: notes !== undefined ? notes : (existingIdx >= 0 ? prev[existingIdx].notes : undefined),
        checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = newRecord;
        return next;
      }
      return [...prev, newRecord];
    });

    // 2. Server Action persistence
    try {
      const res = await recordAttendanceAction(studentId, classroomId, status, notes);
      if (res.success && res.data) {
        setAttendanceRecords((prev) =>
          prev.map((a) =>
            a.id === tempId || (a.studentId === studentId && a.date === today) ? res.data! : a
          )
        );
      }
    } catch (err) {
      console.error('[portal-context:markAttendance] Server action failed:', err);
    }
  };

  const markAllPresent = async (classroomId: string) => {
    const today = '2026-09-18';
    const classStudents = students.filter((s) => s.classroomId === classroomId);

    // 1. Tactile optimistic update
    setAttendanceRecords((prev) => {
      const updated = [...prev];
      classStudents.forEach((st) => {
        const idx = updated.findIndex((a) => a.studentId === st.id && a.date === today);
        if (idx >= 0) {
          if (updated[idx].status !== 'excused') {
            updated[idx] = { ...updated[idx], status: 'present' };
          }
        } else {
          updated.push({
            id: `att-${Date.now()}-${st.id}`,
            studentId: st.id,
            classroomId,
            date: today,
            status: 'present',
            recordedBy: currentProfile.fullName,
            checkInTime: '07:15 AM',
          });
        }
      });
      return updated;
    });

    // 2. Server Action persistence
    try {
      const res = await markAllPresentAction(classroomId, today);
      if (res.success && res.data?.records) {
        const serverRecords = res.data.records;
        setAttendanceRecords((prev) => {
          const map = new Map(prev.map((r) => [`${r.studentId}-${r.date}`, r]));
          serverRecords.forEach((sr) => map.set(`${sr.studentId}-${sr.date}`, sr));
          return Array.from(map.values());
        });
      }
    } catch (err) {
      console.error('[portal-context:markAllPresent] Server action failed:', err);
    }
  };

  const submitExcuse = async (
    studentId: string, 
    startDate: string, 
    endDate: string, 
    reason: AbsenceExcuse['reason'], 
    notes: string, 
    doctorNoteUrl?: string
  ) => {
    const st = students.find((s) => s.id === studentId);
    const tempId = `excuse-${Date.now()}`;
    const newExcuse: AbsenceExcuse = {
      id: tempId,
      studentId,
      studentName: st ? `${st.firstName} ${st.lastName}` : 'Mag-aaral',
      lrn: st?.lrn || '',
      parentId: currentProfile.id,
      parentName: currentProfile.fullName,
      startDate,
      endDate,
      reason,
      notes,
      doctorNoteUrl,
      status: 'pending',
      createdAt: new Date().toLocaleString(),
    };

    // 1. Tactile optimistic update
    setAbsenceExcuses((prev) => [newExcuse, ...prev]);

    // 2. Server Action persistence
    try {
      const res = await submitExcuseAction(studentId, startDate, endDate, reason, notes, doctorNoteUrl);
      if (res.success && res.data) {
        setAbsenceExcuses((prev) => prev.map((ex) => (ex.id === tempId ? res.data! : ex)));
      }
    } catch (err) {
      console.error('[portal-context:submitExcuse] Server action failed:', err);
    }
  };

  const reconcileExcuse = async (
    excuseId: string, 
    status: 'approved' | 'rejected', 
    notes?: string
  ) => {
    // 1. Tactile optimistic update
    setAbsenceExcuses((prev) =>
      prev.map((ex) => {
        if (ex.id !== excuseId) return ex;
        return {
          ...ex,
          status,
          reviewedBy: currentProfile.fullName,
          reviewedAt: new Date().toLocaleString(),
          reconciliationNotes:
            notes ||
            (status === 'approved'
              ? 'Pinagtibay ang paumanhin ng pamunuan ng paaralan.'
              : 'Hindi pinagtibay ang isinumiteng paumanhin.'),
        };
      })
    );

    // If approved, update attendance status to excused immediately
    if (status === 'approved') {
      const targetExcuse = absenceExcuses.find((e) => e.id === excuseId);
      if (targetExcuse) {
        setAttendanceRecords((prev) => {
          const existing = prev.find(
            (a) => a.studentId === targetExcuse.studentId && a.date === targetExcuse.startDate
          );
          if (existing) {
            return prev.map((a) =>
              a.id === existing.id
                ? { ...a, status: 'excused', notes: `Pinahintulutan: ${targetExcuse.reason}` }
                : a
            );
          }
          const st = students.find((s) => s.id === targetExcuse.studentId);
          return [
            ...prev,
            {
              id: `att-exc-${Date.now()}`,
              studentId: targetExcuse.studentId,
              classroomId: st?.classroomId || 'class-room-104',
              date: targetExcuse.startDate,
              status: 'excused',
              recordedBy: currentProfile.fullName,
              notes: `Opisyal na paumanhin mula sa magulang: ${targetExcuse.reason}`,
            },
          ];
        });
      }
    }

    // 2. Server Action persistence
    try {
      const res = await reconcileExcuseAction(excuseId, status, notes);
      if (res.success && res.data) {
        setAbsenceExcuses((prev) =>
          prev.map((ex) => (ex.id === excuseId ? res.data!.excuse : ex))
        );
        if (res.data.updatedAttendanceRecord) {
          const rec = res.data.updatedAttendanceRecord;
          setAttendanceRecords((prev) => {
            const idx = prev.findIndex(
              (a) =>
                (a.studentId === rec.studentId && a.date === rec.date) || a.id === rec.id
            );
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = rec;
              return next;
            }
            return [...prev, rec];
          });
        }
      }
    } catch (err) {
      console.error('[portal-context:reconcileExcuse] Server action failed:', err);
    }
  };

  const saveGrade = async (
    studentId: string, 
    standardId: string, 
    quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4', 
    score: number, 
    remarks?: string
  ) => {
    const std = academicStandards.find((s) => s.id === standardId);
    const { descriptor, code, passed } = getDepEdDescriptor(score);
    const tempId = `grd-${Date.now()}-${studentId}-${standardId}`;

    const gradeEntry: StudentGrade = {
      id: tempId,
      studentId,
      standardId,
      standardCode: std?.code || '',
      standardTitle: std?.title || '',
      subject: std?.subject || 'Filipino',
      domain: std?.domain || '',
      quarter,
      score,
      descriptor,
      descriptorCode: code,
      passed,
      developmentalRemarks: remarks,
      updatedAt: '2026-09-18',
    };

    // 1. Tactile optimistic update
    setStudentGrades((prev) => {
      const existingIdx = prev.findIndex(
        (g) => g.studentId === studentId && g.standardId === standardId && g.quarter === quarter
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = { ...gradeEntry, id: prev[existingIdx].id };
        return next;
      }
      return [...prev, gradeEntry];
    });

    // 2. Server Action persistence
    try {
      const res = await saveGradeAction(studentId, standardId, quarter, score, remarks);
      if (res.success && res.data) {
        setStudentGrades((prev) =>
          prev.map((g) =>
            g.studentId === studentId && g.standardId === standardId && g.quarter === quarter
              ? res.data!
              : g
          )
        );
      }
    } catch (err) {
      console.error('[portal-context:saveGrade] Server action failed:', err);
    }
  };

  const saveCoreValues = async (
    studentId: string,
    quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4',
    values: {
      makaDiyos: CoreValueMarking;
      makatao: CoreValueMarking;
      makakalikasan: CoreValueMarking;
      makabansa: CoreValueMarking;
      remarks?: string;
    }
  ) => {
    const tempId = `cv-${Date.now()}-${studentId}`;
    const entry: CoreValueEvaluation = {
      id: tempId,
      studentId,
      quarter,
      makaDiyos: values.makaDiyos,
      makatao: values.makatao,
      makakalikasan: values.makakalikasan,
      makabansa: values.makabansa,
      remarks: values.remarks,
    };

    // 1. Tactile optimistic update
    setCoreValueEvaluations((prev) => {
      const existingIdx = prev.findIndex(
        (cv) => cv.studentId === studentId && cv.quarter === quarter
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = { ...entry, id: prev[existingIdx].id };
        return next;
      }
      return [...prev, entry];
    });

    // 2. Server Action persistence
    try {
      const res = await saveCoreValuesAction(studentId, quarter, values);
      if (res.success && res.data) {
        setCoreValueEvaluations((prev) =>
          prev.map((cv) =>
            cv.studentId === studentId && cv.quarter === quarter ? res.data! : cv
          )
        );
      }
    } catch (err) {
      console.error('[portal-context:saveCoreValues] Server action failed:', err);
    }
  };

  const sendMessage = (conversationId: string, content: string) => {
    // Determine if current time falls within Teacher Quiet Hours (5:00 PM - 7:30 AM)
    const now = new Date();
    const currentHour = now.getHours();
    const isQuiet = currentHour >= 17 || currentHour < 7 || (currentHour === 7 && now.getMinutes() < 30);

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: currentProfile.id,
      senderName: currentProfile.fullName,
      senderRole: currentProfile.role,
      content,
      sentDuringQuietHours: isQuiet,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setConversations(prev => prev.map(c => {
      if (c.id !== conversationId) return c;
      return {
        ...c,
        lastMessage: content,
        lastMessageAt: 'Just now'
      };
    }));
  };

  const signPermissionSlip = (
    slipId: string, 
    studentId: string, 
    signatureName: string, 
    signatureDataUrl: string, 
    chaperoneVolunteered: boolean, 
    emergencyPhone: string,
    barangayAddress?: string
  ) => {
    const newSignature: PermissionSlipSignature = {
      id: `sig-${Date.now()}`,
      slipId,
      studentId,
      parentId: currentProfile.id,
      signatureName,
      signatureDataUrl,
      chaperoneVolunteered,
      emergencyPhone,
      barangayAddress: barangayAddress || `Brgy. Central, ${schoolConfig.municipality}, ${schoolConfig.province}`,
      signedAt: new Date().toLocaleString()
    };
    setPermissionSlipSignatures(prev => {
      const filtered = prev.filter(s => !(s.slipId === slipId && s.studentId === studentId));
      return [...filtered, newSignature];
    });
    setPermissionSlips(prev => prev.map(slip => {
      if (slip.id !== slipId) return slip;
      return {
        ...slip,
        totalSigned: slip.totalSigned + 1
      };
    }));
  };

  const createInviteToken = (email: string, role: 'teacher' | 'parent', studentId?: string, classroomId?: string): InviteToken => {
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const tokenStr = `CLAIM-${role.toUpperCase()}-${randomCode}`;
    const tokenObj: InviteToken = {
      id: `inv-${Date.now()}`,
      token: tokenStr,
      email,
      role,
      studentId,
      classroomId,
      expiresAt: '2026-10-31'
    };
    setInviteTokens(prev => [tokenObj, ...prev]);
    return tokenObj;
  };

  const claimInviteToken = (token: string, fullName: string) => {
    const matched = inviteTokens.find(t => t.token.toUpperCase() === token.trim().toUpperCase() && !t.claimedAt);
    if (!matched) {
      return { success: false, message: 'Invalid or already claimed invitation token.' };
    }
    const newProfile: Profile = {
      id: `prof-${Date.now()}`,
      role: matched.role,
      fullName,
      email: matched.email,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      title: matched.role === 'teacher' ? 'Assigned Faculty' : 'Registered Parent Guardian',
      assignedClassroomId: matched.classroomId
    };
    setInviteTokens(prev => prev.map(t => t.id === matched.id ? { ...t, claimedAt: new Date().toLocaleString() } : t));
    setCurrentProfile(newProfile);
    return { success: true, message: `Malugod na pagdating sa ${schoolConfig.schoolName}, ${fullName}! Nakakabit na ang iyong account.`, profile: newProfile };
  };

  const createAnnouncement = (
    title: string, 
    content: string, 
    priority: Announcement['priority'], 
    audience: Announcement['audience'], 
    gradeLevel?: string, 
    classroomId?: string
  ) => {
    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      content,
      priority,
      audience,
      gradeLevel,
      classroomId,
      authorName: currentProfile.fullName,
      createdAt: '2026-09-18'
    };
    setAnnouncements(prev => [newAnn, ...prev]);
  };

  const addAuthorizedPickup = (
    studentId: string, 
    fullName: string, 
    relationship: string, 
    phone: string, 
    notes?: string,
    governmentIdType?: string,
    idNumber?: string
  ) => {
    const newPickup: AuthorizedPickup = {
      id: `pick-${Date.now()}`,
      studentId,
      fullName,
      relationship,
      phone,
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      isAuthorized: true,
      governmentIdType: governmentIdType || 'PhilSys National ID / Barangay ID',
      idNumber: idNumber || 'CRN-2026-0192',
      notes: notes || 'Verified emergency contact and authorized dismissal pickup.'
    };
    setAuthorizedPickups(prev => [...prev, newPickup]);
  };

  const createPermissionSlip = (slipData: Omit<PermissionSlip, 'id' | 'totalSigned'>): PermissionSlip => {
    const newSlip: PermissionSlip = {
      ...slipData,
      id: `slip-${Date.now()}`,
      totalSigned: 0,
    };
    setPermissionSlips(prev => [newSlip, ...prev]);
    return newSlip;
  };

  const resetToDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentProfile(INITIAL_PROFILES[0]);
    setClassrooms(INITIAL_CLASSROOMS);
    setStudents(INITIAL_STUDENTS);
    setAuthorizedPickups(INITIAL_PICKUPS);
    setEmergencyContacts(INITIAL_EMERGENCY_CONTACTS);
    setAttendanceRecords(INITIAL_ATTENDANCE);
    setAbsenceExcuses(INITIAL_EXCUSES);
    setAcademicStandards(INITIAL_STANDARDS);
    setStudentGrades(INITIAL_GRADES);
    setCoreValueEvaluations(INITIAL_CORE_VALUES);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setConversations(INITIAL_CONVERSATIONS);
    setMessages(INITIAL_MESSAGES);
    setPermissionSlips(INITIAL_PERMISSION_SLIPS);
    setPermissionSlipSignatures(INITIAL_SIGNATURES);
    setInviteTokens(INITIAL_INVITES);
  };

  return (
    <PortalContext.Provider
      value={{
        currentProfile,
        availableProfiles: INITIAL_PROFILES,
        isAuthenticated,
        refreshSession,
        setCurrentProfile,
        classrooms,
        students,
        authorizedPickups,
        emergencyContacts,
        attendanceRecords,
        absenceExcuses,
        academicStandards,
        studentGrades,
        coreValueEvaluations,
        announcements,
        conversations,
        messages,
        permissionSlips,
        permissionSlipSignatures,
        inviteTokens,
        markAttendance,
        markAllPresent,
        submitExcuse,
        reconcileExcuse,
        saveGrade,
        saveCoreValues,
        sendMessage,
        signPermissionSlip,
        createInviteToken,
        claimInviteToken,
        createAnnouncement,
        createPermissionSlip,
        addAuthorizedPickup,
        resetToDemo
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
