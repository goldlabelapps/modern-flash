export type RouteStatus = 'draft' | 'published';

export interface RouteDoc {
  id: string;
  slug: string;
  title: string;
  body: string;
  excerpt: string;
  featuredImage: string;
  featuredImageAlt: string;
  status: RouteStatus;
  order: number | null;
  createdAt: string;
  updatedAt: string;
  extraFields: Record<string, unknown>;
}

export interface RouteInput {
  slug: string;
  title: string;
  body?: string;
  excerpt?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  status?: RouteStatus;
  order?: number | null;
  extraFields?: Record<string, unknown>;
}

export const RESERVED_ROUTE_FIELDS = new Set([
  'id',
  'slug',
  'title',
  'body',
  'excerpt',
  'featuredImage',
  'featuredImageAlt',
  'status',
  'order',
  'createdAt',
  'updatedAt',
]);

export const RESERVED_ROUTE_PREFIXES = new Set(['admin', 'api', '_next']);
