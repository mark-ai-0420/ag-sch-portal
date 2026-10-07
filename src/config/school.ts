/**
 * School Configuration Single Source of Truth
 *
 * Configurable metadata allowing SchoolConnect to plug cleanly into any
 * DepEd elementary school or basic education institution.
 * Environment variables can override default settings per deployment.
 */

export interface SchoolConfig {
  platformName: string;
  tagline: string;
  schoolName: string;
  shortName: string;
  schoolId: string;
  district: string;
  division: string;
  region: string;
  schoolYear: string;
  curriculum: string;
  barangay: string;
  municipality: string;
  province: string;
  country: string;
  email: string;
  phone: string;
  principal: {
    name: string;
    title: string;
  };
}

export const schoolConfig: SchoolConfig = {
  platformName: process.env.NEXT_PUBLIC_PLATFORM_NAME || "SchoolConnect",
  tagline: "DepEd Elementary School Community Portal",
  schoolName: process.env.NEXT_PUBLIC_SCHOOL_NAME || "SchoolConnect Elementary School",
  shortName: process.env.NEXT_PUBLIC_SCHOOL_SHORT_NAME || "SchoolConnect",
  schoolId: process.env.NEXT_PUBLIC_SCHOOL_ID || "107985",
  district: process.env.NEXT_PUBLIC_SCHOOL_DISTRICT || "District of Indang",
  division: process.env.NEXT_PUBLIC_SCHOOL_DIVISION || "Division of Cavite",
  region: process.env.NEXT_PUBLIC_SCHOOL_REGION || "Region IV-A CALABARZON",
  schoolYear: process.env.NEXT_PUBLIC_SCHOOL_YEAR || "2026-2027",
  curriculum: "K to 12 / MATATAG",
  barangay: process.env.NEXT_PUBLIC_SCHOOL_BARANGAY || "Brgy. Central",
  municipality: process.env.NEXT_PUBLIC_SCHOOL_MUNICIPALITY || "Indang",
  province: process.env.NEXT_PUBLIC_SCHOOL_PROVINCE || "Cavite",
  country: "Pilipinas",
  email: process.env.NEXT_PUBLIC_SCHOOL_EMAIL || "office@schoolconnect.deped.gov.ph",
  phone: process.env.NEXT_PUBLIC_SCHOOL_PHONE || "(046) 415-0231",
  principal: {
    name: "Dr. Roberto Rivera, EdD",
    title: "Punongguro / Principal IV",
  },
};
