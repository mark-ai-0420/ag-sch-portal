'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { UserRole, Profile } from '@/types/database';
import { INITIAL_PROFILES } from '@/lib/store/portal-store';
import { findDemoAccount, DEMO_PASSWORDS } from './demo-users';
import {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_OPTIONS,
  serializeSession,
  AuthSessionData,
} from './session';

export interface LoginActionResult {
  success: boolean;
  error?: string;
  redirectTo?: string;
}

/**
 * Basic delay throttling to mitigate brute-force and credential-stuffing attacks.
 */
async function throttleLoginAttempt(): Promise<void> {
  const jitter = Math.floor(Math.random() * 150);
  await new Promise((resolve) => setTimeout(resolve, 350 + jitter));
}

export async function loginAction(formData: FormData): Promise<LoginActionResult> {
  // Apply anti-brute-force rate throttling
  await throttleLoginAttempt();

  const email = (formData.get('email')?.toString() || '').trim().toLowerCase();
  const password = formData.get('password')?.toString() || '';
  const redirectParam = (formData.get('redirect')?.toString() || '').trim();

  if (!email || !password) {
    return {
      success: false,
      error: 'Pakilagay ang inyong opisyal na email at password.',
    };
  }

  let userRole: UserRole | null = null;
  let profile: Profile | null = null;
  let authenticated = false;

  // 1. Try real Supabase auth if configured with valid live credentials
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('daine-school.supabase.co') &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('dummy')
  );

  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (!error && data.user) {
        authenticated = true;
        userRole =
          (data.user.app_metadata?.role as UserRole) ||
          (data.user.user_metadata?.role as UserRole) ||
          null;

        const demo = findDemoAccount(email);
        profile =
          demo?.profile ||
          INITIAL_PROFILES.find((p) => p.email.toLowerCase() === email) ||
          null;

        if (!userRole) {
          userRole = profile?.role || 'teacher';
        }
      }
    } catch {
      // Graceful fallback to demo credentials if Supabase is offline or errors
    }
  }

  // 2. Pre-seeded demo account verification (strictly gated for non-production environments)
  const isProduction = process.env.NODE_ENV === 'production';
  const isDemoLoginAllowed =
    !isProduction && process.env.ALLOW_DEMO_LOGIN !== 'false';

  if (!authenticated) {
    const demoAccount = findDemoAccount(email);
    const isValidPassword = DEMO_PASSWORDS.includes(password.trim());

    if (demoAccount && isValidPassword) {
      if (isDemoLoginAllowed) {
        authenticated = true;
        userRole = demoAccount.role;
        profile = demoAccount.profile;
      } else {
        // Strictly reject unauthenticated demo credentials in production with a clear DepEd notice
        return {
          success: false,
          error:
            'Ang demo authentication ay mahigpit na ipinagbabawal sa production environment. Mangyaring gamitin ang inyong opisyal na DepEd Google Workspace account (School ID: 107985).',
        };
      }
    }
  }

  if (!authenticated || !userRole) {
    return {
      success: false,
      error: isProduction
        ? 'Hindi tanggap ang kredensyal. Tiyaking aktibo ang inyong opisyal na DepEd account (School ID: 107985) o makipag-ugnayan sa Administrator.'
        : 'Hindi tugma ang email o password. Pakisuri ang impormasyon o gamitin ang mga demo credentials sa ibaba.',
    };
  }

  // 3. Establish cryptographically signed session cookie with secure options
  const cookieStore = await cookies();
  const sessionData: AuthSessionData = {
    profileId: profile?.id || `user-${Date.now()}`,
    role: userRole,
    email,
    fullName:
      profile?.fullName ||
      (userRole === 'admin'
        ? 'Dr. Roberto Rivera, EdD'
        : userRole === 'teacher'
        ? 'Gng. Maria Elena Santos'
        : 'Gng. Sarah Ramos-Santos'),
    title: profile?.title,
    avatarUrl: profile?.avatarUrl,
    assignedClassroomId: profile?.assignedClassroomId,
    createdAt: Date.now(),
  };

  const serializedCookieValue = serializeSession(sessionData);

  cookieStore.set(AUTH_COOKIE_NAME, serializedCookieValue, AUTH_COOKIE_OPTIONS);

  // 4. Resolve destination path based on role and optional redirect
  let targetPath = '';
  if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
    if (userRole === 'admin') {
      targetPath = redirectParam;
    } else if (
      userRole === 'teacher' &&
      (redirectParam.startsWith('/teacher') ||
        (!redirectParam.startsWith('/admin') && !redirectParam.startsWith('/parent')))
    ) {
      targetPath = redirectParam;
    } else if (
      userRole === 'parent' &&
      (redirectParam.startsWith('/parent') ||
        (!redirectParam.startsWith('/admin') && !redirectParam.startsWith('/teacher')))
    ) {
      targetPath = redirectParam;
    }
  }

  if (!targetPath) {
    if (userRole === 'teacher') targetPath = '/teacher/dashboard';
    else if (userRole === 'parent') targetPath = '/parent/dashboard';
    else if (userRole === 'admin') targetPath = '/admin/dashboard';
    else targetPath = '/';
  }

  return {
    success: true,
    redirectTo: targetPath,
  };
}

export async function logoutAction() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Ignore sign-out error in offline or demo mode
  }

  try {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_COOKIE_NAME);
  } catch {
    // Cookie deletion error handling
  }

  redirect('/login');
}
