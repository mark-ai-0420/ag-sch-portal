'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { KeyRound, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

function ClaimContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { claimInviteToken, inviteTokens, students, classrooms } = usePortal();

  const [token, setToken] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [hasAgreedPrivacy, setHasAgreedPrivacy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    const urlToken = searchParams.get('token');
    if (urlToken) setToken(urlToken);
  }, [searchParams]);

  const matchedToken = inviteTokens.find(t => t.token.toUpperCase() === token.trim().toUpperCase() && !t.claimedAt);
  const targetStudent = matchedToken?.studentId ? students.find(s => s.id === matchedToken.studentId) : null;
  const targetClass = matchedToken?.classroomId ? classrooms.find(c => c.id === matchedToken.classroomId) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setStatusMessage({ type: 'error', text: 'Mangyaring maglagay ng wastong invitation token.' });
      return;
    }
    if (!fullName.trim()) {
      setStatusMessage({ type: 'error', text: 'Mangyaring ilagay ang inyong buong pangalan.' });
      return;
    }
    if (!hasAgreedPrivacy) {
      setStatusMessage({ 
        type: 'error', 
        text: 'Kinakailangan ang inyong pagsang-ayon sa Republic Act No. 10173 (Data Privacy Act of 2012) bago i-activate ang inyong account.' 
      });
      return;
    }

    const res = claimInviteToken(token, fullName);
    if (res.success) {
      toast.success(res.message);
      setStatusMessage({ type: 'success', text: res.message });
      setTimeout(() => {
        if (res.profile?.role === 'teacher') router.push('/teacher/dashboard');
        else router.push('/parent/dashboard');
      }, 1200);
    } else {
      setStatusMessage({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="max-w-lg mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B2240] text-white shadow-sm ring-1 ring-[#1B365D]">
          <KeyRound className="h-7 w-7 text-[#C29B38]" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">I-claim ang Inyong DepEd Invitation Token</h1>
        <p className="text-xs text-slate-500">
          {schoolConfig.platformName} &middot; {schoolConfig.schoolName} &middot; {schoolConfig.region} &middot; {schoolConfig.district} &middot; School ID: {schoolConfig.schoolId}
        </p>
      </div>

      <div className="cubby-card p-6 bg-white border border-[#E2E1DC] space-y-5 rounded-2xl shadow-xs">
        
        {matchedToken && (
          <div className="p-3.5 rounded-xl bg-[#F8F7F4] border border-emerald-200 text-xs text-[#0B2240] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Napatunayang Opisyal na Token</span>
            </div>
            <p className="text-[11px] text-[#0B2240] leading-relaxed">
              Tungkulin: <strong className="uppercase">{matchedToken.role === 'teacher' ? 'Guro' : 'Magulang'}</strong> para sa email na <strong>{matchedToken.email}</strong>.
              {targetStudent && ` Inililink sa mag-aaral: ${targetStudent.firstName} ${targetStudent.lastName} (LRN: ${targetStudent.lrn}, ${targetStudent.classroomName}).`}
              {targetClass && ` Inililink sa silid-aralan: ${targetClass.name}.`}
            </p>
          </div>
        )}

        {statusMessage && (
          <div className={`p-3.5 rounded-xl text-xs flex items-center gap-2 ${
            statusMessage.type === 'error' ? 'bg-rose-50 border border-rose-200 text-rose-800' : 'bg-[#F8F7F4] border border-emerald-200 text-[#0B2240]'
          }`}>
            {statusMessage.type === 'error' ? <AlertCircle className="h-4 w-4 text-rose-600" /> : <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Invitation Claim Code</label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Hal. CLAIM-PARENT-DAINE01"
              className="w-full rounded-xl border border-slate-300 font-mono uppercase tracking-wider px-3.5 py-2.5 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Buong Pangalan (Legal Name)</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Hal. Gng. Sarah Ramos-Santos"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lumikha ng Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Pumili ng ligtas na password..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none"
            />
          </div>

          {/* Statutory Republic Act No. 10173 (Data Privacy Act of 2012) Compliance Notice */}
          <div className="rounded-xl bg-[#F8F7F4] border border-[#E2E1DC] p-4 text-xs space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-[#1B365D] shrink-0" />
              <span>Pabatid sa Pagkapribado (Republic Act No. 10173)</span>
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed">
              Alinsunod sa <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong> at mga alituntunin ng Kagawaran ng Edukasyon (DepEd Order No. 54, s. 2016), ang mga opisyal na rekord ng mag-aaral kabilang ang <strong>12-digit Learner Reference Number (LRN)</strong>, rekord sa nutrisyon (SBFP / SF8), at <strong>4Ps (Pantawid Pamilyang Pilipino Program)</strong> welfare indicators ay kinokolekta at pinoproseso nang may mahigpit na kumpidensiyalidad para lamang sa opisyal na kapakanan, kaligtasan, at pamamahala ng edukasyon ng mag-aaral sa {schoolConfig.schoolName}.
            </p>
            <label className="flex items-start gap-2.5 pt-1.5 cursor-pointer select-none group min-h-[44px]">
              <input
                type="checkbox"
                checked={hasAgreedPrivacy}
                onChange={(e) => setHasAgreedPrivacy(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1B365D] focus:ring-[#1B365D] shrink-0 cursor-pointer"
              />
              <span className="text-[11px] font-medium text-slate-800 group-hover:text-slate-950 leading-snug">
                Nauunawaan at pinagtitibay ko ang pabatid na ito. Sumasang-ayon ako sa legal na paggamit ng mga talaan alinsunod sa mandato ng DepEd para sa proteksyon ng mag-aaral.
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0B2240] hover:bg-[#1B365D] text-white py-3 text-xs font-semibold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
          >
            <span>I-activate ang Account at I-link ang Talaan</span>
            <ArrowRight className="h-4 w-4 text-[#C29B38]" />
          </button>
        </form>

        <div className="pt-2 text-center">
          <p className="text-[11px] text-slate-400">
            Nawawala ang inyong claim token? Makipag-ugnayan sa Tanggapan ng Punong-Guro ng {schoolConfig.shortName} o sa inyong gurong tagapayo.
          </p>
        </div>

      </div>
    </div>
  );
}

export default function ClaimPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Ikinakarga ang claim portal...</div>}>
      <ClaimContent />
    </Suspense>
  );
}
