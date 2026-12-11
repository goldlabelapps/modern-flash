import 'server-only';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase-admin';
import { deleteImagesForRoute } from '@/lib/images';
import {
  RESERVED_ROUTE_FIELDS,
  RESERVED_ROUTE_PREFIXES,
  type RouteDoc,
  type RouteInput,
  type RouteStatus,
} from '@/lib/route-types';

const ROUTES_COLLECTION = 'routes';
const HOME_DOC_ID = '@home';

export function normaliseSlug(raw: string): string {
  return raw
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/{2,}/g, '/');
}

export function validateSlug(slug: string): string | null {
  if (slug === '') {
    return null;
  }
  const segments = slug.split('/');
  if (RESERVED_ROUTE_PREFIXES.has(segments[0].toLowerCase())) {
    return `Route slug cannot start with reserved prefix "${segments[0]}".`;
  }
  for (const segment of segments) {
    if (!segment || segment === '.' || segment === '..') {
      return 'Route slug contains an invalid path segment.';
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(segment)) {
      return `Invalid characters in segment "${segment}". Use letters, numbers, ".", "_", or "-".`;
    }
  }
  return null;
}

export function slugToDocId(slug: string): string {
  const clean = normaliseSlug(slug);
  if (!clean) {
    return HOME_DOC_ID;
  }
  return clean.replace(/\//g, '__');
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date(0).toISOString();
}

function deserialiseRoute(id: string, data: Record<string, unknown>): RouteDoc {
  const extraFields: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (!RESERVED_ROUTE_FIELDS.has(key)) {
      extraFields[key] = value instanceof Timestamp ? value.toDate().toISOString() : value;
    }
  }

  return {
    id,
    slug: typeof data.slug === 'string' ? normaliseSlug(data.slug) : '',
    title: typeof data.title === 'string' ? data.title : '',
    body: typeof data.body === 'string' ? data.body : '',
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    featuredImage: typeof data.featuredImage === 'string' ? data.featuredImage : '',
    featuredImageDark: typeof data.featuredImageDark === 'string' ? data.featuredImageDark : '',
    featuredImageAlt: typeof data.featuredImageAlt === 'string' ? data.featuredImageAlt : '',
    status: data.status === 'published' ? 'published' : 'draft',
    order: typeof data.order === 'number' && Number.isFinite(data.order) ? data.order : null,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
    extraFields,
  };
}

export async function listRoutes(options?: { status?: RouteStatus }): Promise<RouteDoc[]> {
  const col = adminDb.collection(ROUTES_COLLECTION);
  const snapshot = options?.status
    ? await col.where('status', '==', options.status).get()
    : await col.get();

  const routes = snapshot.docs.map((doc) => deserialiseRoute(doc.id, doc.data()));
  routes.sort((a, b) => {
    const aHasOrder = typeof a.order === 'number';
    const bHasOrder = typeof b.order === 'number';
    if (aHasOrder && bHasOrder) {
      if (a.order !== b.order) {
        return (a.order as number) - (b.order as number);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    }
    if (aHasOrder) return -1;
    if (bHasOrder) return 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
  return routes;
}

export async function getRouteById(id: string): Promise<RouteDoc | null> {
  const doc = await adminDb.collection(ROUTES_COLLECTION).doc(id).get();
  if (!doc.exists) {
    return null;
  }
  return deserialiseRoute(doc.id, doc.data() ?? {});
}

export async function getRouteBySlug(rawSlug: string): Promise<RouteDoc | null> {
  const slug = normaliseSlug(rawSlug);
  const docId = slugToDocId(slug);
  const byId = await getRouteById(docId);
  if (byId) {
    return byId;
  }

  const snap = await adminDb
    .collection(ROUTES_COLLECTION)
    .where('slug', '==', slug)
    .limit(1)
    .get();

  if (snap.empty) {
    return null;
  }
  const doc = snap.docs[0];
  return deserialiseRoute(doc.id, doc.data());
}

function sanitiseExtraFields(extraFields?: Record<string, unknown>): Record<string, unknown> {
  if (!extraFields || typeof extraFields !== 'object' || Array.isArray(extraFields)) {
    return {};
  }
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(extraFields)) {
    const trimmedKey = key.trim();
    if (!trimmedKey || RESERVED_ROUTE_FIELDS.has(trimmedKey) || value === undefined) {
      continue;
    }
    clean[trimmedKey] = value;
  }
  return clean;
}

export async function saveRoute(input: RouteInput, existingId?: string): Promise<RouteDoc> {
  const slug = normaliseSlug(input.slug ?? '');
  const slugError = validateSlug(slug);
  if (slugError) {
    throw new Error(slugError);
  }

  const title = (input.title ?? '').trim();
  if (!title) {
    throw new Error('Title is required.');
  }

  const targetId = slugToDocId(slug);
  const col = adminDb.collection(ROUTES_COLLECTION);
  const now = FieldValue.serverTimestamp();

  let existingCreatedAt: unknown = now;

  if (existingId) {
    const existingSnap = await col.doc(existingId).get();
    if (!existingSnap.exists) {
      throw new Error('Route not found.');
    }
    const existingData = existingSnap.data() ?? {};
    existingCreatedAt = existingData.createdAt ?? now;

    if (existingId !== targetId) {
      const targetSnap = await col.doc(targetId).get();
      if (targetSnap.exists) {
        throw new Error(`A route already exists at "/${slug}".`);
      }
    }
  } else {
    const targetSnap = await col.doc(targetId).get();
    if (targetSnap.exists) {
      throw new Error(`A route already exists at "/${slug}".`);
    }
  }

  const extra = sanitiseExtraFields(input.extraFields);

  const order = typeof input.order === 'number' && Number.isFinite(input.order) ? input.order : null;

  const payload: Record<string, unknown> = {
    ...extra,
    slug,
    title,
    body: typeof input.body === 'string' ? input.body : '',
    excerpt: typeof input.excerpt === 'string' ? input.excerpt : '',
    featuredImage: typeof input.featuredImage === 'string' ? input.featuredImage.trim() : '',
    featuredImageDark:
      typeof input.featuredImageDark === 'string' ? input.featuredImageDark.trim() : '',
    featuredImageAlt: typeof input.featuredImageAlt === 'string' ? input.featuredImageAlt.trim() : '',
    status: input.status === 'published' ? 'published' : 'draft',
    ...(order !== null ? { order } : {}),
    createdAt: existingCreatedAt,
    updatedAt: now,
  };

  // Replace the target document cleanly so removed extraFields do not linger.
  await col.doc(targetId).set(payload);

  if (existingId && existingId !== targetId) {
    await col.doc(existingId).delete();
  }

  const saved = await getRouteById(targetId);
  if (!saved) {
    throw new Error('Failed to read back saved route.');
  }
  return saved;
}

export async function deleteRoute(id: string): Promise<RouteDoc | null> {
  const existing = await getRouteById(id);
  if (!existing) {
    return null;
  }
  await Promise.all([
    deleteImagesForRoute({
      slug: existing.slug,
      featuredImage: existing.featuredImage,
      featuredImageDark: existing.featuredImageDark,
      extraFields: existing.extraFields,
    }),
    adminDb.collection(ROUTES_COLLECTION).doc(id).delete(),
  ]);
  return existing;
}
