'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  Users, 
  ShieldAlert, 
  Clock, 
  Plus, 
  Phone, 
  ChevronRight, 
  Award, 
  IdCard, 
  Utensils, 
  CheckCircle2, 
  FileText,
  Lock,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function ParentDashboardPage() {
  const { 
    currentProfile, 
    students, 
    authorizedPickups, 
    attendanceRecords, 
    permissionSlips, 
    permissionSlipSignatures, 
    studentGrades,
    addAuthorizedPickup
  } = usePortal();

  const [showPickupModal, setShowPickupModal] = useState(false);
  const [newPickupName, setNewPickupName] = useState('');
  const [newPickupRel, setNewPickupRel] = useState('');
  const [newPickupPhone, setNewPickupPhone] = useState('');
  const [newPickupIdType, setNewPickupIdType] = useState('PhilSys National ID');
  const [newPickupIdNumber, setNewPickupIdNumber] = useState('');

  // Parent Gng. Sarah Ramos-Santos' children: Juan (Grade 4 - Narra) and Maria (Grade 4 - Narra)
  const myChildren = students.filter(s => 
    s.id === 'stud-juan-santos' || 
    s.id === 'stud-maria-santos' || 
    s.lastName === 'Ramos-Santos'
  );
  const today = '2026-09-18';

  const handleAddPickup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPickupName.trim() || !newPickupPhone.trim()) {
      toast.error('Mangyaring punan ang pangalan at telepono ng sundo.');
      return;
    }
    addAuthorizedPickup(
      myChildren[0]?.id || 'stud-juan-santos', 
      newPickupName.trim(), 
      newPickupRel.trim() || 'Awtorisadong Sundo', 
      newPickupPhone.trim(), 
      'Idinagdag ng magulang sa parent hub para sa gate dismissal release.',
      newPickupIdType,
      newPickupIdNumber.trim() || 'Beripikado sa Gate'
    );
    toast.success(`Matagumpay na naidagdag si ${newPickupName} sa opisyal na talaan ng mga sundo!`);
    setShowPickupModal(false);
    setNewPickupName('');
    setNewPickupRel('');
    setNewPickupPhone('');
    setNewPickupIdNumber('');
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Welcome Masthead: Family Hub Context */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-3 border-b border-[#E2E1DC]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240] font-serif">
              Family Hub & Learner Lockers
            </h1>
            <span className="bg-[#F8F7F4] text-slate-800 border border-[#E2E1DC] text-xs font-semibold px-2.5 py-0.5 rounded-md">
              Magulang / Guardian
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 mt-1">
            Maligayang pagbabalik, <strong>{currentProfile.fullName}</strong>! Sinusubaybayan ang <span className="tabular-nums font-semibold">{myChildren.length}</span> mag-aaral sa {schoolConfig.schoolName} (School ID: <span className="tabular-nums">{schoolConfig.schoolId}</span>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/parent/attendance/excuse/new"
            className="flex items-center gap-1.5 rounded-md bg-white hover:bg-[#F8F7F4] text-slate-800 border border-[#E2E1DC] px-3.5 py-2 text-xs font-semibold transition"
          >
            <Clock className="h-4 w-4 text-slate-500" />
            <span>Magpasa ng Liham Pagliban</span>
          </Link>
          <Link
            href="/parent/grades"
            className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition"
          >
            <Award className="h-4 w-4 text-[#C29B38]" />
            <span>SF9 Report Card</span>
          </Link>
        </div>
      </div>

      {/* Children Learner Lockers Section */}
      <div className="bg-[#F8F7F4] border border-[#E2E1DC] rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E1DC]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-md bg-[#0B2240] text-white flex items-center justify-center font-bold text-sm">
              <Users className="h-4 w-4 text-[#C29B38]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B2240] font-serif tracking-tight flex items-center gap-2">
                <span>Mga Talaan ng Mag-aaral (Learner Lockers)</span>
                <span className="text-xs tabular-nums font-semibold bg-white text-slate-700 border border-[#E2E1DC] px-2 py-0.5 rounded-md">
                  {myChildren.length} Aktibong Mag-aaral
                </span>
              </h2>
              <p className="text-xs text-slate-600">
                T.P. {schoolConfig.schoolYear} &middot; {schoolConfig.schoolName}, {schoolConfig.municipality}, {schoolConfig.province}
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#0B2240] bg-white border border-[#E2E1DC] px-2.5 py-1 rounded-md self-start sm:self-auto">
            Baitang 4 - Narra (Silid 104)
          </span>
        </div>

        {/* Learner Lockers Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {myChildren.map((child) => {
            const att = attendanceRecords.find(a => a.studentId === child.id && a.date === today);
            const grades = studentGrades.filter(g => g.studentId === child.id);
            
            // Compute General Average score for Q1
            const avgScore = grades.length > 0 
              ? Math.round(grades.reduce((acc, g) => acc + g.score, 0) / grades.length) 
              : 92;

            // Institutional attendance badge configuration
            const isTardy = att?.status === 'tardy';
            const isAbsent = att?.status === 'absent';
            const isExcused = att?.status === 'excused';

            let dotColor = 'bg-emerald-600';
            let statusLabel = 'Narito (Present)';
            let statusTextColor = 'text-slate-800';

            if (isTardy) {
              dotColor = 'bg-amber-600';
              statusLabel = 'Huli (Tardy)';
              statusTextColor = 'text-slate-800';
            } else if (isAbsent) {
              dotColor = 'bg-rose-600';
              statusLabel = 'Liban (Absent)';
              statusTextColor = 'text-[#8A1C2B]';
            } else if (isExcused) {
              dotColor = 'bg-blue-600';
              statusLabel = 'May Paumanhin (Excused)';
              statusTextColor = 'text-[#1B365D]';
            }

            // DO 66 Educational Excursion slip for child's classroom
            const relevantSlip = permissionSlips.find(p => p.classroomId === child.classroomId) || permissionSlips[0];
            const signature = relevantSlip 
              ? permissionSlipSignatures.find(s => s.slipId === relevantSlip.id && s.studentId === child.id)
              : null;

            return (
              <div 
                key={child.id}
                className="rounded-xl bg-white border border-[#E2E1DC] p-5 shadow-xs transition hover:border-[#CBD5E1] space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Top Row: Slotted Portrait + Attendance Status */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative shrink-0 p-1 rounded-lg bg-[#F8F7F4] border border-[#E2E1DC]">
                        <img
                          src={child.photoUrl}
                          alt={child.firstName}
                          className="h-16 w-16 sm:h-20 sm:w-20 rounded-md object-cover"
                        />
                      </div>

                      <div className="space-y-1.5 min-w-0">
                        {/* Student Identification & LRN */}
                        <div className="rounded-lg px-3 py-2 bg-[#F8F7F4] border border-[#E2E1DC]">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-[#0B2240] tracking-tight truncate">
                              {child.firstName} {child.lastName}
                            </h3>
                            <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider shrink-0">
                              {child.gender === 'M' ? 'Lalaki' : 'Babae'}
                            </span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1.5 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <IdCard className="h-3.5 w-3.5 text-slate-500" />
                              <span className="tabular-nums">LRN {child.lrn}</span>
                            </span>
                            <span className="font-medium text-[11px] text-slate-600">
                              {child.classroomName}
                            </span>
                          </div>
                        </div>

                        {/* Demographics & Program Chips */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {child.is4PsBeneficiary && (
                            <span className="inline-flex items-center text-[11px] font-medium bg-[#F8F7F4] text-slate-700 border border-[#E2E1DC] px-2 py-0.5 rounded-md">
                              4Ps Pantawid
                            </span>
                          )}
                          {child.isFeedingProgramBeneficiary && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-[#F8F7F4] text-slate-700 border border-[#E2E1DC] px-2 py-0.5 rounded-md">
                              <Utensils className="h-3 w-3 text-slate-500" />
                              <span>SBFP Feeding</span>
                            </span>
                          )}
                          <span className="text-[11px] text-slate-700 bg-[#F8F7F4] px-2 py-0.5 rounded-md border border-[#E2E1DC]">
                            Nutrisyon: {child.nutritionalStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Attendance Status Badge with dot */}
                    <div className="shrink-0 self-start sm:self-auto sm:text-right space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F8F7F4] border border-[#E2E1DC]">
                        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                        <span className={statusTextColor}>{statusLabel}</span>
                      </div>
                      <div className="text-[11px] tabular-nums text-slate-500">
                        {att?.checkInTime ? `Pumasok: ${att.checkInTime}` : '07:12 AM'}
                      </div>
                    </div>
                  </div>

                  {/* General Average Institutional Card */}
                  <div className="flex items-center justify-between py-3 px-3.5 rounded-md bg-[#F8F7F4] border border-[#E2E1DC]">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-md bg-[#0B2240] text-white flex items-center justify-center font-bold text-sm shrink-0">
                        <Award className="h-4.5 w-4.5 text-[#C29B38]" />
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                          Unang Markahan (Q1) DepEd Form 138
                        </div>
                        <div className="text-sm font-bold text-[#0B2240]">
                          General Average
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-[#0B2240] border border-[#E2E1DC] tabular-nums">
                        <span>{avgScore}</span>
                        <span className="text-slate-400">&middot;</span>
                        <span>Outstanding (O)</span>
                      </span>
                    </div>
                  </div>

                  {/* Medical Alert */}
                  {child.allergies && child.allergies !== 'None' && (
                    <div className="flex items-center justify-between text-xs bg-[#FFFBF8] border border-[#E2E1DC] text-slate-800 px-3 py-2 rounded-md">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-[#C2410C] shrink-0" />
                        <span><strong>Medikal:</strong> {child.allergies}</span>
                      </div>
                      <span className="text-[10px] text-slate-700 font-semibold uppercase bg-white px-2 py-0.5 rounded border border-[#E2E1DC]">
                        Inhaler sa Talaan
                      </span>
                    </div>
                  )}

                  {/* DO 66 Educational Excursion Slip */}
                  {relevantSlip && (
                    <div className="flex items-center justify-between text-xs py-2 px-3 rounded-md bg-[#F8F7F4] text-slate-800 border border-[#E2E1DC]">
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 text-[#0B2240] shrink-0" />
                        <span className="font-semibold truncate">DO 66 Excursion: {relevantSlip.title}</span>
                      </span>
                      {signature ? (
                        <span className="bg-white text-slate-800 border border-[#E2E1DC] px-2 py-0.5 rounded font-semibold flex items-center gap-1.5 text-[11px] shrink-0">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Nilagdaan</span>
                        </span>
                      ) : (
                        <Link
                          href={`/parent/permission-slips/${relevantSlip.id}`}
                          className="text-[11px] font-semibold text-white bg-[#0B2240] hover:bg-[#1B365D] px-2.5 py-1 rounded-md transition shrink-0"
                        >
                          Lagdaan Ngayon
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {/* Direct Action Buttons: SF9 Report Card & Sundo Roster */}
                <div className="pt-3 border-t border-[#E2E1DC] grid grid-cols-2 gap-3">
                  <Link
                    href="/parent/grades"
                    className="flex items-center justify-center gap-2 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-2 px-3 text-xs font-semibold transition"
                  >
                    <Award className="h-4 w-4 text-[#C29B38]" />
                    <span>SF9 Report Card</span>
                  </Link>
                  <Link
                    href={`/parent/children/${child.id}`}
                    className="flex items-center justify-center gap-2 rounded-md bg-white hover:bg-[#F8F7F4] text-slate-800 py-2 px-3 text-xs font-semibold transition border border-[#E2E1DC]"
                  >
                    <Users className="h-4 w-4 text-slate-600" />
                    <span>Sundo Roster</span>
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Authorized Fetcher (Sundo) Photo Roster */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E2E1DC]">
          <div>
            <h2 className="text-lg font-bold text-[#0B2240] font-serif flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#0B2240]" />
              <span>Talaan ng mga Awtorisadong Sundo (Dismissal & Fetcher Roster)</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Mga indibidwal na may beripikadong PhilSys National ID o Barangay ID na may karapatang sumundo kina Juan at Maria sa gate ng paaralan alinsunod sa DepEd Child Protection Policy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPickupModal(true)}
            className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition self-start sm:self-auto"
          >
            <Plus className="h-4 w-4 text-[#C29B38]" />
            <span>Magdagdag ng Sundo</span>
          </button>
        </div>

        {/* Fetcher Photo Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {authorizedPickups.slice(0, 3).map((contact) => (
            <div 
              key={contact.id} 
              className="rounded-xl p-4 bg-white border border-[#E2E1DC] flex flex-col justify-between space-y-3 transition hover:border-[#CBD5E1]"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <img
                    src={contact.photoUrl}
                    alt={contact.fullName}
                    className="h-14 w-14 rounded-lg object-cover border border-[#E2E1DC] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#0B2240] truncate">
                      {contact.fullName}
                    </div>
                    <div className="text-xs font-medium text-slate-700 bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC] inline-block mt-1">
                      {contact.relationship}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] tabular-nums text-slate-600">
                      <Phone className="h-3 w-3 text-slate-400" />
                      <span>{contact.phone}</span>
                    </div>
                  </div>
                </div>

                {/* PhilSys / Barangay ID Verification Badge */}
                <div className="pt-2 border-t border-[#E2E1DC] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold bg-[#F8F7F4] text-slate-800 px-2 py-0.5 rounded border border-[#E2E1DC]">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      <span>PhilSys Beripikado</span>
                    </span>
                    <span className="text-[10px] tabular-nums text-slate-600">
                      {contact.idNumber || 'CRN-0019-4820'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-tight">
                    {contact.notes || 'Awtorisado para sa pang-araw-araw na dismissal sa Gate 1.'}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2E1DC] flex items-center justify-between text-[11px] text-slate-700 font-medium">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3 text-[#0B2240]" />
                  <span>Gate Clearance Aktibo</span>
                </span>
                <span className="tabular-nums text-[10px] text-slate-500">ID Beripikado</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal for adding authorized pickup with PhilSys/Barangay ID Verification */}
      {showPickupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="rounded-xl p-6 bg-white w-full max-w-md space-y-4 shadow-xl border border-[#E2E1DC] animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#E2E1DC] pb-2.5">
              <h3 className="text-base font-bold text-[#0B2240] font-serif">Magdagdag ng Awtorisadong Sundo</h3>
              <span className="text-[10px] bg-[#F8F7F4] text-slate-700 border border-[#E2E1DC] px-2 py-0.5 rounded font-semibold">
                DepEd Child Protection
              </span>
            </div>

            <p className="text-xs text-slate-600">
              Ang itatalang sundo ay kailangang magpakita ng opisyal na ID sa gate bago payagang umalis ang mag-aaral.
            </p>

            <form onSubmit={handleAddPickup} className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Buong Pangalan ng Sundo</label>
                <input
                  type="text"
                  required
                  value={newPickupName}
                  onChange={(e) => setNewPickupName(e.target.value)}
                  placeholder="Hal. Tiya Rosa Santos"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Relasyon sa Bata</label>
                  <input
                    type="text"
                    required
                    value={newPickupRel}
                    onChange={(e) => setNewPickupRel(e.target.value)}
                    placeholder="Hal. Tita / Lola / Tito"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Numero ng Telepono</label>
                  <input
                    type="tel"
                    required
                    value={newPickupPhone}
                    onChange={(e) => setNewPickupPhone(e.target.value)}
                    placeholder="+63 9..."
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Uri ng Opisyal na ID</label>
                <select
                  value={newPickupIdType}
                  onChange={(e) => setNewPickupIdType(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none bg-white"
                >
                  <option value="PhilSys National ID">PhilSys National ID</option>
                  <option value="Barangay ID">Barangay ID</option>
                  <option value="Senior Citizen OSCA ID">Senior Citizen OSCA ID</option>
                  <option value="Driver's License">Driver's License</option>
                  <option value="Voter's ID">Voter's ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Numero ng ID (Opsiyonal)</label>
                <input
                  type="text"
                  value={newPickupIdNumber}
                  onChange={(e) => setNewPickupIdNumber(e.target.value)}
                  placeholder="Hal. CRN-0019-XXXX-XXXX"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E2E1DC]">
                <button
                  type="button"
                  onClick={() => setShowPickupModal(false)}
                  className="rounded-md px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F8F7F4] border border-transparent"
                >
                  Kanselahin
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2 text-xs font-semibold transition"
                >
                  I-save ang Sundo Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
