import 'server-only';
import { randomUUID } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import sharp from 'sharp';
import { adminDb, adminStorage } from '@/lib/firebase-admin';

const IMAGES_COLLECTION = 'images';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export interface ImageVariantMeta {
  path: string;
  url: string;
  width: number;
  height: number;
  size: number;
  contentType: string;
}

export type ImageThemeMode = 'light' | 'dark';

export interface UploadedImageMeta {
  id: string;
  originalName: string;
  originalMimeType: string;
  originalSize: number;
  originalWidth: number | null;
  originalHeight: number | null;
  routeSlug: string | null;
  alt: string;
  theme: ImageThemeMode;
  bucket: string;
  variants: {
    main: ImageVariantMeta;
    thumb: ImageVariantMeta;
  };
  uploadedBy: string;
}

function buildDownloadUrl(bucketName: string, objectPath: string, token: string): string {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;
}

async function encodeVariant(
  input: Buffer,
  maxDimension: number,
  quality: number,
): Promise<{ buffer: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input)
    .rotate()
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
  };
}

export async function processAndUploadImage(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  routeSlug?: string | null;
  alt?: string;
  theme?: ImageThemeMode;
  uploadedBy: string;
}): Promise<UploadedImageMeta> {
  const {
    buffer,
    originalName,
    mimeType,
    routeSlug = null,
    alt = '',
    theme = 'light',
    uploadedBy,
  } = params;

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error(`Unsupported image type "${mimeType}". Use JPEG, PNG, WebP, GIF, or AVIF.`);
  }
  if (buffer.byteLength === 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds 20 MB upload limit.');
  }

  const sourceMeta = await sharp(buffer).metadata();
  const [main, thumb] = await Promise.all([
    encodeVariant(buffer, 1600, 82),
    encodeVariant(buffer, 480, 78),
  ]);

  const id = randomUUID();
  const bucket = adminStorage.bucket();
  const bucketName = bucket.name;

  const mainPath = `cms-images/${id}/main.webp`;
  const thumbPath = `cms-images/${id}/thumb.webp`;
  const mainToken = randomUUID();
  const thumbToken = randomUUID();

  await Promise.all([
    bucket.file(mainPath).save(main.buffer, {
      resumable: false,
      metadata: {
        contentType: 'image/webp',
        cacheControl: 'public, max-age=31536000, immutable',
        metadata: {
          firebaseStorageDownloadTokens: mainToken,
        },
      },
    }),
    bucket.file(thumbPath).save(thumb.buffer, {
      resumable: false,
      metadata: {
        contentType: 'image/webp',
        cacheControl: 'public, max-age=31536000, immutable',
        metadata: {
          firebaseStorageDownloadTokens: thumbToken,
        },
      },
    }),
  ]);

  const variants = {
    main: {
      path: mainPath,
      url: buildDownloadUrl(bucketName, mainPath, mainToken),
      width: main.width,
      height: main.height,
      size: main.buffer.byteLength,
      contentType: 'image/webp',
    },
    thumb: {
      path: thumbPath,
      url: buildDownloadUrl(bucketName, thumbPath, thumbToken),
      width: thumb.width,
      height: thumb.height,
      size: thumb.buffer.byteLength,
      contentType: 'image/webp',
    },
  };

  const docData = {
    id,
    originalName,
    originalMimeType: mimeType,
    originalSize: buffer.byteLength,
    originalWidth: sourceMeta.width ?? null,
    originalHeight: sourceMeta.height ?? null,
    routeSlug: routeSlug || null,
    alt: alt.trim(),
    theme,
    bucket: bucketName,
    variants,
    uploadedBy,
    createdAt: FieldValue.serverTimestamp(),
  };

  await adminDb.collection(IMAGES_COLLECTION).doc(id).set(docData);

  return {
    id,
    originalName,
    originalMimeType: mimeType,
    originalSize: buffer.byteLength,
    originalWidth: sourceMeta.width ?? null,
    originalHeight: sourceMeta.height ?? null,
    routeSlug: routeSlug || null,
    alt: alt.trim(),
    theme,
    bucket: bucketName,
    variants,
    uploadedBy,
  };
}

function extractStorageObjectFromUrl(rawUrl: string): { bucket?: string; objectPath: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname !== 'firebasestorage.googleapis.com') {
      return null;
    }
    const match = /^\/v0\/b\/([^/]+)\/o\/(.+)$/.exec(parsed.pathname);
    if (!match) {
      return null;
    }
    return {
      bucket: decodeURIComponent(match[1]),
      objectPath: decodeURIComponent(match[2]),
    };
  } catch {
    return null;
  }
}

/**
 * Deletes all Firebase Storage objects and Firestore `images` metadata
 * associated with a route (matched by `routeSlug` or referenced URLs).
 */
export async function deleteImagesForRoute(params: {
  slug: string;
  featuredImage?: string;
  featuredImageDark?: string;
  extraFields?: Record<string, unknown>;
}): Promise<void> {
  const { slug, featuredImage, featuredImageDark, extraFields } = params;
  const defaultBucket = adminStorage.bucket();

  const imageDocIds = new Set<string>();
  const prefixIds = new Set<string>();
  const pathsByBucket = new Map<string, Set<string>>();

  const addPath = (bucketName: string, objectPath: string) => {
    if (!objectPath) return;
    let set = pathsByBucket.get(bucketName);
    if (!set) {
      set = new Set<string>();
      pathsByBucket.set(bucketName, set);
    }
    set.add(objectPath);
  };

  // 1. Match any images uploaded for this route slug.
  const slugCandidates = slug ? [slug, `/${slug}`] : ['', '@home'];
  const snap = await adminDb
    .collection(IMAGES_COLLECTION)
    .where('routeSlug', 'in', slugCandidates)
    .get();

  for (const doc of snap.docs) {
    imageDocIds.add(doc.id);
    const data = doc.data();
    const bucketName = typeof data.bucket === 'string' && data.bucket ? data.bucket : defaultBucket.name;
    const variants = data.variants as
      | { main?: { path?: unknown }; thumb?: { path?: unknown } }
      | undefined;
    if (typeof variants?.main?.path === 'string') {
      addPath(bucketName, variants.main.path);
    }
    if (typeof variants?.thumb?.path === 'string') {
      addPath(bucketName, variants.thumb.path);
    }
  }

  // 2. Match any Firebase Storage image URLs referenced on the route itself.
  const urlCandidates: string[] = [];
  if (typeof featuredImage === 'string' && featuredImage) {
    urlCandidates.push(featuredImage);
  }
  if (typeof featuredImageDark === 'string' && featuredImageDark) {
    urlCandidates.push(featuredImageDark);
  }
  if (extraFields) {
    for (const value of Object.values(extraFields)) {
      if (typeof value === 'string' && value.includes('firebasestorage.googleapis.com')) {
        urlCandidates.push(value);
      }
    }
  }

  for (const url of urlCandidates) {
    const parsed = extractStorageObjectFromUrl(url);
    if (!parsed) continue;
    const bucketName = parsed.bucket || defaultBucket.name;

    const cmsMatch = /^cms-images\/([^/]+)\//.exec(parsed.objectPath);
    if (cmsMatch) {
      imageDocIds.add(cmsMatch[1]);
      prefixIds.add(`${bucketName}\0${cmsMatch[1]}`);
    } else {
      addPath(bucketName, parsed.objectPath);
    }
  }

  const deletions: Promise<unknown>[] = [];

  for (const [bucketName, paths] of pathsByBucket.entries()) {
    const bucket = bucketName === defaultBucket.name ? defaultBucket : adminStorage.bucket(bucketName);
    for (const objectPath of paths) {
      deletions.push(bucket.file(objectPath).delete({ ignoreNotFound: true }));
    }
  }

  for (const entry of prefixIds) {
    const [bucketName, imageId] = entry.split('\0');
    const bucket = bucketName === defaultBucket.name ? defaultBucket : adminStorage.bucket(bucketName);
    deletions.push(
      bucket
        .getFiles({ prefix: `cms-images/${imageId}/` })
        .then(([files]) => Promise.all(files.map((file) => file.delete({ ignoreNotFound: true }))))
    );
  }

  for (const docId of imageDocIds) {
    deletions.push(adminDb.collection(IMAGES_COLLECTION).doc(docId).delete());
  }

  await Promise.all(deletions);
}
