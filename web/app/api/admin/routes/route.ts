import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth-server';
import { listRoutes, saveRoute } from '@/lib/routes';
import type { RouteInput } from '@/lib/route-types';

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
    const message = error instanceof Error ? error.message : 'Failed to list routes';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const body = (await request.json()) as RouteInput;
    const route = await saveRoute(body);

    revalidatePath('/');
    if (route.slug) {
      revalidatePath(`/${route.slug}`);
    }

    return NextResponse.json({ ok: true, route }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create route';
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
