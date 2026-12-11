'use client';

import { createElement, useEffect, useRef, useState } from 'react';

interface FlashRoutePlayerProps {
  src: string;
  title?: string;
  soundEnabled?: boolean;
}

type FlashPlayerDOMElement = HTMLElement & {
  setProps?: (props: Record<string, unknown>) => void;
};

let playerScriptPromise: Promise<void> | null = null;

function ensureFlashPlayerLoaded(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }
  if (customElements.get('flash-player')) {
    return Promise.resolve();
  }
  if (playerScriptPromise) {
    return playerScriptPromise;
  }

  playerScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-flash-player-runtime]');
    if (existing) {
      if (customElements.get('flash-player')) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load flash-player runtime.')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = '/flash-player.min.js';
    script.async = true;
    script.dataset.flashPlayerRuntime = 'true';
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('Failed to load flash-player runtime.')), {
      once: true,
    });
    document.head.appendChild(script);
  });

  return playerScriptPromise;
}

function extractFilename(src: string): string {
  const clean = src.split('?')[0].split('#')[0];
  return clean.split('/').filter(Boolean).pop() || src;
}

const MUTE_STORAGE_KEY = 'modern_flash_sound_muted';

function syncShadowMediaMute(host: FlashPlayerDOMElement, muted: boolean, resumeIfPaused: boolean): void {
  const root = host.shadowRoot;
  if (!root) return;
  const mediaElements = root.querySelectorAll<HTMLMediaElement>('video, audio');
  mediaElements.forEach((media) => {
    media.muted = muted;
    if (!muted && resumeIfPaused && media.paused && media.readyState >= 2) {
      media.play().catch(() => {});
    }
  });
}

export function FlashRoutePlayer({ src, title, soundEnabled = true }: FlashRoutePlayerProps) {
  const playerRef = useRef<FlashPlayerDOMElement | null>(null);
  const [ready, setReady] = useState(() =>
    typeof window !== 'undefined' ? Boolean(customElements.get('flash-player')) : false,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    ensureFlashPlayerLoaded()
      .then(() => {
        if (active) setReady(true);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load Flash player.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const muted = !soundEnabled;

    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    window.dispatchEvent(new CustomEvent('modern-flash:mute-change', { detail: { muted } }));

    const host = playerRef.current;
    if (!host) return;
    host.setProps?.({ soundEnabled, sound: soundEnabled });
    syncShadowMediaMute(host, muted, true);

    const shadow = host.shadowRoot;
    if (!shadow) return;
    const observer = new MutationObserver(() => {
      syncShadowMediaMute(host, muted, false);
    });
    observer.observe(shadow, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ready, soundEnabled]);

  if (error) {
    return (
      <div
        role="alert"
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#111318',
          color: '#f87171',
          fontFamily: 'var(--font-ibm-plex-mono), monospace',
          fontSize: '0.8125rem',
          padding: '1rem',
          textAlign: 'center',
        }}
      >
        {error}
      </div>
    );
  }

  if (!ready) {
    const filename = extractFilename(src);
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          backgroundColor: '#111318',
          color: '#f4f4f5',
          fontFamily: 'var(--font-ibm-plex-mono), monospace',
          fontSize: '12px',
          padding: '16px',
          textAlign: 'center',
        }}
      >
        <span style={{ fontWeight: 600, color: '#ffffff' }}>{filename}</span>
        <span style={{ fontSize: '11px', color: '#a1a1aa' }}>Initialising Flash Player…</span>
      </div>
    );
  }

  return createElement('flash-player', {
    ref: playerRef,
    src,
    'aria-label': title || 'Flash Movie',
    width: '100%',
    height: '100%',
    'scale-mode': 'showAll',
    autoplay: 'true',
    loop: 'true',
    'sound-enabled': soundEnabled ? 'true' : 'false',
    style: { width: '100%', height: '100%', display: 'block' },
  });
}
