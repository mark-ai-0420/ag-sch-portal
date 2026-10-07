'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { SignaturePad } from '@/components/ui/signature-pad';
import { 
  FileText, 
  CheckCircle2, 
  MapPin, 
  Calendar, 
  Clock, 
  ArrowLeft, 
  ShieldCheck, 
  HeartHandshake,
  Building,
  Award
} from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function ParentPermissionSlipSignPage() {
  const params = useParams();
  const router = useRouter();
  const { permissionSlips, permissionSlipSignatures, signPermissionSlip, currentProfile, students } = usePortal();

  const slipId = params.id as string;

  const myChildren = students.filter(s => 
    s.id === 'stud-juan-santos' || 
    s.id === 'stud-maria-santos' || 
    s.id === 'stud-juan-ramos' || 
    s.id === 'stud-maria-ramos'
  );
  const activeChild = myChildren.find(c => c.id === 'stud-juan-santos') || myChildren[0] || students[0];

  const slip = permissionSlips.find(s => s.id === slipId) || permissionSlips[0];
  const existingSig = permissionSlipSignatures.find(s => s.slipId === slip.id);

  const [signatureData, setSignatureData] = useState(existingSig?.signatureDataUrl || '');
  const [legalName, setLegalName] = useState(existingSig?.signatureName || currentProfile.fullName);
  const [emergencyPhone, setEmergencyPhone] = useState(existingSig?.emergencyPhone || '+63 928 555 8291');
  const [volunteerChaperone, setVolunteerChaperone] = useState(existingSig?.chaperoneVolunteered || false);

  const handleSignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatureData) {
      toast.error('Mangyaring lumagda sa signature canvas pad.');
      return;
    }
    if (!legalName.trim()) {
      toast.error('Mangyaring ilagay ang inyong buong legal na pangalan.');
      return;
    }

    const targetChildId = activeChild?.id || 'stud-juan-santos';

    signPermissionSlip(
      slip.id,
      targetChildId,
      legalName,
      signatureData,
      volunteerChaperone,
      emergencyPhone,
      'Brgy. Central, ' + schoolConfig.municipality + ', ' + schoolConfig.province
    );

    toast.success('Matagumpay na nalagdaan ang Pahintulot alinsunod sa DepEd DO 66, s. 2017!');
    router.push('/parent/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div>
        <Link 
          href="/parent/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B365D] hover:text-[#0B2240] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Bumalik sa Family Hub</span>
        </Link>
      </div>

      {/* Institutional DepEd DO 66 Header */}
      <div className="rounded-xl border border-[#E2E1DC] bg-white p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E1DC] pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#F8F7F4] text-slate-800 border border-[#E2E1DC]">
              DepEd Order No. 66, s. 2017
            </span>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#0B2240] tracking-tight mt-1.5">
              Pahintulot ng Magulang at Pagtalikod sa Pananagutan
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              DepEd Permit No: <strong className="font-semibold text-slate-900 tabular-nums">{slip.depedPermitNumber}</strong> &middot; {slip.classroomName}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0B2240] bg-[#F8F7F4] border border-[#E2E1DC] px-3 py-1 rounded-md self-start sm:self-auto">
            {schoolConfig.shortName} {schoolConfig.municipality}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {slip.description}
        </p>

        {/* Details strip: Destination, Date, Fee */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 pt-2 bg-[#F8F7F4] p-3.5 rounded-lg border border-[#E2E1DC]">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#0B2240] shrink-0" />
            <span>Destinasyon: <strong className="text-slate-900">{slip.destination}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#0B2240] shrink-0" />
            <span>Petsa: <strong className="text-slate-900 tabular-nums">{slip.eventDate} ({slip.departureTime})</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-[#0B2240] tabular-nums">₱{slip.costPhp ? slip.costPhp.toFixed(2) : '250.00'}</span>
            <span className="text-[11px] text-slate-500">(Pamasahe at Seguro)</span>
          </div>
        </div>

        {/* Legal Waiver Text */}
        <div className="p-3.5 bg-[#F8F7F4] border border-[#E2E1DC] rounded-lg text-xs text-slate-700 space-y-1 leading-relaxed">
          <strong className="text-[#0B2240] block">Pahayag ng Pahintulot (DepEd DO 66, s. 2017 Policy):</strong>
          <p className="italic text-slate-600">
            &quot;{slip.waiverText}&quot;
          </p>
        </div>
      </div>

      {/* Signature Area */}
      <div className="rounded-xl border border-[#E2E1DC] bg-white p-6 space-y-5 shadow-xs">
        <h2 className="text-base font-serif font-bold text-[#0B2240] flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#0B2240]" />
          <span>Elektronikong Lagda ng Magulang (Parent Electronic Signature)</span>
        </h2>

        {existingSig ? (
          <div className="p-5 rounded-lg bg-[#F8F7F4] border border-[#E2E1DC] space-y-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0B2240]">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span>Matagumpay na Nilagdaan at Nairehistro ang Pahintulot</span>
            </div>
            <p className="text-xs text-slate-700">
              Nilagdaan ni <strong className="text-slate-900">{existingSig.signatureName}</strong> noong <span className="tabular-nums">{existingSig.signedAt}</span>.
            </p>
            <div className="p-3 bg-white rounded-md border border-[#E2E1DC] w-fit">
              <img src={existingSig.signatureDataUrl} alt="Signature" className="h-12 object-contain" />
            </div>
            {existingSig.chaperoneVolunteered && (
              <div className="text-xs text-slate-800 font-semibold bg-white border border-[#E2E1DC] px-3 py-1.5 rounded-md w-fit">
                ✓ Nagboluntaryo bilang Kasamang Magulang (Parent Chaperone Volunteer)
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSignSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Buong Pangalan ng Magulang / Legal Guardian
              </label>
              <input
                type="text"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Telepono sa Araw ng Lakbay-Aral (Emergency Contact)
              </label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 tabular-nums focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium"
              />
            </div>

            <div className="p-3.5 bg-[#F8F7F4] rounded-lg border border-[#E2E1DC]">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={volunteerChaperone}
                  onChange={(e) => setVolunteerChaperone(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B2240] focus:ring-[#0B2240]"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block">Nais kong magboluntaryo bilang Parent Chaperone</span>
                  <span className="text-slate-600">Makikipag-ugnayan ang gurong tagapayo para sa oryentasyon at safety protocol alinsunod sa DepEd DO 66.</span>
                </div>
              </label>
            </div>

            {/* Interactive Signature Pad */}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Iguhit ang Inyong Lagda sa Ibaba:</label>
              <SignaturePad onSave={setSignatureData} initialName={legalName} />
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-3 text-xs font-semibold transition shadow-xs flex items-center justify-center gap-2"
            >
              <span>Lumagda at Payagan ang Paglahok ng Mag-aaral</span>
            </button>
          </form>
        )}
      </div>

    </div>
  );
}

