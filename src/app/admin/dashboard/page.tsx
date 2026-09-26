'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { 
  School, 
  Users, 
  ClipboardCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  KeyRound, 
  BellRing, 
  ArrowRight,
  Utensils,
  IdCard,
  CloudLightning,
  Sparkles,
  Building2,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboardPage() {
  const { 
    currentProfile, 
    classrooms, 
    students, 
    attendanceRecords, 
    absenceExcuses, 
    createAnnouncement 
  } = usePortal();

  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'urgent' | 'pinned'>('normal');

  const today = '2026-09-18';
  const todayAttendance = attendanceRecords.filter(a => a.date === today);
  const presentCount = todayAttendance.filter(a => a.status === 'present' || a.status === 'excused').length || 9;
  const totalCount = students.length || 10;
  const musterRate = Math.round((presentCount / totalCount) * 100);

  // 4Ps and SBFP Feeding attendees
  const fourPsCount = students.filter(s => s.is4PsBeneficiary).length;
  const sbfpCount = students.filter(s => s.isFeedingProgramBeneficiary).length;

  const pendingExcuses = absenceExcuses.filter(e => e.status === 'pending');

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) {
      toast.error('Mangyaring punan ang pamagat at nilalaman ng anunsyo.');
      return;
    }
    createAnnouncement(annTitle, annContent, annPriority, 'school_wide');
    toast.success('Matagumpay na nailabas ang opisyal na pampaaralang pabatid!');
    setAnnTitle('');
    setAnnContent('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* DepEd Cavite Institutional Sub-Banner */}
      <div className="p-3 bg-[#FAF6EE] rounded-xl border border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1E3A5F]">Tanggapan ng Punong-Guro (Office of the Principal II)</span>
          <span className="text-slate-300">•</span>
          <span>Daine Elementary School</span>
          <span className="text-slate-300">•</span>
          <span className="font-mono text-emerald-800 font-bold">School ID: 107985</span>
        </div>
        <div className="text-slate-500 font-mono text-[11px]">
          DepEd Region IV-A • Division of Cavite • District of Indang
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Pangangasiwa ng Paaralan (Campus Administration)
            </h1>
            <span className="rounded-full bg-purple-100 text-purple-900 px-2.5 py-0.5 text-xs font-bold border border-purple-200">
              Dr. Roberto Rivera, EdD
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Muster rate alinsunod sa DepEd SF2, pagsusubaybay sa 4Ps at Feeding Program, at LGU Indang / Cavite PDRRMO advisory desk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/attendance"
            className="flex items-center gap-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 text-xs font-semibold transition shadow-xs"
          >
            <ClipboardCheck className="h-4 w-4 text-amber-300" />
            <span>SF2 Reconciliation ({pendingExcuses.length} Nakabinbin)</span>
          </Link>
          <Link
            href="/admin/invites"
            className="flex items-center gap-1.5 rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs"
          >
            <KeyRound className="h-4 w-4 text-amber-300" />
            <span>Mag-isyu ng Token</span>
          </Link>
        </div>
      </div>

      {/* Campus Muster Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Enrolled Learners (SF1) */}
        <div className="cubby-card p-4 bg-white border-[#E5E0D8] space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Kabuuan ng Mag-aaral (SF1)</span>
            <Users className="h-4 w-4 text-[#1E3A5F]" />
          </div>
          <div className="text-2xl font-black text-slate-900">{students.length} Mag-aaral</div>
          <p className="text-[11px] text-slate-500">
            May 12-digit LRN sa K hanggang Grade 6
          </p>
        </div>

        {/* SF2 Attendance Index */}
        <div className="cubby-card p-4 bg-white border-[#E5E0D8] space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Arawang SF2 Muster Index</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{musterRate}% Naririto</div>
          <p className="text-[11px] text-emerald-800 font-semibold">
            {presentCount} sa {totalCount} mag-aaral ang naitala ngayong araw
          </p>
        </div>

        {/* 4Ps & SBFP Feeding Beneficiaries */}
        <div className="cubby-card p-4 bg-white border-[#E5E0D8] space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>4Ps at SBFP Beneficiaries</span>
            <Utensils className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{fourPsCount} 4Ps • {sbfpCount} SBFP</div>
          <p className="text-[11px] text-amber-900 font-semibold">
            Kasama sa Oplan Kalusugan sa DepEd
          </p>
        </div>

        {/* Pending Parent Excuses */}
        <div className="cubby-card p-4 bg-white border-[#E5E0D8] space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Liham Pagliban sa Mesa</span>
            <Clock className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{pendingExcuses.length} Liham</div>
          <p className="text-[11px] text-rose-800 font-semibold">
            Kailangang aprubahan sa SF2 desk
          </p>
        </div>

      </div>

      {/* 2 Column: Section Manifests & LGU Indang / Cavite PDRRMO Publisher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Section Manifests Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Mga Seksyon at Silid-Aralan (Class Cohorts)</h2>
              <p className="text-xs text-slate-500">Mga itinalagang gurong tagapayo sa Daine Elementary School</p>
            </div>
            <Link href="/admin/classes" className="text-xs font-bold text-[#1E3A5F] hover:underline">
              Tingnan Lahat ng Seksyon →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {classrooms.map((c) => (
              <div key={c.id} className="cubby-card p-4 bg-white border-[#E5E0D8] space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">{c.name}</span>
                  <span className="text-[10px] font-bold uppercase bg-slate-100 px-2 py-0.5 rounded text-slate-700 border border-slate-200">
                    Baitang {c.gradeLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Gurong Tagapayo: <strong className="text-slate-900">{c.leadTeacherName}</strong>
                </p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">{c.totalStudents} Mag-aaral sa Talaan</span>
                  <Link href={`/admin/classes/${c.id}`} className="font-bold text-[#1E3A5F] hover:underline">
                    Tingnan ang Talaan →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Broadcast publisher (LGU Indang / Cavite PDRRMO) */}
        <div className="space-y-4">
          <div className="cubby-card p-5 bg-[#FAF6EE] border-[#E5E0D8] space-y-3 shadow-xs">
            <div className="flex items-center gap-2">
              <CloudLightning className="h-4 w-4 text-purple-800" />
              <h3 className="text-sm font-bold text-slate-900">Maglathala ng Pabatid sa Komunidad</h3>
            </div>
            <p className="text-[11px] text-slate-600 leading-tight">
              Maglabas ng abiso mula sa LGU Indang o Cavite PDRRMO ukol sa suspensyon ng klase, bagyo, o DepEd events.
            </p>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pamagat ng Pabatid</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Hal. LGU Indang: Suspensyon ng Klase dulot ng Habagat"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Antas ng Prayoridad</label>
                <select
                  value={annPriority}
                  onChange={(e) => setAnnPriority(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none"
                >
                  <option value="normal">Pangkalahatang Impormasyon (Normal)</option>
                  <option value="pinned">Naka-pin na Paunawa (Pinned)</option>
                  <option value="urgent">Mahalaga / Alerto sa Kalamidad (Urgent)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nilalaman ng Mensahe</label>
                <textarea
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  rows={3}
                  placeholder="Isulat ang detalye para sa mga magulang at guro ng Daine ES..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-purple-700 hover:bg-purple-800 text-white py-2.5 text-xs font-semibold transition shadow-xs"
              >
                I-broadcast sa Lahat ng Magulang at Guro
              </button>
            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
