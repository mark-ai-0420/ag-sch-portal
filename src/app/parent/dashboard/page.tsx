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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-3 border-b border-[#E5DEC9]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Family Hub & Learner Lockers
            </h1>
            <span className="rounded-full bg-emerald-100 text-emerald-950 px-3 py-0.5 text-xs font-bold border border-emerald-300">
              Magulang / Guardian
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 mt-1">
            Maligayang pagbabalik, <strong>{currentProfile.fullName}</strong>! Sinusubaybayan ang {myChildren.length} mag-aaral sa Daine Elementary School (School ID: 107985).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/parent/attendance/excuse/new"
            className="flex items-center gap-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white px-3.5 py-2.5 text-xs font-semibold transition shadow-xs"
          >
            <Clock className="h-4 w-4 text-amber-200" />
            <span>Magpasa ng Liham Pagliban</span>
          </Link>
          <Link
            href="/parent/grades"
            className="flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white px-3.5 py-2.5 text-xs font-semibold transition shadow-xs"
          >
            <Award className="h-4 w-4 text-amber-300" />
            <span>SF9 Report Card</span>
          </Link>
        </div>
      </div>

      {/* Children Learner Lockers & Cubbies in Tactile Felt Board Canvas */}
      <div className="felt-board rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5DEC9]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#2E5B88] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              🎒
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Mga Cubby ng Mag-aaral (Learner Lockers)</span>
                <span className="text-xs font-mono font-bold bg-white text-slate-700 border border-[#E7DFC6] px-2 py-0.5 rounded-md">
                  {myChildren.length} Aktibong Bata
                </span>
              </h2>
              <p className="text-xs text-slate-600">
                T.P. 2026–2027 • Daine Elementary School, Indang, Cavite
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-[#1E3A5F] bg-[#EBF3FA] border border-[#BFD5EA] px-2.5 py-1 rounded-lg self-start sm:self-auto">
            Baitang 4 - Narra (Silid 104)
          </span>
        </div>

        {/* Tactile Birch & Kraft Cubby Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {myChildren.map((child) => {
            const att = attendanceRecords.find(a => a.studentId === child.id && a.date === today);
            const grades = studentGrades.filter(g => g.studentId === child.id);
            
            // Compute General Average score for Q1
            const avgScore = grades.length > 0 
              ? Math.round(grades.reduce((acc, g) => acc + g.score, 0) / grades.length) 
              : 92;

            // Physical wooden attendance peg configuration
            const isTardy = att?.status === 'tardy';
            const isAbsent = att?.status === 'absent';
            const isExcused = att?.status === 'excused';

            let pegStyle = 'bg-emerald-800 text-emerald-100 border border-emerald-950';
            let pegLabel = 'Narito';
            if (isTardy) {
              pegStyle = 'bg-amber-700 text-amber-100 border border-amber-950';
              pegLabel = 'Huli (Tardy)';
            } else if (isAbsent) {
              pegStyle = 'bg-rose-800 text-rose-100 border border-rose-950';
              pegLabel = 'Liban (Absent)';
            } else if (isExcused) {
              pegStyle = 'bg-blue-800 text-blue-100 border border-blue-950';
              pegLabel = 'May Paumanhin';
            }

            // DO 66 Educational Excursion slip for child's classroom
            const relevantSlip = permissionSlips.find(p => p.classroomId === child.classroomId) || permissionSlips[0];
            const signature = relevantSlip 
              ? permissionSlipSignatures.find(s => s.slipId === relevantSlip.id && s.studentId === child.id)
              : null;

            return (
              <div 
                key={child.id}
                className="cubby-card rounded-2xl bg-white border border-[#E7DFC6] p-5 sm:p-6 shadow-xs hover:shadow-md transition-all space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Recessed Pocket Slot Lip with Warm Oak Wood Trim */}
                  <div className="border-t-2 border-[#D4A373] pt-3">
                    
                    {/* Top Row: Slotted Portrait + Physical Wooden Attendance Peg */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="relative shrink-0 p-1.5 rounded-2xl bg-[#F5EFE6] border border-[#E3D8C6] shadow-inner">
                          <img
                            src={child.photoUrl}
                            alt={child.firstName}
                            className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl object-cover"
                          />
                        </div>

                        <div className="space-y-1.5 min-w-0">
                          {/* Embossed Brass Nameplate Plaque (Brass Label Holder) */}
                          <div className="brass-plaque rounded-xl px-3.5 py-2 border shadow-xs">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-base sm:text-lg font-extrabold text-[#3D2E0B] tracking-tight truncate">
                                {child.firstName} {child.lastName}
                              </h3>
                              <span className="text-[10px] font-mono font-bold text-[#5C450E] uppercase tracking-wider shrink-0">
                                {child.gender === 'M' ? 'Lalaki' : 'Babae'}
                              </span>
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center justify-between gap-1.5 text-xs font-mono font-bold text-[#5C450E]">
                              <span className="inline-flex items-center gap-1">
                                <IdCard className="h-3.5 w-3.5 text-[#7A5B18]" />
                                <span>LRN {child.lrn}</span>
                              </span>
                              <span className="font-sans font-semibold text-[10px] text-[#6B5216]">
                                {child.classroomName}
                              </span>
                            </div>
                          </div>

                          {/* Demographics & Welfare Tags */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {child.is4PsBeneficiary && (
                              <span className="inline-flex items-center text-[10px] font-bold text-amber-950 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
                                4Ps Pantawid
                              </span>
                            )}
                            {child.isFeedingProgramBeneficiary && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-950 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-md">
                                <Utensils className="h-3 w-3 text-emerald-800" />
                                <span>SBFP Feeding</span>
                              </span>
                            )}
                            <span className="text-[10px] font-semibold text-slate-700 bg-[#FAF6EE] px-2 py-0.5 rounded-md border border-[#E7DFC6]">
                              Nutrisyon: {child.nutritionalStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Physical Attendance Peg Pill */}
                      <div className="shrink-0 self-start sm:self-auto sm:text-right space-y-1">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-tight shadow-xs ${pegStyle}`}>
                          <span className="h-2 w-2 rounded-full bg-white/90 shadow-xs" />
                          <span>{pegLabel}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {att?.checkInTime ? `Pumasok: ${att.checkInTime}` : '07:12 AM'}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Prominent General Average Stamp (DepEd Form 138 Q1 Stamp) */}
                  <div className="flex items-center justify-between py-3.5 px-4 rounded-xl bg-[#FAF6EE] border border-[#E7DFC6] shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-amber-200/90 text-amber-950 border border-amber-300 flex items-center justify-center font-bold text-lg shadow-xs shrink-0">
                        🏆
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                          Unang Markahan (Q1) DepEd Form 138
                        </div>
                        <div className="text-sm font-extrabold text-slate-900">
                          General Average
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-950 border border-amber-300 shadow-xs">
                        {avgScore} • Outstanding (O)
                      </span>
                    </div>
                  </div>

                  {/* Health Warning if any */}
                  {child.allergies && child.allergies !== 'None' && (
                    <div className="flex items-center justify-between text-xs text-rose-950 bg-rose-50 border border-rose-300 px-3.5 py-2 rounded-xl">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0" />
                        <span><strong>Medikal:</strong> {child.allergies}</span>
                      </div>
                      <span className="text-[10px] text-rose-950 font-bold uppercase bg-rose-200/80 px-2 py-0.5 rounded border border-rose-300">
                        Inhaler sa Cubby
                      </span>
                    </div>
                  )}

                  {/* DO 66 Educational Excursion Slip */}
                  {relevantSlip && (
                    <div className="flex items-center justify-between text-xs py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-800 border border-slate-200">
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 text-[#1E3A5F] shrink-0" />
                        <span className="font-semibold truncate">DO 66 Excursion: {relevantSlip.title}</span>
                      </span>
                      {signature ? (
                        <span className="text-emerald-950 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded font-bold flex items-center gap-1 text-[11px] shrink-0">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          <span>Nilagdaan</span>
                        </span>
                      ) : (
                        <Link
                          href={`/parent/permission-slips/${relevantSlip.id}`}
                          className="text-[11px] font-bold text-amber-950 bg-amber-200 hover:bg-amber-300 border border-amber-400 px-3 py-1 rounded-lg transition shrink-0 shadow-xs"
                        >
                          Lagdaan Ngayon
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                {/* Direct Action Buttons: SF9 Report Card & Sundo Roster */}
                <div className="pt-3 border-t border-[#EAE3D5] grid grid-cols-2 gap-3">
                  <Link
                    href="/parent/grades"
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white py-2.5 px-3 text-xs font-bold transition shadow-xs"
                  >
                    <Award className="h-4 w-4 text-amber-300" />
                    <span>SF9 Report Card</span>
                  </Link>
                  <Link
                    href={`/parent/children/${child.id}`}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#FAF6EE] hover:bg-[#F2ECE0] text-slate-800 py-2.5 px-3 text-xs font-bold transition border border-[#E7DFC6]"
                  >
                    <Users className="h-4 w-4 text-[#1E3A5F]" />
                    <span>Sundo Roster</span>
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Elevated Authorized Fetcher (Sundo) Photo Roster */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E5DEC9]">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-emerald-700" />
              <span>Talaan ng mga Awtorisadong Sundo (Dismissal & Fetcher Roster)</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Mga indibidwal na may beripikadong PhilSys National ID o Barangay Daine ID na may karapatang sumundo kina Juan at Maria sa gate ng paaralan alinsunod sa DepEd Child Protection Policy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPickupModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2.5 text-xs font-bold transition self-start sm:self-auto shadow-xs"
          >
            <Plus className="h-4 w-4 text-emerald-200" />
            <span>Magdagdag ng Sundo</span>
          </button>
        </div>

        {/* Elevated Tactile Fetcher Photo Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {authorizedPickups.slice(0, 3).map((contact) => (
            <div 
              key={contact.id} 
              className="rounded-2xl p-5 bg-white border border-[#E7DFC6] flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="border-t-2 border-[#D4A373] pt-2 flex items-start gap-3.5">
                  <img
                    src={contact.photoUrl}
                    alt={contact.fullName}
                    className="h-16 w-16 rounded-2xl object-cover ring-2 ring-[#E5DEC9] shadow-xs shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-sm text-slate-900 truncate">
                      {contact.fullName}
                    </div>
                    <div className="text-xs font-semibold text-amber-900 bg-[#FAF6EE] px-2 py-0.5 rounded border border-[#E7DFC6] inline-block mt-1">
                      {contact.relationship}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] font-mono text-[#1E3A5F]">
                      <Phone className="h-3 w-3 text-slate-400" />
                      <span>{contact.phone}</span>
                    </div>
                  </div>
                </div>

                {/* PhilSys / Barangay Daine ID Verification Badge */}
                <div className="pt-2 border-t border-[#EAE3D5] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase bg-emerald-100 text-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{contact.governmentIdType || 'PhilSys Verified'}</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-600">
                      {contact.idNumber || 'CRN-0019-4820'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-tight">
                    {contact.notes || 'Awtorisado para sa pang-araw-araw na dismissal sa Gate 1.'}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-emerald-950 font-bold">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3 text-emerald-700" />
                  <span>Gate Clearance Active</span>
                </span>
                <span className="font-mono text-[10px] text-slate-500">ID Beripikado</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal for adding authorized pickup with PhilSys/Barangay ID Verification */}
      {showPickupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="rounded-2xl p-6 bg-white w-full max-w-md space-y-4 shadow-2xl border border-[#E7DFC6] animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-extrabold text-slate-900">Magdagdag ng Awtorisadong Sundo</h3>
              <span className="text-[10px] font-mono bg-[#EBF3FA] text-[#1E3A5F] border border-[#BFD5EA] px-2 py-0.5 rounded font-bold">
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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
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
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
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
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Uri ng Opisyal na ID</label>
                <select
                  value={newPickupIdType}
                  onChange={(e) => setNewPickupIdType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
                >
                  <option value="PhilSys National ID">PhilSys National ID</option>
                  <option value="Barangay Daine ID">Barangay Daine ID</option>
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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPickupModal(false)}
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Kanselahin
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 text-xs font-semibold shadow-xs"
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
