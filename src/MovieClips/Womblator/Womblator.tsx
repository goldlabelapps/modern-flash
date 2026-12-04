/// <reference types="vite/client" />
import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import clipsData from './assets/json/clips.json';
import { ClipCard } from './ClipCard';
import { ClipFinder } from './ClipFinder';
import { ClipListCard } from './ClipListCard';
import { IconButton } from './IconButton';
import { RetroTV } from './RetroTV';
import type {
  WomblatorClip,
  WomblatorMode,
  WomblatorProps,
  WomblatorStageMode,
} from './types';

const ALL_CLIPS = clipsData as WomblatorClip[];

const ALL_WOMBLES = Array.from(
  new Set(ALL_CLIPS.flatMap((c) => c.wombles)),
).sort();

const VIDEO_MODULES = import.meta.glob<string>('./assets/mp4/**/*.mp4', {
  eager: true,
  import: 'default',
});

function resolveVideoUrl(srcPath: string): string {
  const normalized = srcPath.startsWith('./') ? srcPath : `./${srcPath}`;
  return VIDEO_MODULES[normalized] ?? srcPath;
}

function filterClips(womble: string): WomblatorClip[] {
  if (!womble) return ALL_CLIPS;
  return ALL_CLIPS.filter((c) => c.wombles.includes(womble));
}

function pickRandomClip(
  pool: WomblatorClip[] = ALL_CLIPS,
  excludeId?: string,
): WomblatorClip {
  const source = pool.length > 0 ? pool : ALL_CLIPS;
  if (source.length <= 1) return source[0];
  const filtered = excludeId ? source.filter((c) => c.id !== excludeId) : source;
  const finalPool = filtered.length > 0 ? filtered : source;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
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
  const [stageMode, setStageMode] = useState<WomblatorStageMode>('notplaying');
  const [selectedWomble, setSelectedWomble] = useState('');
  const [clip, setClip] = useState<WomblatorClip>(() => pickRandomClip());
  const [hasStarted, setHasStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const filteredClips = useMemo(
    () => filterClips(selectedWomble),
    [selectedWomble],
  );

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
    const card = cardRef.current;

    if (!card) return;

    timelineRef.current?.kill();

    if (prefersReducedMotion()) {
      gsap.set(card, {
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

    gsap.set(card, {
      transformOrigin: '50% 50%',
      scale: 0.9,
      opacity: 0,
      y: 12,
    });

    tl.to(card, {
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
  const isPlaying = stageMode === 'playing';
  const showTV = stageMode === 'playing' || stageMode === 'waiting';

  const resetPlayback = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    setStageMode('notplaying');
    setHasStarted(false);
  };

  const handleWombleChange = (nextWomble: string) => {
    resetPlayback();
    setSelectedWomble(nextWomble);
    setClip(pickRandomClip(filterClips(nextWomble)));
  };

  const handleClearFilters = () => {
    resetPlayback();
    setSelectedWomble('');
    setClip(pickRandomClip(ALL_CLIPS));
  };

  const handleSelectListClip = (nextClip: WomblatorClip) => {
    resetPlayback();
    setClip(nextClip);
    cardRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const handleCardPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    video.currentTime = 0;
    void video.play();
  };

  const handleToggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!hasStarted) {
      setHasStarted(true);
      video.currentTime = 0;
      void video.play();
      return;
    }
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }
      void video.play();
    } else {
      video.pause();
    }
  };

  const handlePlayAgain = () => {
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    video.currentTime = 0;
    void video.play();
  };

  const handleStepClip = (direction: -1 | 1) => {
    const pool = filteredClips.length > 0 ? filteredClips : ALL_CLIPS;
    const currentIndex = pool.findIndex((c) => c.id === clip.id);
    const baseIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = (baseIndex + direction + pool.length) % pool.length;
    const nextClip = pool[nextIndex];
    setClip(nextClip);
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    video.src = resolveVideoUrl(nextClip.src);
    video.currentTime = 0;
    void video.play();
  };

  const handleHome = () => {
    resetPlayback();
  };

  return (
    <div
      ref={stageRef}
      data-testid="womblator-movie-clip"
      data-stage-mode={stageMode}
      className={className}
      style={{
        position: 'relative',
        width,
        height,
        background: bg,
        color: fg,
        overflowX: 'hidden',
        overflowY: stageMode === 'notplaying' ? 'auto' : 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: stageMode === 'notplaying' ? 'flex-start' : 'center',
        padding: stageMode === 'notplaying' ? '24px 16px 32px' : 0,
        boxSizing: 'border-box',
        gap: 14,
        userSelect: 'none',
        ...style,
      }}
    >
      {stageMode === 'notplaying' && (
        <>
          <div ref={cardRef}>
            <ClipCard clip={clip} mode={currentMode} onClick={handleCardPlay} />
          </div>

          <ClipFinder
            wombles={ALL_WOMBLES}
            selectedWomble={selectedWomble}
            matchCount={filteredClips.length}
            mode={currentMode}
            onWombleChange={handleWombleChange}
            onClear={handleClearFilters}
          />

          {filteredClips.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 10,
                width: 'min(800px, 92vw)',
              }}
            >
              {filteredClips.map((item) => (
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
        </>
      )}

      <div style={{ display: showTV ? 'block' : 'none', width: 'min(800px, 92vw)' }}>
        <RetroTV
          videoRef={videoRef}
          videoUrl={videoUrl}
          title={clip.title}
          hasStarted={hasStarted}
          isPlaying={isPlaying}
          mode={currentMode}
          onTogglePlay={handleToggleVideo}
          onPlayStateChange={(playing) =>
            setStageMode(playing ? 'playing' : 'notplaying')
          }
          onEnded={() => setStageMode('waiting')}
        />
      </div>

      {showTV && (
        <div
          aria-hidden={stageMode !== 'waiting'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            width: 'min(800px, 92vw)',
            visibility: stageMode === 'waiting' ? 'visible' : 'hidden',
            pointerEvents: stageMode === 'waiting' ? 'auto' : 'none',
          }}
        >
          <IconButton
            label="Previous clip"
            mode={currentMode}
            onClick={() => handleStepClip(-1)}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="19 20 9 12 19 4 19 20" />
                <line x1="5" y1="19" x2="5" y2="5" />
              </svg>
            }
          />
          <IconButton
            label="Home"
            mode={currentMode}
            onClick={handleHome}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
              </svg>
            }
          />
          <IconButton
            label="Play again"
            mode={currentMode}
            onClick={handlePlayAgain}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            }
          />
          <IconButton
            label="Next clip"
            mode={currentMode}
            onClick={() => handleStepClip(1)}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="5 4 15 12 5 20 5 4" />
                <line x1="19" y1="5" x2="19" y2="19" />
              </svg>
            }
          />
        </div>
      )}
    </div>
  );
};

export default Womblator;
