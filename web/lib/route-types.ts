export type RouteStatus = 'draft' | 'published';

export type FeaturedImageTheme = 'light' | 'dark';

export interface RouteDoc {
  id: string;
  slug: string;
  title: string;
  body: string;
  excerpt: string;
  featuredImage: string;
  featuredImageDark: string;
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
  featuredImageDark?: string;
  featuredImageAlt?: string;
  status?: RouteStatus;
  order?: number | null;
  extraFields?: Record<string, unknown>;
}

/**
 * Resolves the featured image URL for the requested display theme,
 * falling back to the primary light image when no dark variant is set.
 */
export function resolveRouteFeaturedImage(
  route: Pick<RouteDoc, 'featuredImage' | 'featuredImageDark'>,
  theme: FeaturedImageTheme = 'light',
): string {
  if (theme === 'dark' && route.featuredImageDark.trim()) {
    return route.featuredImageDark;
  }
  return route.featuredImage;
}

/**
 * Returns the featured image URL used for social sharing and Open Graph metadata.
 * Sharing always uses the light version.
 */
export function getShareFeaturedImage(route: Pick<RouteDoc, 'featuredImage'>): string {
  return route.featuredImage.trim() || '/modern-flash-og.png';
}

export const RESERVED_ROUTE_FIELDS = new Set([
  'id',
  'slug',
  'title',
  'body',
  'excerpt',
  'featuredImage',
  'featuredImageDark',
  'featuredImageAlt',
  'status',
  'order',
  'createdAt',
  'updatedAt',
]);

export const RESERVED_ROUTE_PREFIXES = new Set(['admin', 'api', '_next']);
