'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePortal } from '@/lib/store/portal-context';
import { KeyRound, Plus, Copy, CheckCircle2, Users, School, ArrowRight, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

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
      <div className="p-3 bg-[#FAF6EE] rounded-xl border border-[#E5E0D8] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#1E3A5F]">Tanggapan ng Punong-Guro (Registrar & Onboarding)</span>
          <span className="text-slate-300">•</span>
          <span>Daine Elementary School</span>
          <span className="text-slate-300">•</span>
          <span className="font-mono text-emerald-800 font-bold">School ID: 107985</span>
        </div>
        <div className="text-slate-500 font-mono text-[11px]">
          DepEd Cavite Secure Onboarding Tokens
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Link 
              href="/admin/dashboard"
              className="text-xs font-semibold text-[#1E3A5F] hover:underline flex items-center gap-1 mr-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Campus Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Onboarding & Invite Tokens
            </h1>
            <span className="rounded-full bg-purple-100 text-purple-900 px-2.5 py-0.5 text-xs font-bold border border-purple-200">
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
        <div className="cubby-card p-5 bg-[#FAF6EE] border-[#E5E0D8] space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-purple-800" />
            <h2 className="text-sm font-bold text-slate-900">Gumawa ng Bagong Invite Token</h2>
          </div>

          <form onSubmit={handleCreate} className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email ng Tatanggap</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Hal. magulang@gmail.com o guro@deped.gov.ph"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tungkulin (User Role)</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none font-medium"
              >
                <option value="parent">Magulang / Legal Guardian</option>
                <option value="teacher">Guro sa Silid-Aralan (Faculty)</option>
              </select>
            </div>

            {role === 'parent' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">I-link sa Mag-aaral (LRN)</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none font-medium"
                >
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.firstName} {st.lastName} (LRN: {st.lrn}) — {st.classroomName}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Italagang Seksyon</label>
                <select
                  value={classroomId}
                  onChange={(e) => setClassroomId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-purple-600 focus:ring-1 focus:ring-purple-600 outline-none font-medium"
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
              className="w-full rounded-xl bg-purple-700 hover:bg-purple-800 text-white py-2.5 text-xs font-semibold transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Bumuo ng Token para sa Daine ES</span>
            </button>
          </form>
        </div>

        {/* Right 2 Cols: Tokens Table */}
        <div className="lg:col-span-2 cubby-card overflow-hidden bg-white border-[#E5E0D8] shadow-xs">
          <div className="p-4 bg-[#FAF6EE] border-b border-[#E5E0D8] flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Mga Aktibong Talaan ng Token ({inviteTokens.length})
            </h3>
            <span className="text-[11px] text-slate-500 font-medium">I-click upang makopya ang direct link</span>
          </div>

          <div className="divide-y divide-slate-100">
            {inviteTokens.map((inv) => (
              <div key={inv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-xs text-[#1E3A5F] bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">
                      {inv.token}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.2 rounded-full ${
                      inv.role === 'teacher' ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                    }`}>
                      {inv.role === 'teacher' ? 'Guro' : 'Magulang'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">Tatanggap: <strong>{inv.email}</strong></p>
                  <div className="text-[11px] text-slate-500">
                    {inv.claimedAt ? (
                      <span className="text-emerald-800 font-semibold">✓ Na-claim noong {inv.claimedAt}</span>
                    ) : (
                      <span>Mag-eexpire sa: {inv.expiresAt}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyClaimLink(inv.token)}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 text-xs font-semibold transition border border-slate-200 shadow-xs"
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
