import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { requireAuth } from '@/lib/auth-server';
import { parseRouteInput } from '@/lib/route-validation';
import { deleteRoute, getRouteById, saveRoute } from '@/lib/routes';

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
    const raw = await request.json();
    const input = parseRouteInput(raw);
    const route = await saveRoute(input, id);

    revalidatePath('/');
    if (previous?.slug) {
      revalidatePath(`/${previous.slug}`);
    }
    if (route.slug) {
      revalidatePath(`/${route.slug}`);
    }

    return NextResponse.json({ ok: true, route });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { ok: false, error: error.issues[0]?.message ?? 'Invalid route payload.' },
        { status: 400 },
      );
    }
    if (error instanceof Error && error.message === 'Route not found.') {
      return NextResponse.json({ ok: false, error: 'Route not found.' }, { status: 404 });
    }
    const correlationId = randomUUID();
    console.error(`[admin/routes PUT] ${correlationId}:`, error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update route.', correlationId },
      { status: 400 },
    );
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
    const correlationId = randomUUID();
    console.error(`[admin/routes DELETE] ${correlationId}:`, error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete route.', correlationId },
      { status: 500 },
    );
  }
}
