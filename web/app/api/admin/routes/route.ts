import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireAuth } from '@/lib/auth-server';
import { parseRouteInput } from '@/lib/route-validation';
import { listRoutes, saveRoute } from '@/lib/routes';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const routes = await listRoutes();
    return NextResponse.json({ ok: true, routes });
  } catch (error) {
    const correlationId = randomUUID();
    console.error(`[admin/routes GET] ${correlationId}:`, error);
    return NextResponse.json(
      { ok: false, error: 'Failed to list routes.', correlationId },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const raw = await request.json();
    const input = parseRouteInput(raw);
    const route = await saveRoute(input);

    revalidatePath('/');
    if (route.slug) {
      revalidatePath(`/${route.slug}`);
    }

    return NextResponse.json({ ok: true, route }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { ok: false, error: error.issues[0]?.message ?? 'Invalid route payload.' },
        { status: 400 },
      );
    }
    const correlationId = randomUUID();
    console.error(`[admin/routes POST] ${correlationId}:`, error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create route.', correlationId },
      { status: 400 },
    );
  }
}
