import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getAdminStorage } from '@/lib/firebase-admin';
import {
  INFODICE_COLLECTION,
  getOrCreateInfoDice,
  isValidVisitorId,
  updateInfoDice,
} from '@/lib/infodice';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB cap for 512x512 face WebP

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart form data' }, { status: 400 });
  }

  const visitorId = formData.get('id');
  const faceRaw = formData.get('face');
  const file = formData.get('file');

  if (!isValidVisitorId(visitorId)) {
    return NextResponse.json(
      { error: 'Invalid or missing fingerprint id' },
      { status: 400 }
    );
  }

  const faceNum = Number(faceRaw);
  if (!Number.isInteger(faceNum) || faceNum < 1 || faceNum > 6) {
    return NextResponse.json(
      { error: 'Face must be an integer between 1 and 6' },
      { status: 400 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
  }

  const ext = ALLOWED_MIME_EXT[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: 'Unsupported image type. Use PNG, JPEG, WebP, or GIF.' },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: 'Image file must be between 1 byte and 2 MB' },
      { status: 400 }
    );
  }

  const storage = getAdminStorage();
  if (!storage) {
    return NextResponse.json(
      { error: 'Firebase Storage Admin is not configured' },
      { status: 500 }
    );
  }

  try {
    const bucket = storage.bucket();
    const objectPath = `${INFODICE_COLLECTION}/${visitorId}/face-${faceNum}.${ext}`;
    const downloadToken = randomUUID();
    const buffer = Buffer.from(await file.arrayBuffer());

    const storageFile = bucket.file(objectPath);
    await storageFile.save(buffer, {
      resumable: false,
      metadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000',
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
    });

    // Remove any previous format variants for this face so only one file is stored per face
    const otherExts = Object.values(ALLOWED_MIME_EXT).filter((e) => e !== ext);
    await Promise.all(
      otherExts.map((oldExt) =>
        bucket
          .file(`${INFODICE_COLLECTION}/${visitorId}/face-${faceNum}.${oldExt}`)
          .delete({ ignoreNotFound: true }),
      ),
    );

    const iconUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(objectPath)}?alt=media&token=${downloadToken}`;

    const { config } = await getOrCreateInfoDice(visitorId);
    const updatedFaces = config.faces.map((f) =>
      f.face === faceNum ? { ...f, icon: iconUrl } : f
    );
    const updatedConfig = {
      ...config,
      faces: updatedFaces,
    };

    await updateInfoDice(visitorId, updatedConfig);

    return NextResponse.json({
      id: visitorId,
      face: faceNum,
      iconUrl,
      config: updatedConfig,
    });
  } catch (err) {
    console.error('[POST /api/infodice/upload] Error:', err);
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to upload face image' },
      { status: 500 }
    );
  }
}
