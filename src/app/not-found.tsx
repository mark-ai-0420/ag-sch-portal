import Link from 'next/link';
import { School, ArrowLeft, Home, FileQuestion, HelpCircle, ShieldAlert } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-lg space-y-6 text-center">
        
        {/* Institutional Medallion Badge */}
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-900 border border-amber-300 shadow-sm mx-auto">
          <FileQuestion className="h-8 w-8 text-amber-800" />
        </div>

        <div className="space-y-1">
          <div className="brass-plaque inline-flex items-center gap-1.5 rounded px-3 py-0.5 text-[11px] font-mono font-bold tracking-wider uppercase shadow-xs">
            <span className="brass-rivet" />
            <span>DepEd Cavite • Talaan ng Sistema • School ID: 107985</span>
            <span className="brass-rivet" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight pt-2">
            Hindi Natagpuan ang Pahina (404)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Ang hinahanap ninyong dokumento o seksyon sa portal ay posibleng nailipat, nabago ang URL, o hindi pa nailalathala sa sistema ng paaralan.
          </p>
        </div>

        {/* Tactile Card with Oak Wood Trim */}
        <div className="cubby-card bg-white border border-[#E5E0D8] shadow-md overflow-hidden rounded-2xl text-left">
          <div className="h-2 w-full wood-trim" />
          
          <div className="p-6 space-y-4">
            <div className="rounded-xl bg-[#FAF6EE] border border-[#E5E0D8] p-4 text-xs space-y-2 text-slate-700">
              <div className="font-bold flex items-center gap-2 text-slate-900">
                <HelpCircle className="h-4 w-4 text-[#1E3A5F]" />
                <span>Mga Mungkahing Hakbang:</span>
              </div>
              <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] text-slate-600">
                <li>Suriin kung tama ang pagkakabaybay ng web address.</li>
                <li>Kung ikaw ay Guro, mag-sign in at gamitin ang <strong>Teacher Cubbies</strong> o <strong>Attendance (SF2)</strong>.</li>
                <li>Kung ikaw ay Magulang, magtungo sa <strong>Family Hub</strong> upang tingnan ang rekord ng mag-aaral.</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link
                href="/login"
                className="min-h-[44px] rounded-xl bg-[#1E3A5F] hover:bg-[#162d4a] text-white px-4 py-2.5 text-xs font-bold transition shadow-xs flex items-center justify-center gap-2"
              >
                <ArrowLeft className="h-4 w-4 text-amber-300" />
                <span>Mag-sign In sa Portal</span>
              </Link>
              <Link
                href="/"
                className="min-h-[44px] rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 px-4 py-2.5 text-xs font-bold transition shadow-xs flex items-center justify-center gap-2"
              >
                <Home className="h-4 w-4 text-slate-600" />
                <span>Pumunta sa Gateway</span>
              </Link>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 font-medium">
          Daine Elementary School, Indang, Cavite • Tanggapan ng Punong-Guro
        </p>

      </div>
    </div>
  );
}
