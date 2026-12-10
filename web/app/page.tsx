import Image from 'next/image';
import Link from 'next/link';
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
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>Modern Flash</h1>
            <p style={{ margin: '0.35rem 0 0', color: '#a3a3a3', fontSize: '0.9rem' }}>
              Static routes powered by Firestore.
            </p>
          </div>
          <Link
            href="/admin"
            style={{
              padding: '0.45rem 0.85rem',
              borderRadius: 6,
              border: '1px solid #333',
              color: '#f5f5f5',
              textDecoration: 'none',
              fontSize: '0.85rem',
            }}
          >
            Admin
          </Link>
        </header>

        {publishedRoutes.length === 0 ? (
          <p style={{ color: '#a3a3a3' }}>
            No published routes yet. Create one in <Link href="/admin" style={{ color: '#93c5fd' }}>/admin</Link>.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '1rem' }}>
            {publishedRoutes.map((route) => (
              <li
                key={route.id}
                style={{
                  border: '1px solid #262626',
                  borderRadius: 8,
                  padding: '1rem',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'center',
                }}
              >
                {isRenderableImageSrc(route.featuredImage) && (
                  <div
                    style={{
                      position: 'relative',
                      width: 120,
                      height: 80,
                      flexShrink: 0,
                      borderRadius: 6,
                      overflow: 'hidden',
                    }}
                  >
                    <Image
                      src={route.featuredImage}
                      alt={route.featuredImageAlt || route.title}
                      fill
                      sizes="120px"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <Link
                    href={route.slug ? `/${route.slug}` : '/'}
                    style={{ color: '#f5f5f5', textDecoration: 'none', fontWeight: 600, fontSize: '1.05rem' }}
                  >
                    {route.title}
                  </Link>
                  {route.excerpt && (
                    <p style={{ margin: '0.35rem 0 0', color: '#a3a3a3', fontSize: '0.9rem' }}>{route.excerpt}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
