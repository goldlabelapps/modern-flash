import { NextResponse, type NextRequest } from 'next/server';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '@/lib/firebase-admin';
import { ALLOWED_ADMIN_EMAIL, isAllowedAdminEmail } from '@/lib/auth-config';

export type AuthResult =
  | { ok: true; user: DecodedIdToken }
  | { ok: false; response: NextResponse };

/**
 * Verify the Firebase ID token from the Authorization Bearer header.
 * Enforces Google sign-in and restricts access to ALLOWED_ADMIN_EMAIL.
 */
export async function requireAuth(request: NextRequest | Request): Promise<AuthResult> {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'Missing or invalid Authorization header' },
        { status: 401 },
      ),
    };
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json({ ok: false, error: 'Empty bearer token' }, { status: 401 }),
    };
  }

  try {
    const user = await adminAuth.verifyIdToken(token);
    const provider = user.firebase?.sign_in_provider;

    if (provider !== 'google.com' || !user.email_verified || !isAllowedAdminEmail(user.email)) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, error: `Access restricted to ${ALLOWED_ADMIN_EMAIL} via Google Sign-In` },
          { status: 403 },
        ),
      };
    }

    return { ok: true, user };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: 'Invalid or expired Firebase ID token' },
        { status: 401 },
      ),
    };
  }
}
