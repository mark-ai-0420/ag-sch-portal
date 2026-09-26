import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';

export async function GET() {
  const { user, profile, role } = await getServerSession();

  // Sanitize: only expose safe public identity fields (RA 10173 / avoid leaking auth internals)
  const sanitizedUser = user ? { id: user.id, email: user.email } : null;
  const sanitizedProfile = profile ? {
    id: profile.id,
    role: profile.role,
    fullName: profile.fullName,
    email: profile.email,
    avatarUrl: profile.avatarUrl,
    title: profile.title,
    assignedClassroomId: profile.assignedClassroomId,
  } : null;

  return NextResponse.json(
    {
      authenticated: Boolean(user),
      user: sanitizedUser,
      profile: sanitizedProfile,
      role,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    }
  );
}
