import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

/**
 * Verify server-side connectivity between the Next.js API and Firebase
 * without disclosing internal project identifiers or raw error details.
 */
export async function GET() {
  try {
    await adminDb.listCollections();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[health] Firebase connectivity check failed:', error);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
