import {
  Badge,
  Button,
  Card,
  CardGrid,
  CtaBand,
  FeaturePillars,
  Hero,
  SectionBand,
} from '@modern-techstack/theme-mpw';
import { listRoutes } from '@/lib/routes';

function isRenderableImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

export default async function HomePage() {
  let publishedRoutes: Awaited<ReturnType<typeof listRoutes>> = [];

  try {
    publishedRoutes = await listRoutes({ status: 'published' });
  } catch (err) {
    console.error('[HomePage] failed to load routes:', err);
    publishedRoutes = [];
  }

  return (
    <>
      <Hero
        eyebrow="Modern Flash"
        title="Vector timelines, engineered for the web."
        subtitle="Static routes powered by Firestore and styled with the Modern WordPress editorial design system."
        primaryAction={{ label: 'Manage routes', href: '/admin' }}
        secondaryAction={{ label: 'Browse published', href: '#routes' }}
        showcase={
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <Badge variant="emerald">Theme Active</Badge>
              <span style={{ fontFamily: 'var(--mpw-font-mono)', fontSize: '0.75rem', color: 'var(--mpw-color-charcoal-4)' }}>
                @modern-techstack/theme-mpw
              </span>
            </div>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.9375rem', color: 'var(--mpw-color-charcoal-3)' }}>
              {publishedRoutes.length} published {publishedRoutes.length === 1 ? 'route' : 'routes'} available.
            </p>
            <Button href="/admin" variant="outline-dark">
              Open Route CMS
            </Button>
          </div>
        }
      />

      <SectionBand
        variant="dark"
        eyebrow="Architecture"
        title="One design system, portable across Next.js apps."
        lead="Import the theme package, wrap your root layout in ThemeShell, and swap entire visual systems cleanly."
      >
        <FeaturePillars
          pillars={[
            {
              title: 'Tokens',
              description: 'Blueberry accents, Charcoal surfaces, EB Garamond display type, and Inter UI typography.',
            },
            {
              title: 'Primitives',
              description: 'Composable Hero, SectionBand, CardGrid, ArticleLayout, and CtaBand components.',
            },
            {
              title: 'Portable',
              description: 'Packaged as an independent npm workspace module ready for any Next.js App Router project.',
            },
          ]}
        />
      </SectionBand>

      <SectionBand
        id="routes"
        variant="light"
        eyebrow="Published Routes"
        title="Routes from Firestore"
        lead="Dynamic pages rendered through the editorial ArticleLayout template."
        headerAction={
          <Button href="/admin" variant="outline-dark">
            New route
          </Button>
        }
      >
        {publishedRoutes.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--mpw-color-charcoal-3)' }}>
            No published routes yet. Create one in the Route CMS.
          </p>
        ) : (
          <CardGrid columns={3}>
            {publishedRoutes.map((route) => (
              <Card
                key={route.id}
                title={route.title}
                href={route.slug ? `/${route.slug}` : '/'}
                excerpt={route.excerpt || undefined}
                badge="Route"
                imageSrc={isRenderableImageSrc(route.featuredImage) ? route.featuredImage : undefined}
                imageAlt={route.featuredImageAlt || route.title}
                footerLabel={route.slug ? `/${route.slug}` : '/'}
              />
            ))}
          </CardGrid>
        )}
      </SectionBand>

      <CtaBand
        title="Get started"
        href="/admin"
        subtitle="Create, edit, and publish static routes in Firestore."
      />
    </>
  );
}
