import { NextResponse, type NextRequest } from 'next/server';
import {
  deleteInfoDice,
  getOrCreateInfoDice,
  isValidVisitorId,
  sanitiseInfoDiceConfig,
  updateInfoDice,
} from '@/lib/infodice';

export async function GET(request: NextRequest) {
  const visitorId = request.nextUrl.searchParams.get('id');

  if (!isValidVisitorId(visitorId)) {
    return NextResponse.json(
      { error: 'Invalid or missing fingerprint id' },
      { status: 400 }
    );
  }

  try {
    const result = await getOrCreateInfoDice(visitorId);
    return NextResponse.json(result);
  } catch (err) {
    console.error('[GET /api/infodice] Error:', err);
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to load infodice' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const payload = body as Record<string, unknown> | null;
  const visitorId = payload?.id;
  const config = sanitiseInfoDiceConfig(payload?.config);

  if (!isValidVisitorId(visitorId)) {
    return NextResponse.json(
      { error: 'Invalid or missing fingerprint id' },
      { status: 400 }
    );
  }

  if (!config) {
    return NextResponse.json(
      { error: 'Invalid InfoDice configuration payload' },
      { status: 400 }
    );
  }

  try {
    const saved = await updateInfoDice(visitorId, config);
    return NextResponse.json({ id: visitorId, config: saved });
  } catch (err) {
    console.error('[PUT /api/infodice] Error:', err);
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to save infodice' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const visitorId = request.nextUrl.searchParams.get('id');

  if (!isValidVisitorId(visitorId)) {
    return NextResponse.json(
      { error: 'Invalid or missing fingerprint id' },
      { status: 400 }
    );
  }

  try {
    await deleteInfoDice(visitorId);
    return NextResponse.json({ id: visitorId, deleted: true });
  } catch (err) {
    console.error('[DELETE /api/infodice] Error:', err);
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to delete infodice' },
      { status: 500 }
    );
  }
}
