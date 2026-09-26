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
      <div className="max-w-md mx-auto mt-12 space-y-4 text-center p-8 bg-white border border-[#E5E0D8] rounded-2xl shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 mx-auto">
          <FileText className="h-6 w-6 text-slate-500" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900">Hindi Natagpuan ang Mag-aaral (404)</h2>
        <p className="text-sm text-slate-500">
          Walang rekord ng mag-aaral para sa ID na ito sa talaan ng Daine Elementary School.
        </p>
        <Link
          href="/parent/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] text-white px-4 py-2 text-xs font-semibold hover:bg-[#162d4a] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Bumalik sa Family Hub
        </Link>
      </div>
    );
  }

  // 403: unauthorized parent attempting to view another parent's child
  if (!isAuthorizedParent) {
    return (
      <div className="max-w-lg mx-auto mt-12 p-8 bg-rose-50 border border-rose-200 rounded-2xl shadow-xs space-y-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 mx-auto">
          <Lock className="h-6 w-6 text-rose-600" />
        </div>
        <h2 className="text-xl font-extrabold text-rose-950">Walang Pahintulot (403 Forbidden)</h2>
        <p className="text-sm text-rose-800 leading-relaxed">
          Ang pagtitipon, paggamit, o paglalantad ng personal na impormasyon ng ibang mag-aaral — 
          kabilang ang 12-digit LRN, nutritional status, 4Ps classification, at listahan ng sundo — 
          ay mahigpit na ipinagbabawal sa ilalim ng{' '}
          <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong>{' '}
          at ng DepEd Child Protection Policy (DO 40, s. 2012).
        </p>
        <p className="text-xs text-rose-700 font-medium bg-rose-100 rounded-xl px-4 py-2.5">
          Maaari lamang tingnan ng magulang o tagapag-alaga ang rekord ng kanilang sariling anak na nakalista 
          sa opisyal na Family Hub ng Daine Elementary School.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link
            href="/parent/dashboard"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1E3A5F] text-white px-4 py-2.5 text-xs font-semibold hover:bg-[#162d4a] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Bumalik sa Aking mga Anak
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <Link 
          href="/parent/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Family Hub</span>
        </Link>

        {/* Quick Sibling Switcher — uses canonical IDs */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Mag-aaral:</span>
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <Link
              href="/parent/children/stud-juan-santos"
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                student.id === 'stud-juan-santos' ? 'bg-white text-[#1E3A5F] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Juan (Gr. 4)
            </Link>
            <Link
              href="/parent/children/stud-maria-santos"
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                student.id === 'stud-maria-santos' ? 'bg-white text-[#1E3A5F] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Maria (Gr. 1)
            </Link>
          </div>
        </div>
      </div>

      {/* SECTION 1: Learner Information & Nutritional Status (DepEd Form 8) */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E3A5F] text-white shadow-xs">
              <IdCard className="h-4 w-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                1. Learner Information & Nutritional Status
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                DepEd Form 1 (SF1) Masterlist & Form 8 Health Profile • S.Y. 2026–2027
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Identity */}
          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Buong Pangalan</p>
              <p className="text-base font-extrabold text-slate-900">{student.firstName} {student.lastName}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">12-Digit LRN (DepEd Learner Reference No.)</p>
              <p className="text-sm font-mono font-bold text-[#1E3A5F]">{student.lrn}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Kasarian / Petsa ng Kapanganakan</p>
              <p className="text-sm font-semibold text-slate-700">{student.gender} • {student.dob}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Seksyon / Grado</p>
              <p className="text-sm font-semibold text-slate-700">{student.classroomName}</p>
            </div>
          </div>

          {/* Health & Status Badges */}
          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Nutritional Status (Form 8 / SBFP)</p>
              <div className="flex flex-wrap gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  student.nutritionalStatus === 'Normal' ? 'bg-emerald-100 text-emerald-900' :
                  student.nutritionalStatus === 'Overweight' ? 'bg-amber-100 text-amber-900' :
                  'bg-rose-100 text-rose-900'
                }`}>
                  {student.nutritionalStatus}
                </span>
                {student.is4PsBeneficiary && (
                  <span className="rounded-full bg-purple-100 text-purple-900 px-2.5 py-0.5 text-xs font-bold">
                    4Ps Beneficiary
                  </span>
                )}
                {student.isFeedingProgramBeneficiary && (
                  <span className="rounded-full bg-sky-100 text-sky-900 px-2.5 py-0.5 text-xs font-bold">
                    SBFP Feeding Recipient
                  </span>
                )}
              </div>
            </div>

            {student.medicalNotes && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Medikal na Tala</p>
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">{student.medicalNotes}</p>
              </div>
            )}

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tagapag-alaga</p>
              <p className="text-sm font-semibold text-slate-700">{student.guardianName}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Emergency Contacts */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 mb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
            <Heart className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">2. Emergency Contacts</h2>
            <p className="text-xs text-slate-500 font-medium">Pang-emergency na Kontak • Sorted by Priority</p>
          </div>
        </div>
        <div className="space-y-3">
          {contacts.map(c => (
            <div key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div>
                <p className="text-xs font-bold text-slate-900">{c.fullName}</p>
                <p className="text-[11px] text-slate-500">{c.relationship} • Priority #{c.priorityOrder}</p>
              </div>
              <a
                href={`tel:${c.phone}`}
                className="flex items-center gap-1 rounded-lg bg-emerald-100 text-emerald-900 px-2.5 py-1 text-[11px] font-bold hover:bg-emerald-200 transition"
              >
                <Phone className="h-3 w-3" />
                {c.phone}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Authorized Fetchers (Sundo Roster) */}
      <section className="rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E5B88] text-white shadow-xs">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">3. Awtorisadong Sundo (Fetcher Roster)</h2>
              <p className="text-xs text-slate-500 font-medium">Verified Gate Dismissal Personnel • PhilSys / Barangay ID Required</p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] hover:bg-[#162d4a] text-white px-3 py-2 text-xs font-semibold transition shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Magdagdag
          </button>
        </div>

        <div className="space-y-3">
          {pickups.map(p => (
            <div key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3">
              {p.photoUrl && (
                <img src={p.photoUrl} alt={p.fullName} className="h-9 w-9 rounded-full object-cover border border-slate-300 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-slate-900">{p.fullName}</p>
                  {p.isAuthorized && (
                    <span className="flex items-center gap-0.5 rounded-full bg-emerald-100 text-emerald-900 px-1.5 py-0.5 text-[9px] font-bold">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">{p.relationship}</p>
                {p.governmentIdType && (
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {p.governmentIdType} • {p.idNumber}
                  </p>
                )}
              </div>
              <a
                href={`tel:${p.phone}`}
                className="flex items-center gap-1 rounded-lg bg-sky-100 text-sky-900 px-2 py-1 text-[10px] font-bold shrink-0 hover:bg-sky-200 transition"
              >
                <Phone className="h-3 w-3" />
                {p.phone}
              </a>
            </div>
          ))}
          {pickups.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">Walang nakalistang sundo. Mag-click ng "Magdagdag" upang mag-enroll ng bagong fetcher.</p>
          )}
        </div>
      </section>

      {/* Add Pickup Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Magdagdag ng Awtorisadong Sundo</h3>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Buong Pangalan *</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#2E5B88] focus:ring-1 focus:ring-[#2E5B88] outline-none"
                  placeholder="Hal. Maria Cruz-Santos"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Relasyon sa Mag-aaral</label>
                <input
                  value={rel}
                  onChange={e => setRel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#2E5B88] focus:ring-1 focus:ring-[#2E5B88] outline-none"
                  placeholder="Hal. Tita, Lolo, Kapatid"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Telepono *</label>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#2E5B88] focus:ring-1 focus:ring-[#2E5B88] outline-none"
                  placeholder="09XXXXXXXXX"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Uri ng ID</label>
                  <select
                    value={idType}
                    onChange={e => setIdType(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#2E5B88] outline-none"
                  >
                    <option>PhilSys National ID</option>
                    <option>Driver&apos;s License</option>
                    <option>Barangay Daine ID</option>
                    <option>Passport</option>
                    <option>SSS / GSIS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ID Number</label>
                  <input
                    value={idNumber}
                    onChange={e => setIdNumber(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-[#2E5B88] outline-none"
                    placeholder="CRN-XXXX-XXXX"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-slate-300 text-slate-700 py-2 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Kanselahin
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#1E3A5F] hover:bg-[#162d4a] text-white py-2 text-xs font-semibold transition"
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
