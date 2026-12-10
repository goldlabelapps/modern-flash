import { ArticleLayout, type ArticleField } from '@modern-techstack/theme-mpw';
import { EditRouteButton } from '@/components/EditRouteButton';
import type { RouteDoc } from '@/lib/route-types';

function isRenderableImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

export function RouteView({ route }: { route: RouteDoc }) {
  const fields: ArticleField[] = Object.entries(route.extraFields).map(([key, value]) => ({
    label: key,
    value:
      typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
        ? String(value)
        : JSON.stringify(value),
  }));

  return (
    <>
      <EditRouteButton routeId={route.id} />
      <ArticleLayout
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: route.title },
        ]}
        badge="Published"
        title={route.title}
        excerpt={route.excerpt || undefined}
        featuredImage={
          isRenderableImageSrc(route.featuredImage)
            ? {
                src: route.featuredImage,
                alt: route.featuredImageAlt || route.title,
              }
            : undefined
        }
        fields={fields}
        backLink={{ label: 'Back to Home', href: '/' }}
      >
        {route.body || null}
      </ArticleLayout>
    </>
  );
}
