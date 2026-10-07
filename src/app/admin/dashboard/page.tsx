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
import { schoolConfig } from '@/config/school';
import { MetricBar } from '@/components/ui/metric-bar';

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
      <div className="p-3 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#0B2240]">Tanggapan ng Punong-Guro (Office of the Principal II)</span>
          <span className="text-slate-300">&middot;</span>
          <span>{schoolConfig.schoolName}</span>
          <span className="text-slate-300">&middot;</span>
          <span className="font-semibold text-[#0B2240] tabular-nums">School ID: {schoolConfig.schoolId}</span>
        </div>
        <div className="text-slate-500 tabular-nums text-[11px]">
          {schoolConfig.region} &middot; {schoolConfig.division} &middot; {schoolConfig.district}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240]">
              Pangangasiwa ng Paaralan (Campus Administration)
            </h1>
            <span className="inline-flex items-center rounded-md bg-[#F8F7F4] text-[#0B2240] px-2.5 py-0.5 text-xs font-semibold border border-[#E2E1DC]">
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
            className="flex items-center gap-1.5 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-3.5 py-2 text-xs font-semibold transition"
          >
            <ClipboardCheck className="h-4 w-4 text-[#C29B38]" />
            <span>SF2 Reconciliation (<span className="tabular-nums">{pendingExcuses.length}</span> Nakabinbin)</span>
          </Link>
          <Link
            href="/admin/invites"
            className="flex items-center gap-1.5 rounded-md border border-[#E2E1DC] bg-white hover:bg-[#F8F7F4] text-[#0B2240] px-3.5 py-2 text-xs font-semibold transition"
          >
            <KeyRound className="h-4 w-4 text-[#C29B38]" />
            <span>Mag-isyu ng Token</span>
          </Link>
        </div>
      </div>

      {/* Campus Muster Stats Grid */}
      <MetricBar
        columns={4}
        items={[
          {
            label: 'Kabuuan ng Mag-aaral (SF1)',
            value: (
              <>
                {students.length} <span className="text-base font-normal text-slate-600">Mag-aaral</span>
              </>
            ),
            description: 'May 12-digit LRN sa K hanggang Grade 6',
          },
          {
            label: 'Arawang SF2 Muster Index',
            dot: 'present',
            value: (
              <>
                {musterRate}% <span className="text-base font-normal text-slate-600">Naririto</span>
              </>
            ),
            description: `${presentCount} sa ${totalCount} mag-aaral ang naitala ngayong araw`,
          },
          {
            label: '4Ps at SBFP Beneficiaries',
            value: (
              <>
                {fourPsCount} <span className="text-sm font-normal text-slate-600">4Ps</span> &middot; {sbfpCount} <span className="text-sm font-normal text-slate-600">SBFP</span>
              </>
            ),
            description: 'Kasama sa Oplan Kalusugan sa DepEd',
          },
          {
            label: 'Liham Pagliban sa Mesa',
            dot: pendingExcuses.length > 0 ? 'tardy' : 'neutral',
            value: (
              <>
                {pendingExcuses.length} <span className="text-base font-normal text-slate-600">Liham</span>
              </>
            ),
            description: pendingExcuses.length > 0 ? 'Kailangang aprubahan sa SF2 desk' : 'Walang nakabinbing liham',
          },
        ]}
      />

      {/* 2 Column: Section Manifests & LGU Indang / Cavite PDRRMO Publisher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Section Manifests Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B2240]">Mga Seksyon at Silid-Aralan (Class Cohorts)</h2>
              <p className="text-xs text-slate-600">Mga itinalagang gurong tagapayo sa {schoolConfig.schoolName}</p>
            </div>
            <Link href="/admin/classes" className="text-xs font-semibold text-[#1B365D] hover:underline">
              Tingnan Lahat ng Seksyon &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {classrooms.map((c) => (
              <div key={c.id} className="p-4 bg-white rounded-md border border-[#E2E1DC] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-[#0B2240]">{c.name}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium bg-[#F8F7F4] px-2 py-0.5 rounded border border-[#E2E1DC] text-slate-700 tabular-nums">
                    Baitang {c.gradeLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Gurong Tagapayo: <strong className="text-slate-900 font-medium">{c.leadTeacherName}</strong>
                </p>
                <div className="pt-2 border-t border-[#E2E1DC] flex items-center justify-between text-xs">
                  <span className="text-slate-500 tabular-nums">{c.totalStudents} Mag-aaral sa Talaan</span>
                  <Link href={`/admin/classes/${c.id}`} className="font-semibold text-[#1B365D] hover:underline">
                    Tingnan ang Talaan &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Broadcast publisher (LGU Indang / Cavite PDRRMO) */}
        <div className="space-y-4">
          <div className="p-5 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] space-y-3">
            <div className="flex items-center gap-2">
              <CloudLightning className="h-4 w-4 text-[#0B2240]" />
              <h3 className="text-sm font-bold text-[#0B2240]">Maglathala ng Pabatid sa Komunidad</h3>
            </div>
            <p className="text-[11px] text-slate-600 leading-tight">
              Maglabas ng abiso mula sa LGU Indang o Cavite PDRRMO ukol sa suspensyon ng klase, bagyo, o DepEd events.
            </p>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Pamagat ng Pabatid</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Hal. LGU Indang: Suspensyon ng Klase dulot ng Habagat"
                  className="w-full rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Antas ng Prayoridad</label>
                <select
                  value={annPriority}
                  onChange={(e) => setAnnPriority(e.target.value as any)}
                  className="w-full rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
                >
                  <option value="normal">Pangkalahatang Impormasyon (Normal)</option>
                  <option value="pinned">Naka-pin na Paunawa (Pinned)</option>
                  <option value="urgent">Mahalaga / Alerto sa Kalamidad (Urgent)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nilalaman ng Mensahe</label>
                <textarea
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  rows={3}
                  placeholder={`Isulat ang detalye para sa mga magulang at guro ng ${schoolConfig.shortName}...`}
                  className="w-full rounded-md border border-[#E2E1DC] bg-white p-2.5 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-2.5 text-xs font-semibold transition"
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
