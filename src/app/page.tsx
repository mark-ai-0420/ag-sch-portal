'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  GraduationCap, 
  Users, 
  BookOpenCheck, 
  ShieldCheck, 
  ArrowRight, 
  Calendar, 
  BellRing, 
  KeyRound, 
  CheckCircle2, 
  Heart,
  ChevronRight,
  Sparkles,
  CloudLightning,
  MapPin,
  Building,
  HeartHandshake
} from 'lucide-react';

export default function GatewayPage() {
  const router = useRouter();
  const { announcements, attendanceRecords } = usePortal();
  const [claimTokenInput, setClaimTokenInput] = useState('');

  // Daily SF2 muster metrics
  const today = '2026-09-18';
  const todayRecords = attendanceRecords.filter(a => a.date === today);
  const presentCount = todayRecords.filter(a => a.status === 'present' || a.status === 'excused').length || 9;
  const totalCount = todayRecords.length || 10;
  const attendanceRate = Math.round((presentCount / totalCount) * 100);

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (claimTokenInput.trim()) {
      router.push(`/claim?token=${encodeURIComponent(claimTokenInput.trim())}`);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      
      {/* DepEd Cavite Institutional Ribbon */}
      <div className="rounded-2xl felt-board p-3.5 px-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1E3A5F]">Kagawaran ng Edukasyon</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-600">Rehiyon IV-A (CALABARZON)</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-600">Sangay ng Cavite</span>
          <span className="text-slate-300">•</span>
          <span className="font-semibold text-amber-800">Distrito ng Indang</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="brass-plaque px-2.5 py-0.5 rounded text-[11px] font-mono font-bold tracking-wider">
            School ID: 107985
          </span>
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>LIS & SF1–SF9 Synchronized</span>
          </span>
        </div>
      </div>

      {/* Classroom Pocket Chart & Cubby Organizer Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#1E3A5F] text-white shadow-xl border border-[#152840]">
        {/* Warm Oak Wood Top Rail */}
        <div className="h-2.5 w-full wood-trim" />

        <div className="relative z-10 max-w-3xl p-6 sm:p-10 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8D5B4C]/50 border-2 border-[#D4A373] ring-1 ring-black/20 shadow-inner shrink-0">
              <GraduationCap className="h-6 w-6 text-[#FDF4D4]" />
            </div>
            <div>
              <span className="brass-plaque inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase shadow-xs">
                <span className="brass-rivet" />
                <span>Taong Panuruan 2026–2027 • MATATAG & K to 12</span>
                <span className="brass-rivet" />
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
            Daine Elementary School Community Portal
          </h1>

          <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed font-normal">
            Opisyal na portal ng Daine Elementary School para sa mga guro, magulang, at pamunuan. Nilagyan ng DepEd SF2 roll-call, Form 138 / SF9 Learner Progress Report Card, digital na Liham Pagliban na may Barangay Health Center slip, DepEd Order 66 s. 2017 field trip waivers, at pagsusubaybay sa 4Ps at School-Based Feeding Program (SBFP).
          </p>

          {/* Quick Stats Strip / Pocket Chart Slips */}
          <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-white">
            <div className="flex items-center gap-1.5 bg-white/10 rounded-xl px-3.5 py-2 border border-white/15 backdrop-blur-xs shadow-inner">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>SF2 Attendance: <strong className="text-amber-300">{attendanceRate}% Naririto</strong></span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-xl px-3.5 py-2 border border-white/15 backdrop-blur-xs shadow-inner">
              <MapPin className="h-4 w-4 text-amber-300" />
              <span>Brgy. Daine I & II, Indang, Cavite</span>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 rounded-xl px-3.5 py-2 border border-white/15 backdrop-blur-xs shadow-inner">
              <ShieldCheck className="h-4 w-4 text-blue-200" />
              <span>DepEd Learner Safety & Sundo Protocol</span>
            </div>
          </div>
        </div>

        {/* Decorative background watermark */}
        <div className="absolute -right-8 -bottom-10 opacity-10 pointer-events-none">
          <GraduationCap className="h-80 w-80 text-white" />
        </div>
      </section>

      {/* Calamity & Weather Broadcast Alert Banner */}
      <section className="rounded-2xl bg-amber-50 border border-amber-200/90 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
            <CloudLightning className="h-5 w-5 text-amber-800" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">Tropical Cyclone Wind Signal Protocol sa Cavite</h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-200 text-amber-950">
                PDRRMO Cavite & LGU Indang Advisory
              </span>
              <span className="text-xs text-amber-900/70 font-mono">Set 18, 2026</span>
            </div>
            <p className="text-xs text-amber-950/80 leading-relaxed">
              Alinsunod sa DepEd Order No. 37, s. 2022, kapag may Gale o Tropical Cyclone Warning mula sa PAGASA at LGU Indang, awtomatikong lilipat sa Modular Distance Learning (MDL) ang klase. Manatiling nakatutok sa mga anunsyo.
            </p>
          </div>
        </div>
        <Link
          href="/parent/attendance"
          className="shrink-0 rounded-xl bg-amber-800 hover:bg-amber-900 text-white px-3.5 py-2 text-xs font-semibold transition shadow-xs flex items-center gap-1"
        >
          <span>Magpasa ng Liham Pagliban</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Role Gateway Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Pumili ng Inyong Portal Gateway
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Mag-sign in gamit ang 1-click verified persona upang subukan ang mga kaukulang tungkulin at mga tala:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Teacher Gateway (Gng. Santos) */}
          <div className="tactile-cubby p-6 flex flex-col justify-between space-y-5 bg-white border border-[#E5E0D8]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-blue-50 text-[#1E3A5F] flex items-center justify-center ring-1 ring-blue-100">
                  <BookOpenCheck className="h-6 w-6" />
                </div>
                <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1E3A5F]">
                  Guro / Faculty
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Workspace ng Guro</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Arawang roll-call sa silid-aralan alinsunod sa DepEd SF2 sa loob ng 30 segundo, pagtatala ng marka sa E-Class Record, pakikipag-ugnayan sa magulang nang may quiet-hours protection, at pamamahala ng DO 66 waivers.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <Link
                href="/teacher/dashboard"
                className="w-full flex items-center justify-between rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs"
              >
                <span>Pumasok sa Workspace ng Guro (Grade 4 - Narra)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/teacher/attendance"
                className="w-full flex items-center justify-between rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 text-xs font-medium transition"
              >
                <span>DepEd SF2 Arawang Roll-Call Muster</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Parent Gateway (Gng. Sarah Ramos-Santos) */}
          <div className="tactile-cubby p-6 flex flex-col justify-between space-y-5 bg-white border border-[#E5E0D8]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center ring-1 ring-emerald-100">
                  <Heart className="h-6 w-6" />
                </div>
                <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                  Pamilya / Magulang
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Hub ng Magulang & Pamilya</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tingnan ang cubby nina Juan (Grade 4 - Narra) at Maria (Grade 1 - Ilang-Ilang), magpasa ng digital na Liham Pagliban na may Barangay Health Center slip, suriin ang DepEd Form 138 / SF9 Report Card, at lumagda sa DO 66 field trip waivers.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <Link
                href="/parent/dashboard"
                className="w-full flex items-center justify-between rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs"
              >
                <span>Pumasok sa Hub ng Magulang</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/parent/attendance/excuse/new"
                className="w-full flex items-center justify-between rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 text-xs font-medium transition"
              >
                <span>Magsumite ng Liham Pagliban</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Admin Gateway (Dr. Rivera) */}
          <div className="tactile-cubby p-6 flex flex-col justify-between space-y-5 bg-white border border-[#E5E0D8]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-purple-50 text-purple-800 flex items-center justify-center ring-1 ring-purple-100">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900">
                  Punong-Guro
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">Tanggapan ng Punong-Guro</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pang-eskwelahang talaan ng muster rate alinsunod sa DepEd SF2, SF1 School Register masterlist, pag-apruba sa reconciliation desk ng mga liham pagliban, 4Ps at SBFP feeding monitoring, at paglalabas ng LGU Indang advisory.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <Link
                href="/admin/dashboard"
                className="w-full flex items-center justify-between rounded-xl bg-purple-700 hover:bg-purple-800 text-white px-4 py-2.5 text-xs font-semibold transition shadow-xs"
              >
                <span>Pumasok sa Tanggapan ng Punong-Guro</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin/attendance"
                className="w-full flex items-center justify-between rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 text-xs font-medium transition"
              >
                <span>DepEd SF2 Reconciliation Desk</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Two Columns: School Announcements & Claim Token Redemption */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: School Bulletin Board */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-amber-700" />
              <h3 className="text-lg font-bold text-slate-900">Mga Anunsyo sa Paaralan • Daine Elementary</h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">District of Indang</span>
          </div>

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div key={ann.id} className="tactile-cubby p-4 sm:p-5 space-y-2.5 bg-white border border-[#E5E0D8]">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    ann.priority === 'urgent' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                    ann.priority === 'pinned' ? 'bg-amber-100 text-amber-900 border border-amber-200' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {ann.priority === 'urgent' ? 'Mahalaga / Urgent' : ann.priority === 'pinned' ? 'Naka-pin na Paunawa' : 'Pangkalahatan'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">{ann.createdAt}</span>
                </div>

                <h4 className="font-bold text-slate-900 text-sm sm:text-base">{ann.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>

                <div className="pt-2 text-[11px] font-medium text-slate-500 flex items-center justify-between border-t border-slate-100">
                  <span>Nag-anunsyo: <strong>{ann.authorName}</strong></span>
                  <span className="capitalize text-[#1E3A5F] font-semibold">{ann.audience.replace('_', ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Invite Code Claim Box */}
        <div className="space-y-4">
          <div className="tactile-cubby p-6 space-y-4 felt-board border border-[#E5E0D8]">
            <div className="h-11 w-11 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center ring-1 ring-amber-200 shadow-xs">
              <KeyRound className="h-5 w-5" />
            </div>

            <div>
              <h4 className="text-base font-bold text-slate-900">Mayroong Token ng Imbitasyon?</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Ang mga magulang at kawani na binigyan ng opisyal na claim code ng tanggapan ng punong-guro ay maaaring i-redeem ito upang mai-link ang kanilang 12-digit LRN o silid-aralan.
              </p>
            </div>

            <form onSubmit={handleClaimSubmit} className="space-y-3">
              <input
                type="text"
                value={claimTokenInput}
                onChange={(e) => setClaimTokenInput(e.target.value)}
                placeholder="Hal. DAINE-PARENT-JUAN98"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs uppercase font-mono tracking-wider focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white py-2.5 text-xs font-semibold transition shadow-xs flex items-center justify-center gap-1.5"
              >
                <span>I-redeem at I-link ang Account</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="pt-2 border-t border-slate-200/80">
              <p className="text-[11px] text-slate-500 font-semibold">Mga halimbawang token:</p>
              <div className="mt-1.5 flex flex-col gap-1.5 text-[11px] font-mono text-slate-700">
                <button 
                  type="button" 
                  onClick={() => setClaimTokenInput('CLAIM-PARENT-DAINE01')}
                  className="text-left text-[#1E3A5F] hover:underline"
                >
                  • CLAIM-PARENT-DAINE01 (Magulang - Juan)
                </button>
                <button 
                  type="button" 
                  onClick={() => setClaimTokenInput('CLAIM-TEACHER-DEPED4A')}
                  className="text-left text-[#1E3A5F] hover:underline"
                >
                  • CLAIM-TEACHER-DEPED4A (Guro - Grade 4)
                </button>
              </div>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
}
