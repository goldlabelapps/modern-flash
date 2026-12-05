/// <reference types="vite/client" />
import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import { VintageButton } from '../../themes';
import clipsData from './assets/json/clips.json';
import { ClipListCard } from './ClipListCard';
import { RetroTV } from './RetroTV';
import { WomblatorLogo } from './WomblatorLogo';
import type {
  WomblatorClip,
  WomblatorMode,
  WomblatorProps,
} from './types';

const ALL_CLIPS = clipsData as WomblatorClip[];

const FAVOURITES_STORAGE_KEY = 'womblator:favourites';
const CURRENT_CLIP_STORAGE_KEY = 'womblator:current-clip';

function loadInitialClip(): WomblatorClip {
  if (typeof window === 'undefined') return ALL_CLIPS[0];
  try {
    const savedId = window.localStorage.getItem(CURRENT_CLIP_STORAGE_KEY);
    if (!savedId) return ALL_CLIPS[0];
    return ALL_CLIPS.find((c) => c.id === savedId) ?? ALL_CLIPS[0];
  } catch {
    return ALL_CLIPS[0];
  }
}

function saveCurrentClip(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CURRENT_CLIP_STORAGE_KEY, id);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function loadFavourites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveFavourites(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function resolveVideoUrl(srcPath: string): string {
  const clean = srcPath.replace(/^\.\//, '').replace(/^assets\/mp4\//, '');
  const relativeUrl = `/womblator/mp4/${clean}`;

  if (typeof window !== 'undefined') {
    const { hostname, port } = window.location;
    const isFlashOrigin =
      hostname === 'modern-flash.pro' ||
      hostname === 'studio.modern-flash.pro' ||
      ((hostname === 'localhost' || hostname === '127.0.0.1') &&
        (port === '3800' || port === '3830' || port === '3880'));
    if (!isFlashOrigin) {
      return `https://modern-flash.pro${relativeUrl}`;
    }
  }

  return relativeUrl;
}

function resolveHostMode(): WomblatorMode {
  if (typeof document !== 'undefined') {
    const roots = [document.documentElement, document.body].filter(Boolean);
    for (const el of roots) {
      const dataTheme = el.getAttribute('data-theme');
      if (el.classList.contains('dark') || dataTheme === 'dark') return 'dark';
      if (el.classList.contains('light') || dataTheme === 'light') return 'light';
    }
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

/**
 * Womblator Flash MovieClip (1200 x 700 Stage)
 *
 * Bootstrapped GSAP-orchestrated vector stage ready for studio iteration.
 */
export const Womblator: FC<WomblatorProps> = ({
  width = '100%',
  height = '100%',
  mode: propMode,
  theme: propTheme,
  autoPlay = true,
  loop = true,
  speed = 1,
  onComplete,
  className,
  style,
}) => {
  const initialMode = (): WomblatorMode => {
    if (propMode) return propMode;
    if (propTheme) return propTheme;
    return resolveHostMode();
  };

  const [currentMode, setCurrentMode] = useState<WomblatorMode>(initialMode);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(autoPlay);
  const [isAutoPlayEnabled, setIsAutoPlayEnabled] = useState(autoPlay);
  const [clip, setClip] = useState<WomblatorClip>(() => loadInitialClip());
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() =>
    loadFavourites(),
  );
  const [shareFeedback, setShareFeedback] = useState(false);
  const [isWide, setIsWide] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1201px)').matches
      : false,
  );
  const stageRef = useRef<HTMLDivElement>(null);
  const tvRef = useRef<HTMLDivElement>(null);
  const clipListRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const shouldAutoPlayRef = useRef<boolean>(autoPlay);
  const wasAutoMutedRef = useRef<boolean>(autoPlay);

  const activeIndex = Math.max(
    0,
    ALL_CLIPS.findIndex((c) => c.id === clip.id),
  );
  const orderedClips = [
    ...ALL_CLIPS.slice(activeIndex),
    ...ALL_CLIPS.slice(0, activeIndex),
  ];

  useEffect(() => {
    if (propMode) {
      setCurrentMode(propMode);
    } else if (propTheme) {
      setCurrentMode(propTheme);
    }
  }, [propMode, propTheme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleModeEvent = (e: Event) => {
      const customEvent = e as CustomEvent<
        { mode?: WomblatorMode; theme?: WomblatorMode } | string
      >;
      if (typeof customEvent.detail === 'string') {
        if (customEvent.detail === 'dark' || customEvent.detail === 'light') {
          setCurrentMode(customEvent.detail);
        }
      } else if (customEvent.detail) {
        const nextMode = customEvent.detail.mode ?? customEvent.detail.theme;
        if (nextMode === 'dark' || nextMode === 'light') {
          setCurrentMode(nextMode);
        }
      }
    };

    window.addEventListener('flash:theme', handleModeEvent);
    window.addEventListener('flash:mode', handleModeEvent);

    const observer = new MutationObserver(() => {
      if (!propMode && !propTheme) {
        setCurrentMode(resolveHostMode());
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => {
      window.removeEventListener('flash:theme', handleModeEvent);
      window.removeEventListener('flash:mode', handleModeEvent);
      observer.disconnect();
    };
  }, [propMode, propTheme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1201px)');
    setIsWide(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsWide(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const tv = tvRef.current;

    if (!tv) return;

    timelineRef.current?.kill();

    if (prefersReducedMotion()) {
      gsap.set(tv, {
        opacity: 1,
        scale: 1,
        y: 0,
      });
      return;
    }

    const tl = gsap.timeline({
      paused: !autoPlay,
      onComplete: () => onComplete?.(),
    });
    tl.timeScale(speed);

    gsap.set(tv, {
      transformOrigin: '50% 50%',
      scale: 0.9,
      opacity: 0,
      y: 12,
    });

    tl.to(tv, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.55,
      ease: 'back.out(1.4)',
    });

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [autoPlay, loop, speed, onComplete]);

  const isDark = currentMode === 'dark';
  const bg = isDark ? '#050814' : '#f8fafc';
  const fg = isDark ? '#f8fafc' : '#0f172a';
  const videoUrl = resolveVideoUrl(clip.src);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    if (!shouldAutoPlayRef.current) {
      video.pause();
      setIsPlaying(false);
      return;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [clip.id, videoUrl]);

  useEffect(() => {
    saveCurrentClip(clip.id);
    clipListRef.current?.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [clip.id]);

  const handleStepClip = (direction: -1 | 1) => {
    if (ALL_CLIPS.length === 0) return;
    shouldAutoPlayRef.current = true;
    const nextIndex =
      (activeIndex + direction + ALL_CLIPS.length) % ALL_CLIPS.length;
    setClip(ALL_CLIPS[nextIndex]);
  };

  const handleSelectListClip = (nextClip: WomblatorClip) => {
    shouldAutoPlayRef.current = true;
    if (wasAutoMutedRef.current) {
      wasAutoMutedRef.current = false;
      setIsMuted(false);
      if (videoRef.current) {
        videoRef.current.muted = false;
      }
    }
    tvRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });

    if (nextClip.id === clip.id) {
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
      return;
    }

    setClip(nextClip);
  };

  const handleToggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      video.pause();
    }
  };

  const handleToggleMute = () => {
    wasAutoMutedRef.current = false;
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  };

  const handleToggleFavourite = () => {
    setFavouriteIds((prev) => {
      const next = prev.includes(clip.id)
        ? prev.filter((id) => id !== clip.id)
        : [...prev, clip.id];
      saveFavourites(next);
      return next;
    });
  };

  const handleSendToFriend = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: clip.title,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unavailable; fall back to clipboard copy
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback(true);
        window.setTimeout(() => setShareFeedback(false), 2000);
      } catch {
        // Ignore clipboard permission errors
      }
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (!isAutoPlayEnabled || ALL_CLIPS.length === 0) return;
    const currentIndex = ALL_CLIPS.findIndex((c) => c.id === clip.id);
    const nextIndex = currentIndex + 1;
    if (nextIndex >= ALL_CLIPS.length) {
      if (!loop) return;
      shouldAutoPlayRef.current = true;
      setClip(ALL_CLIPS[0]);
      return;
    }
    shouldAutoPlayRef.current = true;
    setClip(ALL_CLIPS[nextIndex]);
  };

  const isFavourite = favouriteIds.includes(clip.id);

  return (
    <div
      ref={stageRef}
      data-testid="womblator-movie-clip"
      data-playing={isPlaying ? 'true' : 'false'}
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        background: bg,
        color: fg,
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '16px 16px 24px',
        boxSizing: 'border-box',
        gap: 12,
        userSelect: 'none',
        ...style,
      }}
    >
      <header
        data-testid="womblator-logo-header"
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: isWide ? 'min(1220px, 94vw)' : 'min(1000px, 92vw)',
        }}
      >
        <WomblatorLogo mode={currentMode} width="min(340px, 82vw)" />
      </header>

      <div
        style={{
          display: 'flex',
          flexDirection: isWide ? 'row-reverse' : 'column',
          alignItems: isWide ? 'flex-start' : 'center',
          gap: isWide ? 24 : 14,
          width: isWide ? 'min(1220px, 94vw)' : 'min(1000px, 92vw)',
        }}
      >
        <div
          ref={tvRef}
          style={{
            width: '100%',
            flex: isWide ? '1 1 0' : undefined,
            minWidth: 0,
            maxWidth: isWide ? 760 : 1000,
          }}
        >
          <RetroTV
            videoRef={videoRef}
            videoUrl={videoUrl}
            title={clip.title}
            hasStarted={true}
            isPlaying={isPlaying}
            isMuted={isMuted}
            isFavourite={isFavourite}
            mode={currentMode}
            onTogglePlay={handleToggleVideo}
            onToggleMute={handleToggleMute}
            onToggleFavourite={handleToggleFavourite}
            onPlayStateChange={setIsPlaying}
            onEnded={handleVideoEnded}
          />

          <VintageButton
            variant="secondary"
            size="md"
            label={shareFeedback ? 'Link copied' : 'Send to a friend'}
            leadingIcon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            }
            onClick={() => void handleSendToFriend()}
            style={{ width: '100%', marginTop: 14 }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            width: isWide ? 420 : '100%',
            paddingTop: isWide ? 28 : 0,
            flexShrink: isWide ? 0 : undefined,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                minHeight: 44,
                padding: '0 4px',
                fontFamily: 'Georgia, "Times New Roman", Times, serif',
                fontSize: 15,
                fontWeight: 700,
                color: fg,
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={isAutoPlayEnabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setIsAutoPlayEnabled(checked);
                  shouldAutoPlayRef.current = checked;
                }}
                style={{
                  width: 20,
                  height: 20,
                  accentColor: '#c26d1f',
                  cursor: 'pointer',
                }}
              />
              <span>Autoplay</span>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <VintageButton
                variant="secondary"
                size="sm"
                ariaLabel="Previous clip"
                onClick={() => handleStepClip(-1)}
                style={{ padding: '6px 10px' }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </VintageButton>
              <VintageButton
                variant="secondary"
                size="sm"
                ariaLabel="Next clip"
                onClick={() => handleStepClip(1)}
                style={{ padding: '6px 10px' }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </VintageButton>
            </div>
          </div>

          {orderedClips.length > 0 && (
            <div
              ref={clipListRef}
              style={{
                display: 'grid',
                gridTemplateColumns: isWide
                  ? '1fr'
                  : 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 10,
                width: '100%',
                maxHeight: isWide ? 520 : 380,
                overflowY: 'auto',
                padding: '2px 4px 6px 2px',
                boxSizing: 'border-box',
              }}
            >
              {orderedClips.map((item) => (
                <ClipListCard
                  key={item.id}
                  clip={item}
                  mode={currentMode}
                  selected={item.id === clip.id}
                  onSelect={handleSelectListClip}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Womblator;
