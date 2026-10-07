import { Profile, UserRole } from '@/types/database';
import { INITIAL_PROFILES } from '@/lib/store/portal-store';

export interface DemoAccount {
  email: string;
  role: UserRole;
  profileId: string;
  profile: Profile;
  aliases: string[];
}

export const DEMO_PASSWORDS = ['password123', 'SchoolConnect2026!', 'Daine2026!'];

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: 'm.santos@daine.deped.gov.ph',
    aliases: ['mariaelena.santos@deped.gov.ph', 'm.santos@deped.gov.ph'],
    role: 'teacher',
    profileId: 'prof-teacher-santos',
    profile: INITIAL_PROFILES[0], // Gng. Maria Elena Santos
  },
  {
    email: 'sarah.santos@gmail.com',
    aliases: ['sarah.santos@dainepta.org', 'sarah.ramos.santos@gmail.com'],
    role: 'parent',
    profileId: 'prof-parent-sarah',
    profile: INITIAL_PROFILES[1], // Gng. Sarah Ramos-Santos
  },
  {
    email: 'r.rivera@daine.deped.gov.ph',
    aliases: ['roberto.rivera001@deped.gov.ph', 'r.rivera@deped.gov.ph'],
    role: 'admin',
    profileId: 'prof-admin-rivera',
    profile: INITIAL_PROFILES[2], // Dr. Roberto Rivera, EdD
  },
  {
    email: 'marcus.chen@deped.gov.ph',
    aliases: ['m.chen@daine.deped.gov.ph'],
    role: 'teacher',
    profileId: 'prof-teacher-chen',
    profile: INITIAL_PROFILES[3], // G. Marcus Chen
  },
  {
    email: 'david.miller@gptadaine.org',
    aliases: ['d.miller@gmail.com'],
    role: 'parent',
    profileId: 'prof-parent-miller',
    profile: INITIAL_PROFILES[4], // G. David Miller
  },
];

export function findDemoAccount(email: string): DemoAccount | undefined {
  const normalized = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.find(
    (acc) =>
      acc.email.toLowerCase() === normalized ||
      acc.aliases.some((alias) => alias.toLowerCase() === normalized)
  );
}
