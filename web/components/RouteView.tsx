'use client';

import { useEffect, useState } from 'react';
import { ArticleLayout, type ArticleField } from '@modern-techstack/theme-mpw';
import { EditRouteButton } from '@/components/EditRouteButton';
import { FlashRoutePlayer } from '@/components/FlashRoutePlayer';
import { resolveRouteFeaturedImage, type RouteDoc } from '@/lib/route-types';

function isRenderableImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

function getValidSwfSrc(extraFields: Record<string, unknown>): string | null {
  const raw = extraFields.swf;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const hasValidPrefix =
    trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
  if (!hasValidPrefix) return null;
  const pathPart = trimmed.split('?')[0].split('#')[0].toLowerCase();
  if (!pathPart.endsWith('.js') && !pathPart.endsWith('.swf')) return null;
  return trimmed;
}

export function RouteView({ route }: { route: RouteDoc }) {
  const swfSrc = getValidSwfSrc(route.extraFields);
  const featuredImageSrc = resolveRouteFeaturedImage(route, 'light');
  const hasFeaturedImage = isRenderableImageSrc(featuredImageSrc);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(swfSrc));
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    setIsFullscreen(Boolean(swfSrc));
  }, [route.id, swfSrc]);

  useEffect(() => {
    if (!isFullscreen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isFullscreen]);

  const fields: ArticleField[] = Object.entries(route.extraFields).map(([key, value]) => ({
    label: key,
    value:
      typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
        ? String(value)
        : JSON.stringify(value),
  }));

  const launchMedia = swfSrc ? (
    hasFeaturedImage ? (
      <button
        type="button"
        onClick={() => setIsFullscreen(true)}
        aria-label={`Launch ${route.title} Flash movie`}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          padding: 0,
          margin: 0,
          border: 0,
          background: 'transparent',
          cursor: 'pointer',
        }}
      >
        <img
          src={featuredImageSrc}
          alt={route.featuredImageAlt || route.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </button>
    ) : (
      <button
        type="button"
        onClick={() => setIsFullscreen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          padding: '1.5rem',
          border: 0,
          backgroundColor: '#111318',
          color: '#ffffff',
          fontFamily: 'var(--font-ibm-plex-mono), monospace',
          fontSize: '0.875rem',
          cursor: 'pointer',
        }}
      >
        Launch Flash Movie
      </button>
    )
  ) : undefined;

  return (
    <>
      <EditRouteButton routeId={route.id} />

      {swfSrc && isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={route.title || 'Flash Movie'}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100dvh',
            margin: 0,
            padding: 0,
            borderRadius: 0,
            overflow: 'hidden',
            overscrollBehavior: 'none',
            backgroundColor: '#111318',
            zIndex: 9999,
          }}
        >
          <FlashRoutePlayer src={swfSrc} title={route.title} soundEnabled={soundEnabled} />
          <div
            style={{
              position: 'fixed',
              top: '16px',
              right: '16px',
              zIndex: 10000,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
              aria-pressed={!soundEnabled}
              style={{
                width: '40px',
                height: '40px',
                padding: 0,
                borderRadius: '9999px',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                backgroundColor: 'rgba(17, 19, 24, 0.72)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)',
              }}
            >
              {soundEnabled ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Close Flash movie"
              style={{
                width: '40px',
                height: '40px',
                padding: 0,
                borderRadius: '9999px',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                backgroundColor: 'rgba(17, 19, 24, 0.72)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)',
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div
        aria-hidden={Boolean(swfSrc && isFullscreen)}
        style={swfSrc && isFullscreen ? { visibility: 'hidden' } : undefined}
      >
        <ArticleLayout
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: route.title },
          ]}
          badge="Published"
          title={route.title}
          excerpt={route.excerpt || undefined}
          featuredMedia={launchMedia}
          featuredImage={
            !swfSrc && hasFeaturedImage
              ? {
                  src: featuredImageSrc,
                  alt: route.featuredImageAlt || route.title,
                }
              : undefined
          }
          fields={fields}
          backLink={{ label: 'Back to Home', href: '/' }}
        >
          {route.body || null}
        </ArticleLayout>
      </div>
    </>
  );
}
