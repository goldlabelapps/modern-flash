import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth-server';
import { processAndUploadImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: 'Missing image file.' }, { status: 400 });
    }

    const routeSlugValue = formData.get('routeSlug');
    const altValue = formData.get('alt');
    const themeValue = formData.get('theme');
    const theme = themeValue === 'dark' ? 'dark' : 'light';
    const buffer = Buffer.from(await file.arrayBuffer());

    const image = await processAndUploadImage({
      buffer,
      originalName: file.name || 'upload',
      mimeType: file.type,
      routeSlug: typeof routeSlugValue === 'string' ? routeSlugValue : null,
      alt: typeof altValue === 'string' ? altValue : '',
      theme,
      uploadedBy: auth.user.email ?? 'unknown',
    });

    return NextResponse.json({ ok: true, image }, { status: 201 });
  } catch (error) {
    const correlationId = randomUUID();
    console.error(`[admin/images POST] ${correlationId}:`, error);
    return NextResponse.json(
      { ok: false, error: 'Image upload failed.', correlationId },
      { status: 400 },
    );
  }
}
