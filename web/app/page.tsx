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
    const routes = await listRoutes({ status: 'published' });
    publishedRoutes = routes.filter((route) => route.slug.length > 0);
  } catch (err) {
    console.error('[HomePage] failed to load routes:', err);
    publishedRoutes = [];
  }

  return (
    <>
      <SectionBand
        id="routes"
        variant="light"
        eyebrow="Published Routes"
        title="Routes from Firestore"
        lead="Static and dynamic pages published through the Route CMS."
        headerAction={
          <Button href="/admin" variant="outline-dark">
            Admin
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
                href={`/${route.slug}`}
                excerpt={route.excerpt || undefined}
                badge="Route"
                imageSrc={isRenderableImageSrc(route.featuredImage) ? route.featuredImage : undefined}
                imageAlt={route.featuredImageAlt || route.title}
                footerLabel={`/${route.slug}`}
              />
            ))}
          </CardGrid>
        )}
      </SectionBand>

      <Hero
        eyebrow="Modern Flash"
        title="Code is free. Knowing how to use it properly is the craft."
        subtitle="Modern Flash is open-source vector animation and timeline engineering for the web. Spend 25 years learning what the code is and how to use it properly, or spend £25 on the book and follow the instructions."
        primaryAction={{ label: 'Buy The Book', href: 'https://modern-publishing.pro/books/modern-flash/' }}
        secondaryAction={{
          label: (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>Download</span>
            </span>
          ) as unknown as string,
          href: 'https://github.com/modern-techstack/modern-flash',
        }}
        showcase={
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://modern-publishing.pro/books/modern-flash/"
              style={{ flex: '0 0 auto', display: 'block', lineHeight: 0 }}
            >
              <img
                src="/modern-flash-cover.jpg"
                alt="Modern Flash book cover"
                width={150}
                height={200}
                style={{
                  width: '150px',
                  height: 'auto',
                  borderRadius: '4px',
                  display: 'block',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
                }}
              />
            </a>
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Badge variant="emerald">Code is Free</Badge>
                <span style={{ fontFamily: 'var(--mpw-font-mono)', fontSize: '0.75rem', color: 'var(--mpw-color-charcoal-4)' }}>
                  modern-techstack/modern-flash
                </span>
              </div>
              <p style={{ margin: '0 0 1rem', fontSize: '0.9375rem', color: 'var(--mpw-color-charcoal-3)' }}>
                Clone the full repository for free, or pick up the book for £25 and put 25 years of experience to work straight away.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Button href="https://modern-publishing.pro/books/modern-flash/" variant="primary">
                  Buy The Book
                </Button>
              </div>
            </div>
          </div>
        }
      />

      <SectionBand
        variant="dark"
        eyebrow="25 Years or £25"
        title="The repository gives you the code. The book gives you the judgement."
        lead="Every MovieClip, stage controller, and Shadow DOM player is free on GitHub. The book explains why it is built that way and how to use it properly."
      >
        <FeaturePillars
          pillars={[
            {
              title: 'Open-Source Code',
              description: 'The complete React, TypeScript, and Web Component runtime lives on GitHub at modern-techstack/modern-flash.',
            },
            {
              title: '25 Years of Practice',
              description: 'Timeline discipline, vector stage architecture, and production trade-offs distilled into clear instructions.',
            },
            {
              title: 'The £25 Manual',
              description: 'Skip decades of trial and error. Read Modern Flash at modern-publishing.pro/books/modern-flash/ and follow the steps.',
            },
          ]}
        />
      </SectionBand>

      <CtaBand
        title="Follow the instructions"
        href="https://modern-publishing.pro/books/modern-flash/"
        subtitle="Code is free on GitHub. Spend £25 on the Modern Flash book and build properly from day one."
      />
    </>
  );
}
