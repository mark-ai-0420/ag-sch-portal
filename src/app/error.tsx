'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { 
  AlertTriangle, 
  RotateCcw, 
  Home, 
  School, 
  ShieldAlert,
  HelpCircle,
  Mail,
  Phone
} from 'lucide-react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log unexpected errors for institutional auditing
    console.error('DepEd Portal Recovery Caught Exception:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-xl space-y-6">
        
        {/* Header Plaque */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-900 border border-amber-300/70 shadow-sm">
            <ShieldAlert className="h-8 w-8 text-amber-800" />
          </div>
          <div>
            <span className="brass-plaque inline-flex items-center gap-1.5 rounded px-3 py-0.5 text-[11px] font-mono font-bold tracking-wider uppercase shadow-xs">
              <span className="brass-rivet" />
              <span>DepEd Cavite • Helpdesk & Recovery Desk • School ID: 107985</span>
              <span className="brass-rivet" />
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Paumanhin, May Hindi Inasahang Suliranin sa Sistema
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            An unexpected error occurred while processing portal records. Walang nawalang datos sa inyong account o talaan ng mag-aaral.
          </p>
        </div>

        {/* Tactile Recovery Card with Oak Wood Trim */}
        <div className="cubby-card bg-white border border-[#E5E0D8] shadow-md overflow-hidden rounded-2xl">
          
          {/* Warm Oak Wood Top Trim */}
          <div className="h-2 w-full wood-trim" />

          <div className="p-5 sm:p-6 space-y-5">
            
            {/* Error Diagnostics Box */}
            <div className="rounded-xl bg-[#FAF6EE] border border-[#E5E0D8] p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                <span>Teknikal na Talaan (Diagnostic Reference)</span>
              </div>
              <p className="font-mono text-[11px] text-slate-700 bg-white/80 p-2.5 rounded-lg border border-slate-200 break-words">
                {error?.message || 'Hindi matukoy na error sa sesyon ng browser.'}
              </p>
              {error?.digest && (
                <p className="text-[10px] text-slate-600 font-mono">
                  DepEd Error Digest Code: <span className="font-bold text-slate-800">{error.digest}</span>
                </p>
              )}
            </div>

            {/* Recovery Action Buttons (Touch-Friendly >= 44px) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => reset()}
                className="min-h-[44px] w-full rounded-xl bg-[#2E5B88] hover:bg-[#244b70] text-white px-4 py-2.5 text-xs font-bold transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 text-amber-300" />
                <span>Subukan Muli (Retry)</span>
              </button>

              <Link
                href="/"
                className="min-h-[44px] w-full rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 px-4 py-2.5 text-xs font-bold transition shadow-xs flex items-center justify-center gap-2"
              >
                <Home className="h-4 w-4 text-slate-600" />
                <span>Bumalik sa Portal Home</span>
              </Link>
            </div>

            {/* Assistance / Support Contacts */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <School className="h-3.5 w-3.5 text-[#2E5B88]" />
                <span>Tanggapan ng Paaralan at Gurong Tagapayo</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>mariaelena.santos@deped.gov.ph</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>+63 917 555 1040 (Room 104)</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-600 pt-1">
                Daine Elementary School, District of Indang, Division of Cavite (School ID: 107985).
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
