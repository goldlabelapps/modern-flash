import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RouteView } from '@/components/RouteView';
import { getShareFeaturedImage } from '@/lib/route-types';
import { getRouteBySlug, listRoutes } from '@/lib/routes';

type CatchAllProps = {
  params: Promise<{ slug: string[] }>;
};

export async function generateStaticParams() {
  try {
    const routes = await listRoutes({ status: 'published' });
    return routes
      .filter((route) => route.slug.length > 0)
      .map((route) => ({ slug: route.slug.split('/') }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: CatchAllProps): Promise<Metadata> {
  const { slug } = await params;
  const route = await getRouteBySlug(slug.join('/'));
  if (!route || route.status !== 'published') {
    return { title: 'Not Found' };
  }
  // Sharing always uses the light version of the featured image.
  const shareImage = getShareFeaturedImage(route);
  const imageAlt = route.featuredImageAlt || route.title;

  return {
    title: route.title,
    description: route.excerpt || undefined,
    openGraph: {
      title: route.title,
      description: route.excerpt || undefined,
      images: [{ url: shareImage, alt: imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: route.title,
      description: route.excerpt || undefined,
      images: [shareImage],
    },
  };
}

export default async function DynamicRoutePage({ params }: CatchAllProps) {
  const { slug } = await params;
  const route = await getRouteBySlug(slug.join('/'));

  if (!route || route.status !== 'published') {
    notFound();
  }

  return <RouteView route={route} />;
}
