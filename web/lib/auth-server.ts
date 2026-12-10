import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '@/lib/firebase-admin';

export type AuthResult =
  | { ok: true; user: DecodedIdToken }
  | { ok: false; response: NextResponse };

function getAllowedAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS ?? '';
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAllowedAdminEmail(email?: string | null): boolean {
  if (typeof email !== 'string') return false;
  const allowlist = getAllowedAdminEmails();
  if (allowlist.size === 0) return false;
  return allowlist.has(email.trim().toLowerCase());
}

/**
 * Verify the Firebase ID token from the Authorization Bearer header.
 * Enforces Google sign-in and restricts access to ADMIN_EMAILS.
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
          { ok: false, error: 'Access restricted to authorised administrators.' },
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
