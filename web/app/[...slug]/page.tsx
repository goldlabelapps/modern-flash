import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RouteView } from '@/components/RouteView';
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
  return {
    title: route.title,
    description: route.excerpt || undefined,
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
