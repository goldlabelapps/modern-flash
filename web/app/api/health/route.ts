import { NextResponse } from 'next/server';
import { adminApp, adminDb } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

/**
 * Verify server-side connectivity between the Next.js API and Firebase.
 */
export async function GET() {
  try {
    const collections = await adminDb.listCollections();
    return NextResponse.json({
      ok: true,
      projectId: adminApp.options.projectId ?? null,
      collections: collections.map((col) => col.id),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Firebase error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
