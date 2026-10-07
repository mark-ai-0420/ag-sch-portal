'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { ArrowRight, KeyRound } from 'lucide-react';
import { schoolConfig } from '@/config/school';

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

  const audiences = [
    {
      title: 'Para sa mga Guro',
      text: 'Arawang roll-call (SF2), E-Class Record, mensahe sa magulang na may quiet hours, at DO 66 waivers.',
      href: '/login',
      cta: 'Mag-sign in bilang Guro',
    },
    {
      title: 'Para sa mga Magulang',
      text: 'Rekord ng inyong anak, liham pagliban na may Barangay Health Center slip, SF9 Report Card, at lagda sa DO 66 waivers.',
      href: '/login',
      cta: 'Mag-sign in bilang Magulang',
    },
    {
      title: 'Para sa Punong-Guro',
      text: 'Muster rate ng paaralan, SF1 School Register, reconciliation ng liham pagliban, at 4Ps at SBFP monitoring.',
      href: '/login',
      cta: 'Mag-sign in bilang Punong-Guro',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      <section className="pt-6 sm:pt-12 max-w-3xl space-y-6">
        <p className="text-sm text-slate-600">
          Republika ng Pilipinas &middot; Kagawaran ng Edukasyon &middot; {schoolConfig.region} &middot; {schoolConfig.division} &middot; {schoolConfig.district}
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold text-[#0B2240] leading-[1.1]">
          {schoolConfig.platformName} &middot; {schoolConfig.schoolName}
        </h1>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-[60ch]">
          Opisyal na sistema ng paaralan para sa arawang attendance (SF2), report card (SF9), liham pagliban, at permit slips alinsunod sa DepEd Order No. 66, s. 2017.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white px-5 py-3 text-sm font-semibold transition"
          >
            Mag-sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
          <span className="text-sm text-slate-600">
            Naririto ngayon: <strong className="text-slate-900 tabular-nums">{attendanceRate}%</strong> ng mga mag-aaral (SF2)
          </span>
        </div>
      </section>

      <section className="border-y border-[#E2E1DC] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 max-w-3xl">
          <h2 className="text-lg font-semibold text-[#0B2240]">Tropical Cyclone Wind Signal Protocol sa Cavite</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Alinsunod sa DepEd Order No. 37, s. 2022, kapag may Gale o Tropical Cyclone Warning mula sa PAGASA at LGU Indang, lilipat sa Modular Distance Learning (MDL) ang klase. Abangan ang mga anunsyo sa ibaba.
          </p>
        </div>
        <Link href="/parent/attendance" className="shrink-0 text-sm font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240]">
          Magpasa ng Liham Pagliban
        </Link>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-[#0B2240]">Pumili ng inyong tungkulin</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-8">
          {audiences.map((a) => (
            <div key={a.title} className="space-y-3 border-t-2 border-[#0B2240] pt-4">
              <h3 className="text-base font-semibold text-slate-900">{a.title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{a.text}</p>
              <Link href={a.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B365D] hover:text-[#0B2240] underline underline-offset-4">
                {a.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-2xl font-semibold text-[#0B2240]">Mga Anunsyo sa Paaralan</h2>
          <div className="divide-y divide-[#E2E1DC] border-y border-[#E2E1DC]">
            {announcements.map((ann) => (
              <article key={ann.id} className="py-5 space-y-1.5">
                <p className="text-xs text-slate-600 tabular-nums">
                  {ann.createdAt}
                  {ann.priority === 'urgent' && <strong className="ml-2 text-[#0B2240]">Mahalaga</strong>}
                  {ann.priority === 'pinned' && <strong className="ml-2 text-[#0B2240]">Naka-pin</strong>}
                </p>
                <h3 className="font-semibold text-slate-900 text-base">{ann.title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{ann.content}</p>
                <p className="text-xs text-slate-600">Mula kay {ann.authorName}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className="space-y-4 self-start rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] p-6">
          <KeyRound className="h-5 w-5 text-[#1B365D]" />
          <div>
            <h2 className="text-lg font-semibold text-[#0B2240]">May claim code ba kayo?</h2>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              I-redeem ang code mula sa tanggapan ng punong-guro upang i-link ang inyong account sa 12-digit LRN o silid-aralan.
            </p>
          </div>
          <form onSubmit={handleClaimSubmit} className="space-y-3">
            <label htmlFor="claim-token" className="sr-only">Claim code</label>
            <input
              id="claim-token"
              type="text"
              value={claimTokenInput}
              onChange={(e) => setClaimTokenInput(e.target.value)}
              placeholder="Hal. CLAIM-PARENT-DAINE01"
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm uppercase tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-2.5 text-sm font-semibold transition"
            >
              I-redeem ang code
            </button>
          </form>
          <div className="pt-3 border-t border-[#E2E1DC] text-xs text-slate-600 space-y-1.5">
            <p className="font-semibold text-slate-700">Mga halimbawang code</p>
            <button type="button" onClick={() => setClaimTokenInput('CLAIM-PARENT-DAINE01')} className="block text-left text-[#1B365D] underline underline-offset-2">
              CLAIM-PARENT-DAINE01 (Magulang)
            </button>
            <button type="button" onClick={() => setClaimTokenInput('CLAIM-TEACHER-DEPED4A')} className="block text-left text-[#1B365D] underline underline-offset-2">
              CLAIM-TEACHER-DEPED4A (Guro)
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
}
