'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { KeyRound, Plus, Copy, CheckCircle2, Users, School, ArrowRight, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { schoolConfig } from '@/config/school';

export default function AdminInvitesPage() {
  const { inviteTokens, createInviteToken, students, classrooms } = usePortal();

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'parent' | 'teacher'>('parent');
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [classroomId, setClassroomId] = useState(classrooms[0]?.id || '');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Mangyaring maglagay ng email address.');
      return;
    }

    const created = createInviteToken(
      email.trim(),
      role,
      role === 'parent' ? studentId : undefined,
      role === 'teacher' ? classroomId : undefined
    );

    toast.success(`Matagumpay na nakabuo ng invitation token: ${created.token}`);
    setEmail('');
  };

  const copyClaimLink = (token: string) => {
    const url = `${window.location.origin}/claim?token=${token}`;
    navigator.clipboard.writeText(url);
    toast.success('Na-kopya ang Claim URL sa clipboard!');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* DepEd Cavite Institutional Sub-Banner */}
      <div className="p-3 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#0B2240]">Tanggapan ng Punong-Guro (Registrar & Onboarding)</span>
          <span className="text-slate-300">&middot;</span>
          <span>{schoolConfig.schoolName}</span>
          <span className="text-slate-300">&middot;</span>
          <span className="font-semibold text-[#0B2240] tabular-nums">School ID: {schoolConfig.schoolId}</span>
        </div>
        <div className="text-slate-500 tabular-nums text-[11px]">
          DepEd Cavite Secure Onboarding Tokens
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E2E1DC]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link 
              href="/admin/dashboard"
              className="text-xs font-semibold text-[#1B365D] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Campus Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2240]">
              Onboarding & Invite Tokens
            </h1>
            <span className="inline-flex items-center rounded-md bg-[#F8F7F4] text-[#0B2240] px-2.5 py-0.5 text-xs font-semibold border border-[#E2E1DC]">
              Ligtas na Pagpapatala
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Mag-isyu ng cryptographically secure tokens para mai-link ang mga bagong magulang sa 12-digit LRN ng kanilang anak at guro sa kanilang seksyon.
          </p>
        </div>
      </div>

      {/* 2 Columns: Issue Token Form & Active Tokens Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 1 Col: Generator Form */}
        <div className="p-5 bg-[#F8F7F4] rounded-md border border-[#E2E1DC] space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#0B2240]" />
            <h2 className="text-sm font-bold text-[#0B2240]">Gumawa ng Bagong Invite Token</h2>
          </div>

          <form onSubmit={handleCreate} className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email ng Tatanggap</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Hal. magulang@gmail.com o guro@deped.gov.ph"
                className="w-full rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tungkulin (User Role)</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium"
              >
                <option value="parent">Magulang / Legal Guardian</option>
                <option value="teacher">Guro sa Silid-Aralan (Faculty)</option>
              </select>
            </div>

            {role === 'parent' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">I-link sa Mag-aaral (LRN)</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium tabular-nums"
                >
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.firstName} {st.lastName} (LRN: {st.lrn}) - {st.classroomName}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Italagang Seksyon</label>
                <select
                  value={classroomId}
                  onChange={(e) => setClassroomId(e.target.value)}
                  className="w-full rounded-md border border-[#E2E1DC] bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none font-medium tabular-nums"
                >
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (Baitang {c.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-md bg-[#0B2240] hover:bg-[#1B365D] text-white py-2.5 text-xs font-semibold transition flex items-center justify-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Bumuo ng Token para sa {schoolConfig.shortName}</span>
            </button>
          </form>
        </div>

        {/* Right 2 Cols: Tokens Table */}
        <div className="lg:col-span-2 overflow-hidden bg-white rounded-md border border-[#E2E1DC]">
          <div className="p-4 bg-[#F8F7F4] border-b border-[#E2E1DC] flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              Mga Aktibong Talaan ng Token (<span className="tabular-nums">{inviteTokens.length}</span>)
            </h3>
            <span className="text-[11px] text-slate-500 font-medium">I-click upang makopya ang direct link</span>
          </div>

          <div className="divide-y divide-[#E2E1DC]">
            {inviteTokens.map((inv) => (
              <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FBFBFA] transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-semibold text-xs text-[#0B2240] bg-[#F8F7F4] px-2.5 py-0.5 rounded border border-[#E2E1DC]">
                      {inv.token}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded border border-[#E2E1DC] bg-[#F8F7F4] text-slate-800">
                      <span className={`h-1.5 w-1.5 rounded-full ${inv.role === 'teacher' ? 'bg-[#C29B38]' : 'bg-[#1B365D]'}`} />
                      <span>{inv.role === 'teacher' ? 'Guro' : 'Magulang'}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">Tatanggap: <strong className="font-medium text-slate-900">{inv.email}</strong></p>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {inv.claimedAt ? (
                      <span className="text-emerald-700 font-medium flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 inline-block" />
                        Na-claim noong {inv.claimedAt}
                      </span>
                    ) : (
                      <span>Mag-eexpire sa: {inv.expiresAt}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyClaimLink(inv.token)}
                    className="flex items-center gap-1.5 rounded-md bg-white hover:bg-[#F8F7F4] text-[#0B2240] px-3 py-1.5 text-xs font-semibold transition border border-[#E2E1DC]"
                  >
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    <span>Kopyahin ang Link</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
