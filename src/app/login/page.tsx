'use client';

import React, { useState, useTransition, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePortal } from '@/lib/store/portal-context';
import { 
  GraduationCap, 
  ArrowRight, 
  Lock, 
  Mail, 
  School, 
  Users, 
  AlertCircle, 
  Loader2, 
  Eye, 
  EyeOff, 
  KeyRound,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { loginAction } from '@/lib/auth/actions';
import { schoolConfig } from '@/config/school';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect') || '';
  const { refreshSession } = usePortal();

  const [tab, setTab] = useState<'deped' | 'parent'>('deped');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasAgreedPrivacy, setHasAgreedPrivacy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (newTab: 'deped' | 'parent') => {
    setTab(newTab);
    setErrorMsg(null);
    if (newTab === 'deped' && email === 'sarah.santos@gmail.com') {
      setEmail('');
    } else if (newTab === 'parent' && email.includes('deped.gov.ph')) {
      setEmail('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Mangyaring punan ang parehong email at password.');
      return;
    }

    if (!hasAgreedPrivacy) {
      setErrorMsg('Pakisuyong basahin at lagyan ng tsek ang pagsang-ayon sa RA 10173 Data Privacy Notice bago mag-sign in.');
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);
      if (redirectParam) {
        formData.append('redirect', redirectParam);
      }

      const result = await loginAction(formData);

      if (!result.success) {
        setErrorMsg(result.error || 'Hindi maaring makapasok. Pakisuri ang inyong mga tala.');
      } else {
        await refreshSession();
        router.push(result.redirectTo || '/');
        router.refresh();
      }
    });
  };

  const populateDemoCredentials = (demoEmail: string, demoRole: 'deped' | 'parent') => {
    setTab(demoRole);
    setEmail(demoEmail);
    setPassword('password123');
    setHasAgreedPrivacy(true);
    setErrorMsg(null);
  };

  return (
    <div className="max-w-lg mx-auto py-6 sm:py-10 space-y-6">
      
      {/* Institutional School Masthead Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-lg bg-[#0B2240] text-white">
          <GraduationCap className="h-8 w-8 text-[#C29B38]" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B2240]">
            {schoolConfig.platformName} &middot; {schoolConfig.schoolName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
            {schoolConfig.tagline} &middot; School ID {schoolConfig.schoolId} &middot; {schoolConfig.district}
          </p>
        </div>
      </div>

      {/* Main Login Card with Dual Tabs */}
      <div className="cubby-card bg-white border border-[#E2E1DC] overflow-hidden rounded-lg">
        
        {/* Dignified Dual Tabs: DepEd Personnel vs Parents */}
        <div className="grid grid-cols-2 p-1.5 bg-[#F8F7F4] border-b border-[#E2E1DC] gap-1.5">
          <button
            type="button"
            onClick={() => handleTabChange('deped')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition select-none ${
              tab === 'deped'
                ? 'bg-[#1B365D] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900 hover:bg-white/80'
            }`}
          >
            <School className={`h-4 w-4 ${tab === 'deped' ? 'text-[#C29B38]' : 'text-slate-500'}`} />
            <span>Guro at Kawani</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('parent')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition select-none ${
              tab === 'parent'
                ? 'bg-[#1B365D] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900 hover:bg-white/80'
            }`}
          >
            <Users className={`h-4 w-4 ${tab === 'parent' ? 'text-[#C29B38]' : 'text-slate-500'}`} />
            <span>Mga Magulang</span>
          </button>
        </div>

        {/* Tab Context Banner */}
        <div className="px-6 pt-5 pb-1">
          <div className="rounded-xl bg-[#F8F7F4] border border-[#E2E1DC] p-3 text-xs text-slate-700 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#1B365D] shrink-0 mt-0.5" />
            <div>
              {tab === 'deped' ? (
                <p>
                  <strong>Portal ng Kawani:</strong> Para sa mga guro, tagapayo, at tagapamahala ng paaralan. Gamitin ang inyong opisyal na <code>@deped.gov.ph</code> email.
                </p>
              ) : (
                <p>
                  <strong>Hub ng Pamilya:</strong> Para sa mga magulang at tagapangalaga ng mag-aaral sa {schoolConfig.schoolName}. Gamitin ang inyong rehistradong personal email address.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          
          {/* Error Alert Banner */}
          {errorMsg && (
            <div className="rounded-md bg-white border border-[#9F1239] p-3.5 flex items-start gap-2.5 text-slate-900 text-sm animate-in fade-in duration-200">
              <AlertCircle className="h-4 w-4 text-[#9F1239] shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-800">
                {tab === 'deped' ? 'DepEd Email Address' : 'Rehistradong Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    tab === 'deped' 
                      ? 'm.santos@daine.deped.gov.ph o @deped.gov.ph' 
                      : 'sarah.santos@gmail.com'
                  }
                  required
                  disabled={isPending}
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none disabled:bg-slate-50 transition"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800">Password</label>
                <span className="text-[11px] text-slate-500 font-mono">Default: password123</span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  disabled={isPending}
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-10 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] outline-none disabled:bg-slate-50 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Itago ang password' : 'Ipakita ang password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Statutory Republic Act No. 10173 (Data Privacy Act of 2012) Compliance Notice */}
            <div className="rounded-xl bg-[#F8F7F4] border border-[#E2E1DC] p-3.5 sm:p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#1B365D] shrink-0" />
                <span>Pabatid sa Pagkapribado (Republic Act No. 10173)</span>
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                Ang {schoolConfig.schoolName} ay mahigpit na tumatalima sa <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong> at DepEd Order No. 54, s. 2016. Ang mga opisyal na talaan ng mag-aaral kabilang ang <strong>12-digit Learner Reference Number (LRN)</strong>, rekord sa nutrisyon (SBFP / SF8), at <strong>4Ps welfare indicators</strong> ay kinokolekta at pinoproseso lamang para sa mga legal na mandato ng DepEd sa edukasyon, nutrisyon, at kaligtasan ng mag-aaral.
              </p>
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none group min-h-[44px]">
                <input
                  type="checkbox"
                  checked={hasAgreedPrivacy}
                  onChange={(e) => setHasAgreedPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1B365D] focus:ring-[#1B365D] shrink-0 cursor-pointer"
                />
                <span className="text-[11px] font-medium text-slate-800 group-hover:text-slate-950 leading-snug">
                  Kinikilala at pinagtitibay ko ang pabatid na ito kaugnay sa proteksyon ng personal at sensitibong datos ng mag-aaral.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-xl bg-[#0B2240] hover:bg-[#1B365D] text-white py-3 text-xs sm:text-sm font-semibold transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer min-h-[44px]"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C29B38]" />
                  <span>Pinatutunayan ang Sesyon...</span>
                </>
              ) : (
                <>
                  <span>Mag-sign In sa Portal</span>
                  <ArrowRight className="h-4 w-4 text-[#C29B38]" />
                </>
              )}
            </button>

          </form>

          {/* Claim Token Link */}
          <div className="pt-3 text-center border-t border-slate-100">
            <Link 
              href="/claim" 
              className="inline-flex items-center gap-1.5 text-xs text-[#1B365D] font-medium hover:underline"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#C29B38]" />
              <span>May opisyal na DepEd invite token? I-claim ang inyong account rito →</span>
            </Link>
          </div>

        </div>

      </div>

      {/* Helpful Demo Hint Helper Card */}
      <div className="cubby-card p-4 sm:p-5 bg-white border border-[#E2E1DC] space-y-3 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#1B365D]" />
            <span>Mga Sample Account para sa Pagsusuri</span>
          </span>
          <span className="text-[10px] text-slate-500 font-medium">I-click para ilapat sa form</span>
        </div>

        <p className="text-[11px] text-slate-600 leading-relaxed">
          Pumili ng account sa ibaba upang i-populate ang email at password fields. Pindutin ang <strong>Mag-sign In sa Portal</strong> upang pumasok nang may ganap na route security:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          
          {/* Teacher Hint */}
          <button
            type="button"
            onClick={() => populateDemoCredentials('m.santos@daine.deped.gov.ph', 'deped')}
            className="p-2.5 rounded-xl bg-[#F8F7F4] hover:bg-slate-100 border border-[#E2E1DC] transition text-left shadow-2xs hover:border-[#1B365D] group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[#1B365D]">
                Guro
              </span>
              <span className="text-[9px] text-slate-400 group-hover:text-[#1B365D] font-mono">Fill →</span>
            </div>
            <p className="text-xs font-bold text-slate-900 mt-1 truncate">Gng. Santos</p>
            <p className="text-[10px] font-mono text-slate-500 truncate">m.santos@daine.deped.gov.ph</p>
          </button>

          {/* Parent Hint */}
          <button
            type="button"
            onClick={() => populateDemoCredentials('sarah.santos@gmail.com', 'parent')}
            className="p-2.5 rounded-xl bg-[#F8F7F4] hover:bg-slate-100 border border-[#E2E1DC] transition text-left shadow-2xs hover:border-[#1B365D] group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[#1B365D]">
                Magulang
              </span>
              <span className="text-[9px] text-slate-400 group-hover:text-[#1B365D] font-mono">Fill →</span>
            </div>
            <p className="text-xs font-bold text-slate-900 mt-1 truncate">Gng. Sarah Santos</p>
            <p className="text-[10px] font-mono text-slate-500 truncate">sarah.santos@gmail.com</p>
          </button>

          {/* Principal Hint */}
          <button
            type="button"
            onClick={() => populateDemoCredentials('r.rivera@daine.deped.gov.ph', 'deped')}
            className="p-2.5 rounded-xl bg-[#F8F7F4] hover:bg-slate-100 border border-[#E2E1DC] transition text-left shadow-2xs hover:border-[#1B365D] group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[#1B365D]">
                Punong-Guro
              </span>
              <span className="text-[9px] text-slate-400 group-hover:text-[#1B365D] font-mono">Fill →</span>
            </div>
            <p className="text-xs font-bold text-slate-900 mt-1 truncate">Dr. Rivera</p>
            <p className="text-[10px] font-mono text-slate-500 truncate">r.rivera@daine.deped.gov.ph</p>
          </button>

        </div>
      </div>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#1E3A5F]" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
