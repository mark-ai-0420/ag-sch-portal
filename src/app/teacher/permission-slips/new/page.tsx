'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { ArrowLeft, Plus, Calendar, MapPin, ShieldCheck, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function NewPermissionSlipPage() {
  const router = useRouter();
  const { createPermissionSlip } = usePortal();

  const [title, setTitle] = useState('');
  const [depedPermitNumber, setDepedPermitNumber] = useState('DEPED-RO4A-CAV-IND-2026-044');
  const [description, setDescription] = useState('');
  const [destination, setDestination] = useState('');
  const [eventDate, setEventDate] = useState('2026-11-12');
  const [departureTime, setDepartureTime] = useState('06:00 AM');
  const [returnTime, setReturnTime] = useState('05:00 PM');
  const [costPhp, setCostPhp] = useState('800');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !destination.trim()) {
      toast.error('Mangyaring punan ang pamagat at destinasyon ng aktibidad.');
      return;
    }

    createPermissionSlip({
      title: title.trim(),
      depedPermitNumber: depedPermitNumber.trim(),
      description: description.trim(),
      destination: destination.trim(),
      eventDate,
      departureTime,
      returnTime,
      costPhp: Number(costPhp) || 0,
      chaperonesNeeded: false,
      classroomId: 'class-room-104',
      classroomName: 'Grade 4 - Narra',
      totalStudents: 12,
      waiverText: `Ang aming pamilya ay kusang-loob na pumapayag na lumahok si ${title} sa nabanggit na off-campus na aktibidad, alinsunod sa DepEd Order No. 66, s. 2017.`,
    });

    toast.success('Matagumpay na nailathala ang DepEd DO 66 Off-Campus Activity Permit Slip para sa mga magulang!');
    router.push('/teacher/permission-slips');
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <Link 
          href="/teacher/permission-slips"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] underline underline-offset-4 hover:text-[#0B2240]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Lahat ng Permit Slips</span>
        </Link>
      </div>

      <div className="border border-[#E2E1DC] rounded-md bg-white p-6 space-y-4">
        <div>
          <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2240] bg-[#F8F7F4] border border-[#E2E1DC] px-2.5 py-0.5 rounded mb-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0B2240]" />
            <span>DepEd Order No. 66, s. 2017 Format</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0B2240]">Maglathala ng Bagong Off-Campus Activity Slip</h1>
          <p className="text-xs text-slate-600 mt-1">
            Lumikha ng opisyal na consent at waiver form para sa mga magulang ng Grade 4 - Narra na lalagdaan sa portal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Pamagat ng Educational Excursion / Tour</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Hal. Cavite Agri-Ecological & Rizal Life Study Tour"
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">DepEd SDO Permit Number (DepEd Order 66)</label>
            <input
              type="text"
              value={depedPermitNumber}
              onChange={(e) => setDepedPermitNumber(e.target.value)}
              placeholder="DEPED-RO4A-CAV-IND-2026-XXX"
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Eksaktong Destinasyon at Pasilidad</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Hal. Aguinaldo Shrine, Kawit at National Museum of the Philippines"
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Petsa ng Lakbay-Aral</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Oras ng Alis (Assembly)</label>
              <input
                type="text"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tinatayang Balik</label>
              <input
                type="text"
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Kabuuang Halaga bawat Mag-aaral (PHP / ₱)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2 text-slate-400 font-semibold text-xs">₱</span>
              <input
                type="number"
                value={costPhp}
                onChange={(e) => setCostPhp(e.target.value)}
                placeholder="850"
                className="w-full rounded-md border border-slate-300 bg-white pl-8 pr-3.5 py-2 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Alinsunod sa DepEd DO 66, s. 2017: Kusang-loob at walang sapilitan.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Layunin sa Pagkatuto &amp; Deskripsyon (Curricular Alignment)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Ipaliwanag ang kaugnayan sa aralin sa Araling Panlipunan, Agham, o Filipino, gayundin ang patakaran sa pagkain at kasuotan..."
              className="w-full rounded-md border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none leading-relaxed"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-2.5 text-xs font-semibold transition"
          >
            Isumite at Ilathala ang Permit Slip sa Magulang
          </button>
        </form>
      </div>
    </div>
  );
}
