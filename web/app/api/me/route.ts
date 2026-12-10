import { NextResponse, type NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

/**
 * Return the authenticated Firebase user profile verified from the ID token.
 */
export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { uid, email, name, picture } = auth.user;
  return NextResponse.json({
    ok: true,
    user: {
      uid,
      email: email ?? null,
      name: name ?? null,
      picture: picture ?? null,
    },
  });
}
