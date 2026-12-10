import Image from 'next/image';
import Link from 'next/link';
import type { RouteDoc } from '@/lib/route-types';

function isRenderableImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

export function RouteView({ route }: { route: RouteDoc }) {
  const extraEntries = Object.entries(route.extraFields);

  return (
    <main
      style={{
        width: '100vw',
        height: '100dvh',
        overflowY: 'auto',
        boxSizing: 'border-box',
        padding: '2rem',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        background: '#0a0a0a',
        color: '#f5f5f5',
      }}
    >
      <article style={{ maxWidth: 780, margin: '0 auto' }}>
        <nav style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <Link href="/" style={{ color: '#a3a3a3', textDecoration: 'none' }}>
            ← Home
          </Link>
          <Link href="/admin" style={{ color: '#a3a3a3', textDecoration: 'none' }}>
            Admin
          </Link>
        </nav>

        <header style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ margin: 0, fontSize: '2rem', lineHeight: 1.2 }}>{route.title}</h1>
          {route.excerpt && (
            <p style={{ margin: '0.75rem 0 0', color: '#a3a3a3', fontSize: '1.05rem', lineHeight: 1.5 }}>
              {route.excerpt}
            </p>
          )}
        </header>

        {isRenderableImageSrc(route.featuredImage) && (
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              marginBottom: '1.75rem',
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid #262626',
            }}
          >
            <Image
              src={route.featuredImage}
              alt={route.featuredImageAlt || route.title}
              fill
              priority
              sizes="(max-width: 820px) 100vw, 780px"
              style={{ objectFit: 'cover' }}
            />
          </div>
        )}

        {route.body && (
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: '1rem', color: '#e5e5e5' }}>
            {route.body}
          </div>
        )}

        {extraEntries.length > 0 && (
          <section style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid #262626' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem', color: '#a3a3a3' }}>Fields</h2>
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.4rem 1rem', fontSize: '0.9rem' }}>
              {extraEntries.map(([key, value]) => (
                <div key={key} style={{ display: 'contents' }}>
                  <dt style={{ color: '#a3a3a3', fontWeight: 600 }}>{key}</dt>
                  <dd style={{ margin: 0, color: '#e5e5e5' }}>
                    {typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
                      ? String(value)
                      : JSON.stringify(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </article>
    </main>
  );
}
