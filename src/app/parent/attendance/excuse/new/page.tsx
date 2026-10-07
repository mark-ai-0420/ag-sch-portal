'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { AbsenceExcuse } from '@/types/database';
import { ArrowLeft, Clock, Upload, CheckCircle2, HeartPulse, IdCard } from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function NewAbsenceExcusePage() {
  const router = useRouter();
  const { students, submitExcuse } = usePortal();
  const myChildren = students.filter(
    s => s.id === 'stud-juan-santos' || s.id === 'stud-maria-santos' || s.id === 'stud-juan-ramos' || s.id === 'stud-maria-ramos'
  );

  const defaultChildId = myChildren.find(c => c.id === 'stud-juan-santos')?.id || myChildren[0]?.id || 'stud-juan-santos';
  const [studentId, setStudentId] = useState(defaultChildId);
  const [reason, setReason] = useState<AbsenceExcuse['reason']>('sickness');
  const [startDate, setStartDate] = useState('2026-09-22');
  const [endDate, setEndDate] = useState('2026-09-22');
  const [notes, setNotes] = useState('');
  const [doctorNoteAttached, setDoctorNoteAttached] = useState(false);

  const selectedStudent = students.find(s => s.id === studentId) || myChildren[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      toast.error('Mangyaring magbigay ng maikling paliwanag ukol sa pagliban.');
      return;
    }

    submitExcuse(
      studentId,
      startDate,
      endDate,
      reason,
      notes,
      doctorNoteAttached ? 'brgy-daine-health-center-slip.pdf' : undefined
    );

    toast.success('Matagumpay na naisumite ang Liham Pagliban sa tanggapan ng punong-guro!');
    router.push('/parent/attendance');
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-12">
      <div>
        <Link 
          href="/parent/attendance"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2240] hover:text-[#1B365D] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Talaan ng Pagliban</span>
        </Link>
      </div>

      <div className="p-6 bg-white border border-[#E2E1DC] rounded-xl space-y-5 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider bg-[#F8F7F4] text-slate-800 px-2.5 py-0.5 rounded-md border border-[#E2E1DC]">
            DepEd Cavite Form SF2
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B2240] font-serif mt-1">Pagsusumite ng Digital na Liham Pagliban</h1>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Alinsunod sa mga alituntunin ng DepEd, ang pagliban ay kailangang maipagbigay-alam sa loob ng 48 oras kalakip ang nararapat na katibayan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mag-aaral</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium"
            >
              {myChildren.map((child) => {
                const childFullName = child.firstName === 'Juan' 
                  ? 'Juan Ramos-Santos (Grade 4 - Narra)' 
                  : child.firstName === 'Maria' 
                  ? 'Maria Ramos-Santos (Grade 1 - Ilang-Ilang)' 
                  : `${child.firstName} ${child.lastName} (${child.classroomName})`;
                return (
                  <option key={child.id} value={child.id}>
                    {childFullName} - LRN: {child.lrn}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Dahilan ng Pagliban (DepEd Reason Code)</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as AbsenceExcuse['reason'])}
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium"
            >
              <option value="sickness">Karamdaman / Sakit (Ubo, sipon, hika, lagnat)</option>
              <option value="medical_clinic">Konsultasyon sa Barangay Health Center / Ospital</option>
              <option value="calamity_weather">Masamang Panahon / Baha / LGU Indang Suspension</option>
              <option value="family_emergency">Gipit na Pangyayari / 4Ps Compliance Biometrics</option>
              <option value="bereavement">Pakikiramay sa Pamilya (Bereavement)</option>
              <option value="other">Iba pang Makatwirang Dahilan</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Simulang Petsa (Start Date)</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Huling Petsa (End Date)</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Paliwanag ng Magulang (Liham Pagliban)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Ilarawan po ang sintomas, reseta ng gamot mula sa Barangay Health Center, o sitwasyon sa tahanan..."
              className="w-full rounded-md border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none leading-relaxed"
            />
          </div>

          {/* Barangay Health Center consult slip upload simulation */}
          <div className="p-3.5 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-white border border-[#E2E1DC] text-[#0B2240] flex items-center justify-center">
                <HeartPulse className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#0B2240]">Maglakip ng Barangay Health Center Slip</div>
                <div className="text-[10px] text-slate-500">Katibayan mula sa Rural Health Unit / Doktor (PDF o Larawan)</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDoctorNoteAttached(!doctorNoteAttached)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-md border transition ${
                doctorNoteAttached 
                  ? 'bg-white text-slate-800 border-[#E2E1DC] shadow-xs' 
                  : 'bg-white text-slate-700 border-[#E2E1DC] hover:bg-[#F8F7F4]'
              }`}
            >
              {doctorNoteAttached ? 'Nakalakip (barangay-health-center-slip.pdf)' : '+ Maglakip ng Slip'}
            </button>
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-3 text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <span>Ipasa ang Liham Pagliban sa Tanggapan ng Punong-Guro</span>
          </button>
        </form>
      </div>
    </div>
  );
}
