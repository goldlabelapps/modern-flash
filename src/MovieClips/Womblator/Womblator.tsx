/// <reference types="vite/client" />
import { useEffect, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import { AppleButton } from '../../themes';
import { ShareBtn } from '../../components/ShareBtn';
import { useSound } from '../../Sound';
import clipsData from './assets/json/clips.json';
import { ClipListCard } from './ClipListCard';
import { IconButton } from './IconButton';
import { RetroTV } from './RetroTV';
import { WomblatorLogo } from './WomblatorLogo';
import type {
  WomblatorClip,
  WomblatorMode,
  WomblatorProps,
} from './types';

const ALL_CLIPS = clipsData as WomblatorClip[];
const ALL_WOMBLES = Array.from(
  new Set(ALL_CLIPS.flatMap((c) => c.wombles ?? [])),
).sort((a, b) => a.localeCompare(b));
const SHOW_CLIP_LIST = false;
const SHOW_SEND_TO_FRIEND = false;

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
  shareRightOffset,
}) => {
  const { isMuted: soundMuted } = useSound();
  const initialMode = (): WomblatorMode => {
    if (propMode) return propMode;
    if (propTheme) return propTheme;
    return resolveHostMode();
  };

  const [currentMode, setCurrentMode] = useState<WomblatorMode>(initialMode);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(soundMuted);
  const [clip, setClip] = useState<WomblatorClip>(() => loadInitialClip());
  const [activeWomble, setActiveWomble] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerWomble, setPickerWomble] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState(false);
  const [isWide, setIsWide] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1201px)').matches
      : false,
  );
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 560px)').matches
      : false,
  );
  const stageRef = useRef<HTMLDivElement>(null);
  const tvRef = useRef<HTMLDivElement>(null);
  const clipListRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const shouldAutoPlayRef = useRef<boolean>(autoPlay);
  const wasAutoMutedRef = useRef<boolean>(autoPlay);

  const activeClips = activeWomble
    ? ALL_CLIPS.filter((c) => c.wombles?.includes(activeWomble))
    : ALL_CLIPS;
  const playbackClips = activeClips.length > 0 ? activeClips : ALL_CLIPS;
  const activeIndex = Math.max(
    0,
    playbackClips.findIndex((c) => c.id === clip.id),
  );
  const orderedClips = [
    ...playbackClips.slice(activeIndex),
    ...playbackClips.slice(0, activeIndex),
  ];
  const pickerClips = pickerWomble
    ? ALL_CLIPS.filter((c) => c.wombles?.includes(pickerWomble))
    : [];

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
    const compactMq = window.matchMedia('(max-width: 560px)');
    setIsWide(mq.matches);
    setIsCompact(compactMq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsWide(e.matches);
    const onCompactChange = (e: MediaQueryListEvent) => setIsCompact(e.matches);
    mq.addEventListener('change', onChange);
    compactMq.addEventListener('change', onCompactChange);
    return () => {
      mq.removeEventListener('change', onChange);
      compactMq.removeEventListener('change', onCompactChange);
    };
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
      onComplete: () => {
        gsap.set(tv, { clearProps: 'transform' });
        onComplete?.();
      },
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

  useEffect(() => {
    if (!isPickerOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPickerOpen(false);
        setPickerWomble(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPickerOpen]);

  const playFromStart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  };

  const startClip = (nextClip: WomblatorClip) => {
    shouldAutoPlayRef.current = true;
    if (wasAutoMutedRef.current) {
      wasAutoMutedRef.current = false;
      setIsMuted(false);
      if (videoRef.current) {
        videoRef.current.muted = false;
      }
    }
    if (nextClip.id === clip.id) {
      playFromStart();
      return;
    }
    setClip(nextClip);
  };

  const handleOpenPicker = () => {
    shouldAutoPlayRef.current = false;
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
    setIsPlaying(false);
    setPickerWomble(null);
    setIsPickerOpen(true);
  };

  const handleClosePicker = () => {
    setIsPickerOpen(false);
    setPickerWomble(null);
  };

  const handlePlayWombleList = (womble: string, initialClip?: WomblatorClip) => {
    const list = ALL_CLIPS.filter((c) => c.wombles?.includes(womble));
    if (list.length === 0) return;
    setActiveWomble(womble);
    setIsPickerOpen(false);
    setPickerWomble(null);
    startClip(initialClip ?? list[0]);
  };

  const handlePlayAllClips = () => {
    if (ALL_CLIPS.length === 0) return;
    setActiveWomble(null);
    setIsPickerOpen(false);
    setPickerWomble(null);
    startClip(ALL_CLIPS[0]);
  };

  const handleStepClip = (direction: -1 | 1) => {
    if (playbackClips.length === 0) return;
    shouldAutoPlayRef.current = true;
    const nextIndex =
      (activeIndex + direction + playbackClips.length) % playbackClips.length;
    setClip(playbackClips[nextIndex]);
  };

  const handleRestartClips = () => {
    if (playbackClips.length === 0) return;
    shouldAutoPlayRef.current = true;
    const firstClip = playbackClips[0];
    if (clip.id === firstClip.id) {
      playFromStart();
      return;
    }
    setClip(firstClip);
  };

  const handleSelectListClip = (nextClip: WomblatorClip) => {
    tvRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
    startClip(nextClip);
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

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        const video = videoRef.current;
        if (video && (video.paused || video.ended)) {
          if (video.ended) {
            video.currentTime = 0;
          }
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              setIsPlaying(false);
            });
          }
        }
      }
      return next;
    });
  };

  useEffect(() => {
    wasAutoMutedRef.current = false;
    setIsMuted(soundMuted);
    if (videoRef.current) {
      videoRef.current.muted = soundMuted;
    }
  }, [soundMuted]);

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
    if (!autoPlay || playbackClips.length === 0) return;
    const currentIndex = playbackClips.findIndex((c) => c.id === clip.id);
    const nextIndex = currentIndex + 1;
    if (nextIndex >= playbackClips.length) {
      if (!loop) return;
      shouldAutoPlayRef.current = true;
      setClip(playbackClips[0]);
      return;
    }
    shouldAutoPlayRef.current = true;
    setClip(playbackClips[nextIndex]);
  };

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
        overflow: 'hidden',
        userSelect: 'none',
        ...style,
      }}
    >
      {/* Share Button: Bottom-right (left of sound toggle when hosted in GameMenu) */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(12px, 2vh, 20px)',
          right: shareRightOffset ?? 'clamp(12px, 2vw, 24px)',
          zIndex: 36,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <ShareBtn
          size="fat"
          tone={isDark ? 'light' : 'dark'}
          title="The Womblator"
          description="1970s PAL-era Womblator television with classic Wombles clips."
        />
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          height: '100%',
          overflowX: 'hidden',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: isCompact ? '12px 10px 24px' : '16px 16px 24px',
          boxSizing: 'border-box',
          gap: 12,
        }}
      >

      <header
        data-testid="womblator-logo-header"
        style={{
          position: 'relative',
          zIndex: 1,
          marginTop: isCompact ? 'clamp(8px, 2vh, 18px)' : 'clamp(16px, 3.5vh, 36px)',
          display: 'flex',
          justifyContent: 'center',
          width: isWide ? 'min(1220px, 94vw)' : 'min(1000px, 92vw)',
        }}
      >
        <WomblatorLogo mode={currentMode} width="min(340px, 82vw)" />
      </header>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          marginTop: isCompact
            ? 'calc(clamp(10px, 2.5vh, 24px) - 25px)'
            : 'calc(clamp(24px, 5vh, 56px) - 25px)',
          display: 'flex',
          flexDirection: isWide && SHOW_CLIP_LIST ? 'row-reverse' : 'column',
          alignItems: isWide && SHOW_CLIP_LIST ? 'flex-start' : 'center',
          gap: isWide && SHOW_CLIP_LIST ? 24 : 14,
          width: isWide && SHOW_CLIP_LIST ? 'min(1220px, 94vw)' : 'min(1000px, 100%)',
        }}
      >
        <div
          ref={tvRef}
          style={{
            width: isWide && SHOW_CLIP_LIST ? '100%' : isCompact ? '100%' : '90%',
            flex: isWide && SHOW_CLIP_LIST ? '1 1 0' : undefined,
            minWidth: 0,
            maxWidth: isWide ? 684 : 900,
          }}
        >
          <RetroTV
            videoRef={videoRef}
            videoUrl={videoUrl}
            title={clip.title}
            hasStarted={true}
            isFullscreen={isFullscreen}
            isMuted={isMuted}
            clipNumber={activeIndex + 1}
            mode={currentMode}
            onTogglePlay={handleToggleVideo}
            onToggleFullscreen={handleToggleFullscreen}
            onPlayStateChange={setIsPlaying}
            onEnded={handleVideoEnded}
          />

          {SHOW_SEND_TO_FRIEND && (
            <AppleButton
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
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            width: isWide && SHOW_CLIP_LIST ? 420 : isCompact ? '100%' : '90%',
            maxWidth: isWide && !SHOW_CLIP_LIST ? 684 : 900,
            paddingTop: isWide && SHOW_CLIP_LIST ? 28 : 0,
            flexShrink: isWide && SHOW_CLIP_LIST ? 0 : undefined,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 14,
              width: '100%',
            }}
          >
            <IconButton
              label="Previous clip"
              mode={currentMode}
              size={60}
              onClick={() => handleStepClip(-1)}
              icon={
                <svg
                  width="26"
                  height="26"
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
              }
            />
            <IconButton
              label={isPlaying ? `Pause ${clip.title}` : `Play ${clip.title}`}
              mode={currentMode}
              size={60}
              onClick={handleToggleVideo}
              icon={
                isPlaying ? (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                )
              }
            />
            <IconButton
              label="Restart from clip 1"
              mode={currentMode}
              size={60}
              onClick={handleRestartClips}
              icon={
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <polyline points="3 3 3 8 8 8" />
                </svg>
              }
            />
            <IconButton
              label="Next clip"
              mode={currentMode}
              size={60}
              onClick={() => handleStepClip(1)}
              icon={
                <svg
                  width="26"
                  height="26"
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
              }
            />
            <IconButton
              label={
                activeWomble ? `Pick a Womble (${activeWomble})` : 'Pick a Womble'
              }
              text={activeWomble ?? 'Pick a Womble'}
              mode={currentMode}
              size={60}
              onClick={handleOpenPicker}
            />
          </div>

          {SHOW_CLIP_LIST && orderedClips.length > 0 && (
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

      {isPickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={pickerWomble ? `${pickerWomble} clips` : 'Pick a Womble'}
          onClick={handleClosePicker}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 40,
            background: 'rgba(5, 8, 20, 0.72)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            boxSizing: 'border-box',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(520px, 100%)',
              maxHeight: '82%',
              background: isDark ? '#0f172a' : '#ffffff',
              color: fg,
              border: isDark
                ? '1px solid rgba(148, 163, 184, 0.25)'
                : '1px solid rgba(15, 23, 42, 0.12)',
              borderRadius: 20,
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
              padding: 20,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: 18,
                  fontWeight: 700,
                  lineHeight: 1.25,
                }}
              >
                {pickerWomble
                  ? `${pickerWomble} (${pickerClips.length})`
                  : 'Pick a Womble'}
              </h2>
              <IconButton
                label="Close"
                mode={currentMode}
                size={44}
                onClick={handleClosePicker}
                icon={
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                }
              />
            </div>

            {pickerWomble === null ? (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  overflowY: 'auto',
                  padding: '2px 0',
                }}
              >
                {ALL_WOMBLES.map((womble) => (
                  <AppleButton
                    key={womble}
                    variant={activeWomble === womble ? 'primary' : 'secondary'}
                    size="md"
                    selected={activeWomble === womble}
                    label={womble}
                    onClick={() => setPickerWomble(womble)}
                  />
                ))}
                {activeWomble !== null && (
                  <AppleButton
                    variant="secondary"
                    size="md"
                    label="All clips"
                    onClick={handlePlayAllClips}
                  />
                )}
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <AppleButton
                    variant="secondary"
                    size="sm"
                    label="Back"
                    onClick={() => setPickerWomble(null)}
                  />
                  <AppleButton
                    variant="primary"
                    size="sm"
                    label="Play list"
                    onClick={() => handlePlayWombleList(pickerWomble)}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    overflowY: 'auto',
                    padding: '2px 4px 4px 2px',
                  }}
                >
                  {pickerClips.map((item) => (
                    <ClipListCard
                      key={item.id}
                      clip={item}
                      mode={currentMode}
                      selected={item.id === clip.id && activeWomble === pickerWomble}
                      onSelect={(selectedClip) =>
                        handlePlayWombleList(pickerWomble, selectedClip)
                      }
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Womblator;
