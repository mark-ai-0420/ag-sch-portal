'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  Users, 
  ShieldAlert, 
  Heart, 
  Phone, 
  Calendar, 
  ArrowLeft, 
  CheckCircle2, 
  Plus, 
  FileText,
  Clock,
  IdCard,
  Utensils,
  MapPin,
  Building,
  HeartPulse,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

// Ownership map: which parent profile IDs own which student IDs
const PARENT_OWNERSHIP: Record<string, string[]> = {
  'prof-parent-sarah': ['stud-juan-santos', 'stud-maria-santos', 'stud-juan-ramos', 'stud-maria-ramos'],
  'prof-parent-miller': ['stud-ethan-miller'],
};

export default function StudentChildDetailPage() {
  const params = useParams();
  const studentId = params.id as string;
  const { students, authorizedPickups, emergencyContacts, addAuthorizedPickup, currentProfile } = usePortal();

  // Resolve the actual student ID (handle ramos/santos aliases)
  const resolvedId = 
    studentId === 'stud-juan-ramos' ? 'stud-juan-santos' :
    studentId === 'stud-maria-ramos' ? 'stud-maria-santos' :
    studentId;

  // Find the student without silent fallback
  const requestedStudent = students.find(s => s.id === resolvedId);

  // Verify parental authorization (RA 10173)
  const isAdmin = currentProfile.role === 'admin';
  const isAuthorizedParent = isAdmin || (
    currentProfile.role === 'parent' &&
    (PARENT_OWNERSHIP[currentProfile.id]?.includes(resolvedId) ||
     requestedStudent?.guardianName === currentProfile.fullName)
  );

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [rel, setRel] = useState('');
  const [phone, setPhone] = useState('');
  const [idType, setIdType] = useState('PhilSys National ID');
  const [idNumber, setIdNumber] = useState('');

  // 404: student not found
  if (!requestedStudent) {
    return (
      <div className="max-w-md mx-auto mt-12 space-y-4 text-center p-8 bg-white border border-[#E2E1DC] rounded-xl shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] text-slate-600 mx-auto">
          <FileText className="h-6 w-6 text-[#0B2240]" />
        </div>
        <h2 className="text-base sm:text-lg font-serif font-bold text-[#0B2240]">
          Hindi Natagpuan ang Mag-aaral (404)
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          Walang rekord ng mag-aaral para sa ID na ito sa opisyal na talaan ng {schoolConfig.schoolName}.
        </p>
        <Link
          href="/parent/dashboard"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-xs font-semibold transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Family Hub</span>
        </Link>
      </div>
    );
  }

  // 403: unauthorized parent attempting to view another parent's child
  if (!isAuthorizedParent) {
    return (
      <div className="max-w-lg mx-auto mt-12 p-8 bg-white border border-[#E2E1DC] rounded-xl shadow-xs space-y-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] mx-auto">
          <Lock className="h-6 w-6 text-[#8A1C2B]" />
        </div>
        <h2 className="text-base sm:text-lg font-serif font-bold text-[#0B2240]">
          Walang Pahintulot (403 Forbidden)
        </h2>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          Ang pagtitipon, paggamit, o paglalantad ng personal na impormasyon ng ibang mag-aaral - 
          kabilang ang 12-digit LRN, nutritional status, 4Ps classification, at listahan ng sundo - 
          ay mahigpit na ipinagbabawal sa ilalim ng{' '}
          <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong>{' '}
          at ng DepEd Child Protection Policy (DO 40, s. 2012).
        </p>
        <p className="text-xs text-slate-600 bg-[#F8F7F4] border border-[#E2E1DC] rounded-md px-4 py-2.5">
          Maaari lamang tingnan ng magulang o tagapag-alaga ang rekord ng kanilang sariling anak na nakalista 
          sa opisyal na Family Hub ng {schoolConfig.schoolName}.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
          <Link
            href="/parent/dashboard"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-4 py-2.5 text-xs font-semibold transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Bumalik sa Aking mga Anak</span>
          </Link>
        </div>
      </div>
    );
  }

  const student = requestedStudent;
  const pickups = authorizedPickups.filter(p => p.studentId === student.id);
  const contacts = emergencyContacts.filter(c => c.studentId === student.id).sort((a, b) => a.priorityOrder - b.priorityOrder);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      toast.error('Mangyaring punan ang pangalan at telepono.');
      return;
    }
    addAuthorizedPickup(
      student.id, 
      name, 
      rel || 'Awtorisadong Sundo', 
      phone, 
      'Idinagdag ng magulang sa parent hub.',
      idType,
      idNumber
    );
    toast.success(`Naidagdag si ${name} bilang awtorisadong sundo para kay ${student.firstName}!`);
    setShowModal(false);
    setName('');
    setRel('');
    setPhone('');
    setIdNumber('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar Navigation & Sibling Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E1DC]">
        <Link 
          href="/parent/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#0B2240] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Family Hub</span>
        </Link>

        {/* Quick Sibling Switcher - segmented control adhering to DESIGN.md */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-600 font-medium">Mag-aaral:</span>
          <div 
            role="tablist" 
            aria-label="Piliin ang Mag-aaral" 
            className="inline-flex rounded-md border border-[#D6D3CB] bg-white divide-x divide-[#D6D3CB] overflow-hidden"
          >
            <Link
              href="/parent/children/stud-juan-santos"
              role="tab"
              aria-selected={student.id === 'stud-juan-santos'}
              className={`px-3 py-1.5 text-xs font-semibold transition ${
                student.id === 'stud-juan-santos' 
                  ? 'bg-[#0B2240] text-white' 
                  : 'text-slate-700 hover:bg-[#F8F7F4]'
              }`}
            >
              Juan (Gr. 4)
            </Link>
            <Link
              href="/parent/children/stud-maria-santos"
              role="tab"
              aria-selected={student.id === 'stud-maria-santos'}
              className={`px-3 py-1.5 text-xs font-semibold transition ${
                student.id === 'stud-maria-santos' 
                  ? 'bg-[#0B2240] text-white' 
                  : 'text-slate-700 hover:bg-[#F8F7F4]'
              }`}
            >
              Maria (Gr. 1)
            </Link>
          </div>
        </div>
      </div>

      {/* SECTION 1: Learner Information & Nutritional Status (DepEd Form 8) */}
      <section className="rounded-xl border border-[#E2E1DC] bg-white p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E1DC]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B2240] text-white shadow-xs">
              <IdCard className="h-4 w-4 text-[#C29B38]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#0B2240] tracking-tight">
                1. Impormasyon ng Mag-aaral at Kalagayang Nutrisyunal
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                DepEd School Form 1 (SF1) Masterlist & Form 8 Health Profile &middot; T.P. 2026-2027
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Identity */}
          <div className="space-y-3 bg-[#F8F7F4] border border-[#E2E1DC] rounded-lg p-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Buong Pangalan</p>
              <p className="text-base font-bold text-[#0B2240]">{student.firstName} {student.lastName}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">12-Digit LRN (DepEd Learner Reference No.)</p>
              <p className="text-sm font-semibold tabular-nums text-[#0B2240]">LRN {student.lrn}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Kasarian / Petsa ng Kapanganakan</p>
              <p className="text-xs sm:text-sm text-slate-700">
                {student.gender === 'M' ? 'Lalaki' : 'Babae'} &middot; <span className="tabular-nums">{student.dob}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pangkat at Baitang</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-800">{student.classroomName}</p>
            </div>
          </div>

          {/* Health & Status Chips */}
          <div className="space-y-3 bg-[#F8F7F4] border border-[#E2E1DC] rounded-lg p-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Nutritional Status (DepEd Form 8 / SBFP)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-[#E2E1DC] text-slate-800">
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    student.nutritionalStatus === 'Normal' ? 'bg-emerald-600' :
                    student.nutritionalStatus === 'Overweight' ? 'bg-amber-600' :
                    'bg-[#8A1C2B]'
                  }`} />
                  <span>{student.nutritionalStatus}</span>
                </span>
                {student.is4PsBeneficiary && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-[#E2E1DC] text-slate-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0B2240]" />
                    <span>4Ps Beneficiary</span>
                  </span>
                )}
                {student.isFeedingProgramBeneficiary && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-[#E2E1DC] text-slate-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1B365D]" />
                    <span>SBFP Feeding Recipient</span>
                  </span>
                )}
              </div>
            </div>

            {student.medicalNotes && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Medikal na Tala</p>
                <p className="text-xs text-slate-800 bg-white border border-[#E2E1DC] rounded-md px-3 py-2">
                  {student.medicalNotes}
                </p>
              </div>
            )}

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Rehistradong Tagapag-alaga</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-800">{student.guardianName}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Emergency Contacts Table */}
      <section className="rounded-xl border border-[#E2E1DC] bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-[#E2E1DC]">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B2240] text-white shadow-xs">
            <Heart className="h-4 w-4 text-[#C29B38]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-serif font-bold text-[#0B2240] tracking-tight">
              2. Pang-emergency na Kontak (Emergency Contacts)
            </h2>
            <p className="text-xs text-slate-600 font-medium">Nakaayos ayon sa priyoridad ng pagtawag</p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-[#E2E1DC]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8F7F4] text-slate-700 font-semibold border-b border-[#E2E1DC]">
                <th className="px-4 py-3 border-r border-[#E2E1DC] w-20">Priyoridad</th>
                <th className="px-4 py-3 border-r border-[#E2E1DC]">Buong Pangalan</th>
                <th className="px-4 py-3 border-r border-[#E2E1DC]">Relasyon</th>
                <th className="px-4 py-3 text-right">Telepono</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E1DC]">
              {contacts.map((c) => (
                <tr key={c.id} className="hover:bg-[#FBFBFA] transition">
                  <td className="px-4 py-3 border-r border-[#E2E1DC] text-slate-600 font-medium tabular-nums">
                    #{c.priorityOrder}
                  </td>
                  <td className="px-4 py-3 border-r border-[#E2E1DC] font-semibold text-slate-900">
                    {c.fullName}
                  </td>
                  <td className="px-4 py-3 border-r border-[#E2E1DC] text-slate-600">
                    {c.relationship}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums text-[#1B365D] hover:text-[#0B2240] hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      <span>{c.phone}</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3: Authorized Fetchers (Sundo Roster) */}
      <section className="rounded-xl border border-[#E2E1DC] bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E1DC]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B2240] text-white shadow-xs">
              <Users className="h-4 w-4 text-[#C29B38]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-[#0B2240] tracking-tight">
                3. Awtorisadong Sundo (Fetcher Roster)
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Beripikadong Talaan ng Gate Dismissal &middot; PhilSys National ID o Barangay ID
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition self-start sm:self-auto shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Magdagdag ng Sundo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pickups.map((p) => (
            <div 
              key={p.id} 
              className="rounded-lg border border-[#E2E1DC] bg-[#F8F7F4] p-4 flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start gap-3">
                {p.photoUrl ? (
                  <img 
                    src={p.photoUrl} 
                    alt={p.fullName} 
                    className="h-12 w-12 rounded-md object-cover border border-[#E2E1DC] shrink-0" 
                  />
                ) : (
                  <div className="h-12 w-12 rounded-md bg-white border border-[#E2E1DC] flex items-center justify-center text-slate-500 shrink-0">
                    <Users className="h-5 w-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{p.fullName}</p>
                  <p className="text-[11px] text-slate-600">{p.relationship}</p>
                  {p.isAuthorized && (
                    <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-white border border-[#E2E1DC] text-slate-800">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      <span>Beripikado sa Gate</span>
                    </div>
                  )}
                </div>
              </div>

              {p.governmentIdType && (
                <div className="pt-2 border-t border-[#E2E1DC] text-[10px] text-slate-600">
                  <span className="text-slate-500 block uppercase font-bold text-[9px]">{p.governmentIdType}</span>
                  <span className="font-semibold tabular-nums text-slate-800">{p.idNumber}</span>
                </div>
              )}

              <div className="pt-2 border-t border-[#E2E1DC] flex items-center justify-between">
                <a
                  href={`tel:${p.phone}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#1B365D] hover:text-[#0B2240]"
                >
                  <Phone className="h-3 w-3" />
                  <span>{p.phone}</span>
                </a>
              </div>
            </div>
          ))}
          {pickups.length === 0 && (
            <div className="col-span-full text-xs text-slate-500 text-center py-6 border border-dashed border-[#E2E1DC] rounded-lg bg-[#F8F7F4]">
              Walang nakalistang sundo. Mag-click ng &quot;Magdagdag ng Sundo&quot; upang magrehistro.
            </div>
          )}
        </div>
      </section>

      {/* Add Pickup Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-[#E2E1DC] p-6 space-y-4">
            <div className="border-b border-[#E2E1DC] pb-3">
              <h3 className="text-base font-serif font-bold text-[#0B2240]">
                Magdagdag ng Awtorisadong Sundo
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Alinsunod sa DepEd Child Protection Policy (DO 40, s. 2012)
              </p>
            </div>

            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Buong Pangalan *</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                  placeholder="Hal. Tiya Rosa Santos"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Relasyon sa Mag-aaral</label>
                <input
                  value={rel}
                  onChange={e => setRel(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                  placeholder="Hal. Tita, Lolo, Kapatid"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Telepono *</label>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                  placeholder="09XXXXXXXXX"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Uri ng ID</label>
                  <select
                    value={idType}
                    onChange={e => setIdType(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] outline-none"
                  >
                    <option>PhilSys National ID</option>
                    <option>Driver&apos;s License</option>
                    <option>Barangay ID</option>
                    <option>Passport</option>
                    <option>SSS / GSIS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Numero ng ID</label>
                  <input
                    value={idNumber}
                    onChange={e => setIdNumber(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] outline-none"
                    placeholder="CRN-XXXX-XXXX"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-[#E2E1DC]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-md border border-slate-300 text-slate-700 py-2.5 text-xs font-semibold hover:bg-[#F8F7F4] transition"
                >
                  Kanselahin
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-2.5 text-xs font-semibold transition"
                >
                  I-enroll ang Sundo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
