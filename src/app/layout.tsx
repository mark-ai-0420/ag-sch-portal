import type { Metadata } from "next";
import "./globals.css";
import { Public_Sans, Source_Serif_4 } from "next/font/google";
import { PortalProvider } from "@/lib/store/portal-context";
import { PortalHeader } from "@/components/layout/portal-header";
import { PortalNav } from "@/components/layout/portal-nav";
import { Toaster } from "sonner";
import { schoolConfig } from "@/config/school";

const sans = Public_Sans({ subsets: ["latin"], variable: "--font-sans-ui", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif-ui", display: "swap", weight: ["500","600","700"] });

export const metadata: Metadata = {
  title: {
    template: `%s | ${schoolConfig.platformName} - ${schoolConfig.schoolName}`,
    default: `${schoolConfig.platformName} | ${schoolConfig.schoolName} (${schoolConfig.region}, ID: ${schoolConfig.schoolId})`,
  },
  description: `Opisyal na School Community Portal ng ${schoolConfig.schoolName}, DepEd ${schoolConfig.region}, ${schoolConfig.division}, ${schoolConfig.district} (School ID: ${schoolConfig.schoolId}). Daily attendance muster (SF2), progress report card (SF9), at DO 66 off-campus permits.`,
  applicationName: schoolConfig.platformName,
  authors: [{ name: `${schoolConfig.schoolName} Faculty & Administration` }],
  keywords: ["DepEd", schoolConfig.platformName, schoolConfig.schoolName, schoolConfig.district, schoolConfig.division, "SF2", "SF9", "Learner Reference Number", "DO 66", "Community Portal"],
  metadataBase: new URL("https://schoolconnect.deped.gov.ph"),
  openGraph: {
    title: `${schoolConfig.platformName} - ${schoolConfig.schoolName}`,
    description: `Opisyal na School Community Portal ng ${schoolConfig.schoolName} (DepEd School ID: ${schoolConfig.schoolId}, ${schoolConfig.municipality}, ${schoolConfig.province}).`,
    url: "https://schoolconnect.deped.gov.ph",
    siteName: schoolConfig.platformName,
    locale: "fil_PH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${schoolConfig.platformName} - ${schoolConfig.schoolName}`,
    description: `Opisyal na School Community Portal ng ${schoolConfig.schoolName}, DepEd ${schoolConfig.region} (School ID: ${schoolConfig.schoolId}).`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${sans.variable} ${serif.variable}`}>
      <body className="min-h-full flex flex-col bg-[#FBFBFA] text-[#111827] pb-16 sm:pb-0">
        {/* <!-- THESIS: The elementary school portal built on tactile classroom cubbies and dignified family-teacher communication, refusing sterile corporate SIS table grids.
OWN-WORLD: Warm cardstock (#FFFDF8), felt slots (#FAF6EE), deep slate blue (#2E5B88), amber pencils (#CC8800), and crisp attendance status pills.
STORY: Teachers take morning roll-call muster in 30 seconds; parents submit verified medical absence notes and e-sign field trip slips; admins reconcile campus attendance in real time.
FIRST VIEWPORT: Slate blue masthead with live attendance tally, room-level cubby grid with child portrait tags, standards badges, and quiet-hours chat dock.
FORM: The Classroom Pocket Chart and Cubby Organizer, seed key 28b03c13.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance --> */}
        <PortalProvider>
          <PortalHeader />
          <PortalNav />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
          <Toaster richColors position="top-right" />
        </PortalProvider>
      </body>
    </html>
  );
}
