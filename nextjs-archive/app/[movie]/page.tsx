import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StageWrapper } from '../../components/StageWrapper';
import { getMovieBySlug, MOVIE_ROUTES, SITE_NAME, SITE_URL } from '../../lib/movies';

export const dynamic = 'force-static';
export const dynamicParams = false;

interface MoviePageProps {
  params: Promise<{ movie: string }>;
}

export function generateStaticParams(): Array<{ movie: string }> {
  return MOVIE_ROUTES.map((entry) => ({
    movie: entry.slug,
  }));
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { movie } = await params;
  const entry = getMovieBySlug(movie);

  if (!entry) {
    return {
      title: 'Stage Not Found',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalPath = `/${entry.slug}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const ogImage = entry.ogImage ?? {
    url: '/icon-512.png',
    width: 512,
    height: 512,
    alt: `${entry.title} on ${SITE_NAME}`,
  };

  const pwaBase = entry.pwa ? `/pwa/${entry.slug}` : null;
  const hasSvgIcon = pwaBase
    ? fs.existsSync(path.join(process.cwd(), 'public', 'pwa', entry.slug, 'icon.svg'))
    : false;

  return {
    title: entry.title,
    description: entry.description,
    keywords: entry.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    ...(pwaBase
      ? {
          manifest: `${pwaBase}/manifest.json`,
          icons: {
            icon: [
              ...(hasSvgIcon ? [{ url: `${pwaBase}/icon.svg`, type: 'image/svg+xml' }] : []),
              { url: `${pwaBase}/icon-192.png`, sizes: '192x192', type: 'image/png' },
              { url: `${pwaBase}/icon-512.png`, sizes: '512x512', type: 'image/png' },
            ],
            apple: [
              { url: `${pwaBase}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
            ],
          },
          appleWebApp: {
            capable: true,
            statusBarStyle: 'default',
            title: entry.title,
          },
        }
      : {}),
    openGraph: {
      type: 'website',
      locale: 'en_GB',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${entry.title} | ${SITE_NAME}`,
      description: entry.description,
      images: [ogImage],
    },
    twitter: {
      card: entry.ogImage ? 'summary_large_image' : 'summary',
      title: `${entry.title} | ${SITE_NAME}`,
      description: entry.description,
      images: [ogImage.url],
    },
  };
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { movie } = await params;
  const entry = getMovieBySlug(movie);

  if (!entry) {
    notFound();
  }

  return (
    <section
      aria-label={`${entry.title} Flash Stage`}
      style={{
        width: '100%',
        height: '100%',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
      }}
    >
      <StageWrapper
        movie={entry.movie}
        slug={entry.slug}
        loop={entry.loop}
        speed={entry.speed}
        showHomeButton={entry.showHomeButton}
      />
    </section>
  );
}
