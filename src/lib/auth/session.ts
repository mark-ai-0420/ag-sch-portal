import { Profile, UserRole } from '@/types/database';
import { INITIAL_PROFILES } from '@/lib/store/portal-store';
import { findDemoAccount } from './demo-users';
import { createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
function getNodeCrypto(): any {
  try {
    if (typeof process !== 'undefined' && typeof (process as any).getBuiltinModule === 'function') {
      return (process as any).getBuiltinModule('node:crypto');
    }
  } catch {
    // Edge Runtime or browser
  }
  return null;
}

export const AUTH_COOKIE_NAME = 'daine_auth_session';

/**
 * 7 days in seconds for session validity.
 */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Stable development fallback secret for local testing when AUTH_SECRET is not explicitly set.
 * Minimum 32 characters as required for cryptographic strength.
 */
const FALLBACK_DEV_SECRET = 'daine-elementary-school-107985-calabarzon-auth-session-dev-key-32chars';

export function getAuthSecret(): string {
  return process.env.AUTH_SECRET || FALLBACK_DEV_SECRET;
}

/**
 * Production-ready secure cookie options for Daine Elementary School portal.
 */
export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
};

export interface AuthSessionData {
  profileId: string;
  role: UserRole;
  email: string;
  fullName: string;
  title?: string;
  avatarUrl?: string;
  assignedClassroomId?: string;
  createdAt: number;
  exp?: number;
}

/**
 * Constant-time string equality check to prevent timing side-channel attacks.
 */
function constantTimeStringEqual(a: string, b: string): boolean {
  const nodeCrypto = getNodeCrypto();
  if (nodeCrypto?.timingSafeEqual && typeof Buffer !== 'undefined') {
    try {
      const bufA = Buffer.from(a, 'hex');
      const bufB = Buffer.from(b, 'hex');
      if (bufA.length !== bufB.length) return false;
      return nodeCrypto.timingSafeEqual(bufA, bufB);
    } catch {
      // Fallback below
    }
  }

  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Signs a payload string with HMAC-SHA256 using Node.js crypto (synchronous).
 */
export function signHmacSha256Sync(payload: string, secret: string = getAuthSecret()): string {
  const nodeCrypto = getNodeCrypto();
  if (nodeCrypto?.createHmac) {
    return nodeCrypto.createHmac('sha256', secret).update(payload).digest('hex');
  }
  throw new Error('HMAC-SHA256 synchronous signing requires crypto engine; use signWithWebCrypto in async environments.');
}

/**
 * Verifies an HMAC-SHA256 signature in constant time (synchronous).
 */
export function verifyHmacSha256Sync(
  payload: string,
  signatureHex: string,
  secret: string = getAuthSecret()
): boolean {
  try {
    const expected = signHmacSha256Sync(payload, secret);
    return constantTimeStringEqual(signatureHex, expected);
  } catch {
    return false;
  }
}

/**
 * Signs a payload string with HMAC-SHA256 using native Web Crypto API.
 * Supported in Node 18+, Next.js Edge, and browser runtimes.
 */
export async function signWithWebCrypto(
  payload: string,
  secret: string = getAuthSecret()
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBuffer = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(payload)
  );
  return Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Verifies an HMAC-SHA256 signature using native Web Crypto API.
 */
export async function verifyWithWebCrypto(
  payload: string,
  signatureHex: string,
  secret: string = getAuthSecret()
): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const key = await globalThis.crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const signatureBytes = new Uint8Array(
      signatureHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
    );
    return await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      signatureBytes,
      encoder.encode(payload)
    );
  } catch {
    return false;
  }
}

/**
 * Serializes AuthSessionData into an HMAC-SHA256 signed token: <payloadBase64Url>.<signatureHex>
 * Includes automated 7-day expiration timestamp (`exp`).
 */
export function serializeSession(data: AuthSessionData): string {
  try {
    const nowInSeconds = Math.floor(Date.now() / 1000);
    const sessionWithExp: AuthSessionData = {
      ...data,
      exp: data.exp || nowInSeconds + SESSION_MAX_AGE_SECONDS,
    };
    const json = JSON.stringify(sessionWithExp);
    const payloadBase64Url =
      typeof Buffer !== 'undefined'
        ? Buffer.from(json).toString('base64url')
        : btoa(unescape(encodeURIComponent(json)))
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

    const signatureHex = signHmacSha256Sync(payloadBase64Url);
    return `${payloadBase64Url}.${signatureHex}`;
  } catch {
    return '';
  }
}

/**
 * Parses and verifies an HMAC-SHA256 signed session cookie token.
 * Rejects tampered signatures, expired tokens, or malformed payloads.
 */
export function parseSession(cookieValue: string): AuthSessionData | null {
  try {
    if (!cookieValue || typeof cookieValue !== 'string') return null;

    const parts = cookieValue.split('.');
    if (parts.length !== 2) return null;

    const [payloadBase64Url, signatureHex] = parts;
    if (!payloadBase64Url || !signatureHex) return null;

    // 1. Verify HMAC-SHA256 signature in constant time
    const isValid = verifyHmacSha256Sync(payloadBase64Url, signatureHex);
    if (!isValid) {
      return null;
    }

    // 2. Decode payload
    const json =
      typeof Buffer !== 'undefined'
        ? Buffer.from(payloadBase64Url, 'base64url').toString('utf-8')
        : decodeURIComponent(
            escape(atob(payloadBase64Url.replace(/-/g, '+').replace(/_/g, '/')))
          );

    const parsed = JSON.parse(json) as AuthSessionData;
    if (!parsed || !parsed.profileId || !parsed.role || !parsed.email) {
      return null;
    }

    // 3. Expiration check (7 days or explicit exp timestamp)
    if (parsed.exp) {
      const nowInSeconds = Math.floor(Date.now() / 1000);
      const expInSeconds = parsed.exp > 1e11 ? Math.floor(parsed.exp / 1000) : parsed.exp;
      if (nowInSeconds > expInSeconds) {
        return null; // Session expired
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

/**
 * Asynchronous session serialization using native Web Crypto API.
 */
export async function serializeSessionWebCrypto(
  data: AuthSessionData,
  secret: string = getAuthSecret()
): Promise<string> {
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const sessionWithExp: AuthSessionData = {
    ...data,
    exp: data.exp || nowInSeconds + SESSION_MAX_AGE_SECONDS,
  };
  const json = JSON.stringify(sessionWithExp);
  const payloadBase64Url =
    typeof Buffer !== 'undefined'
      ? Buffer.from(json).toString('base64url')
      : btoa(unescape(encodeURIComponent(json)))
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, '');

  const signatureHex = await signWithWebCrypto(payloadBase64Url, secret);
  return `${payloadBase64Url}.${signatureHex}`;
}

/**
 * Asynchronous session verification using native Web Crypto API.
 */
export async function parseSessionWebCrypto(
  cookieValue: string,
  secret: string = getAuthSecret()
): Promise<AuthSessionData | null> {
  try {
    if (!cookieValue || typeof cookieValue !== 'string') return null;

    const parts = cookieValue.split('.');
    if (parts.length !== 2) return null;

    const [payloadBase64Url, signatureHex] = parts;
    if (!payloadBase64Url || !signatureHex) return null;

    const isValid = await verifyWithWebCrypto(payloadBase64Url, signatureHex, secret);
    if (!isValid) return null;

    const json =
      typeof Buffer !== 'undefined'
        ? Buffer.from(payloadBase64Url, 'base64url').toString('utf-8')
        : decodeURIComponent(
            escape(atob(payloadBase64Url.replace(/-/g, '+').replace(/_/g, '/')))
          );

    const parsed = JSON.parse(json) as AuthSessionData;
    if (!parsed || !parsed.profileId || !parsed.role || !parsed.email) {
      return null;
    }

    if (parsed.exp) {
      const nowInSeconds = Math.floor(Date.now() / 1000);
      const expInSeconds = parsed.exp > 1e11 ? Math.floor(parsed.exp / 1000) : parsed.exp;
      if (nowInSeconds > expInSeconds) {
        return null;
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<{
  user: any;
  profile: Profile | null;
  role: UserRole | null;
}> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      const sbUser = data.user;
      const role =
        (sbUser.app_metadata?.role as UserRole) ||
        (sbUser.user_metadata?.role as UserRole) ||
        findDemoAccount(sbUser.email || '')?.role ||
        'teacher';

      const demo = findDemoAccount(sbUser.email || '');
      const profile: Profile =
        demo?.profile ||
        INITIAL_PROFILES.find((p) => p.email.toLowerCase() === sbUser.email?.toLowerCase()) ||
        {
          id: sbUser.id,
          role,
          fullName: sbUser.user_metadata?.full_name || sbUser.email || 'User',
          email: sbUser.email || '',
          avatarUrl: sbUser.user_metadata?.avatar_url,
          title: role === 'admin' ? 'Punong-Guro' : role === 'teacher' ? 'Guro' : 'Magulang',
        };

      return { user: sbUser, profile, role };
    }
  } catch {
    // Supabase auth failed or not configured, continue to cookie session
  }

  // Fallback to demo cookie session
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (sessionCookie) {
      const session = parseSession(sessionCookie);
      if (session) {
        const profile: Profile =
          INITIAL_PROFILES.find((p) => p.id === session.profileId) ||
          findDemoAccount(session.email)?.profile ||
          {
            id: session.profileId,
            role: session.role,
            fullName: session.fullName,
            email: session.email,
            avatarUrl: session.avatarUrl,
            title: session.title,
            assignedClassroomId: session.assignedClassroomId,
          };

        return {
          user: { id: session.profileId, email: session.email },
          profile,
          role: session.role,
        };
      }
    }
  } catch {
    // No cookies available
  }

  return { user: null, profile: null, role: null };
}
