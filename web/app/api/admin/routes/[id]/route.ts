import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth-server';
import { deleteRoute, getRouteById, saveRoute } from '@/lib/routes';
import type { RouteInput } from '@/lib/route-types';

export const dynamic = 'force-dynamic';

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteParams) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const route = await getRouteById(id);
  if (!route) {
    return NextResponse.json({ ok: false, error: 'Route not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, route });
}

export async function PUT(request: NextRequest, context: RouteParams) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const previous = await getRouteById(id);

  try {
    const body = (await request.json()) as RouteInput;
    const route = await saveRoute(body, id);

    revalidatePath('/');
    if (previous?.slug) {
      revalidatePath(`/${previous.slug}`);
    }
    if (route.slug) {
      revalidatePath(`/${route.slug}`);
    }

    return NextResponse.json({ ok: true, route });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update route';
    const status = message === 'Route not found.' ? 404 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function DELETE(request: NextRequest, context: RouteParams) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;

  try {
    const deleted = await deleteRoute(id);
    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Route not found' }, { status: 404 });
    }

    revalidatePath('/');
    if (deleted.slug) {
      revalidatePath(`/${deleted.slug}`);
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete route';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
