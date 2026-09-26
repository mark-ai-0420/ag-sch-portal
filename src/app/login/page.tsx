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
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#8D5B4C]/40 border-4 border-[#D4A373] shadow-lg ring-2 ring-[#A88224]/30 text-white">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1E3A5F] border border-[#E6CA7E]/40 shadow-inner">
            <GraduationCap className="h-7 w-7 text-[#FDF4D4]" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div>
            <span className="brass-plaque inline-flex items-center gap-1.5 rounded px-3 py-0.5 text-[11px] font-mono font-bold tracking-wider uppercase shadow-xs">
              <span className="brass-rivet" />
              <span>DepEd Cavite • School ID: 107985</span>
              <span className="brass-rivet" />
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Daine Elementary School
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
            Opisyal na Portal ng Komunidad, Guro, at Magulang • Indang, Cavite
          </p>
        </div>
      </div>

      {/* Main Login Card with Dual Tabs & Warm Oak Wood Top Trim */}
      <div className="tactile-cubby bg-white border border-[#E5E0D8] shadow-md overflow-hidden rounded-2xl">
        
        {/* Warm Oak Wood Top Trim */}
        <div className="h-2 w-full wood-trim" />
        
        {/* Dignified Dual Tabs: DepEd Personnel vs Parents */}
        <div className="grid grid-cols-2 p-1.5 bg-[#FAF6EE] border-b border-[#E5E0D8] gap-1.5">
          <button
            type="button"
            onClick={() => handleTabChange('deped')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition select-none ${
              tab === 'deped'
                ? 'bg-[#1E3A5F] text-white shadow-xs ring-1 ring-[#152840]'
                : 'text-slate-700 hover:text-slate-900 hover:bg-white/80'
            }`}
          >
            <School className={`h-4 w-4 ${tab === 'deped' ? 'text-amber-300' : 'text-slate-500'}`} />
            <span>Guro at Kawani</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('parent')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition select-none ${
              tab === 'parent'
                ? 'bg-[#1E3A5F] text-white shadow-xs ring-1 ring-[#152840]'
                : 'text-slate-700 hover:text-slate-900 hover:bg-white/80'
            }`}
          >
            <Users className={`h-4 w-4 ${tab === 'parent' ? 'text-amber-300' : 'text-slate-500'}`} />
            <span>Mga Magulang</span>
          </button>
        </div>

        {/* Tab Context Banner */}
        <div className="px-6 pt-5 pb-1">
          <div className="rounded-xl bg-[#FAF6EE] border border-[#E5E0D8] p-3 text-xs text-slate-700 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#1E3A5F] shrink-0 mt-0.5" />
            <div>
              {tab === 'deped' ? (
                <p>
                  <strong>Portal ng Kawani:</strong> Para sa mga guro, tagapayo, at tagapamahala ng paaralan. Gamitin ang inyong opisyal na <code>@deped.gov.ph</code> o <code>@daine.deped.gov.ph</code> email.
                </p>
              ) : (
                <p>
                  <strong>Hub ng Pamilya:</strong> Para sa mga magulang at tagapangalaga ng mag-aaral sa Daine Elementary. Gamitin ang inyong rehistradong personal email address.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          
          {/* Error Alert Banner */}
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-rose-900 text-xs shadow-xs animate-in fade-in duration-200">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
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
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none disabled:bg-slate-50 transition"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-800">Password</label>
                <span className="text-[11px] text-slate-500">Default: password123</span>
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
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-10 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:ring-1 focus:ring-[#1E3A5F] outline-none disabled:bg-slate-50 transition"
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
            <div className="rounded-xl bg-[#FAF6EE] border border-[#E5E0D8] p-3.5 sm:p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-[#1E3A5F] shrink-0" />
                <span>Pabatid sa Pagkapribado (Republic Act No. 10173)</span>
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                Ang Daine Elementary School ay mahigpit na tumatalima sa <strong>Republic Act No. 10173 (Data Privacy Act of 2012)</strong> at DepEd Order No. 54, s. 2016. Ang mga opisyal na talaan ng mag-aaral—kabilang ang <strong>12-digit Learner Reference Number (LRN)</strong>, rekord sa nutrisyon (SBFP / SF8), at <strong>4Ps welfare indicators</strong>—ay kinokolekta at pinoproseso lamang para sa mga legal na mandato ng DepEd sa edukasyon, nutrisyon, at kaligtasan ng mag-aaral.
              </p>
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none group min-h-[44px]">
                <input
                  type="checkbox"
                  checked={hasAgreedPrivacy}
                  onChange={(e) => setHasAgreedPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1E3A5F] focus:ring-[#1E3A5F] shrink-0 cursor-pointer"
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
              className="w-full rounded-xl bg-[#1E3A5F] hover:bg-[#152840] text-white py-3 text-xs sm:text-sm font-bold transition shadow-xs flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer min-h-[44px]"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  <span>Pinatutunayan ang Sesyon...</span>
                </>
              ) : (
                <>
                  <span>Mag-sign In sa Portal</span>
                  <ArrowRight className="h-4 w-4 text-amber-300" />
                </>
              )}
            </button>

          </form>

          {/* Claim Token Link */}
          <div className="pt-3 text-center border-t border-slate-100">
            <Link 
              href="/claim" 
              className="inline-flex items-center gap-1.5 text-xs text-[#1E3A5F] font-bold hover:underline"
            >
              <KeyRound className="h-3.5 w-3.5 text-amber-600" />
              <span>May opisyal na DepEd invite token? I-claim ang inyong account rito →</span>
            </Link>
          </div>

        </div>

      </div>

      {/* Helpful Demo Hint Helper Card (Without Auto-Submit) */}
      <div className="cubby-card p-4 sm:p-5 bg-[#FAF6EE] border-[#E5E0D8] space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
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
            className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition text-left shadow-xs hover:border-[#1E3A5F] group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-200">
                Guro
              </span>
              <span className="text-[9px] text-slate-400 group-hover:text-[#1E3A5F] font-mono">Fill →</span>
            </div>
            <p className="text-xs font-bold text-slate-900 mt-1 truncate">Gng. Santos</p>
            <p className="text-[10px] font-mono text-slate-500 truncate">m.santos@daine.deped.gov.ph</p>
          </button>

          {/* Parent Hint */}
          <button
            type="button"
            onClick={() => populateDemoCredentials('sarah.santos@gmail.com', 'parent')}
            className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition text-left shadow-xs hover:border-[#1E3A5F] group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                Magulang
              </span>
              <span className="text-[9px] text-slate-400 group-hover:text-[#1E3A5F] font-mono">Fill →</span>
            </div>
            <p className="text-xs font-bold text-slate-900 mt-1 truncate">Gng. Sarah Santos</p>
            <p className="text-[10px] font-mono text-slate-500 truncate">sarah.santos@gmail.com</p>
          </button>

          {/* Principal Hint */}
          <button
            type="button"
            onClick={() => populateDemoCredentials('r.rivera@daine.deped.gov.ph', 'deped')}
            className="p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition text-left shadow-xs hover:border-[#1E3A5F] group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-purple-100 text-purple-900 border border-purple-200">
                Punong-Guro
              </span>
              <span className="text-[9px] text-slate-400 group-hover:text-[#1E3A5F] font-mono">Fill →</span>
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
