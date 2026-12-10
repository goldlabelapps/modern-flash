'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import {
  Flash,
  HomeBtn,
  SoundOffIcon,
  SoundOnIcon,
  playSound,
  soundManager,
  useSound,
  type MovieName,
} from 'modern-flash';
import { useInfoDice } from '@/lib/useInfoDice';

const PokerDice = dynamic(
  () => import('modern-flash').then((m) => m.PokerDice),
  { ssr: false, loading: () => null }
);
const Timemachine = dynamic(
  () => import('modern-flash').then((m) => m.Timemachine),
  { ssr: false, loading: () => null }
);
const Womblator = dynamic(
  () => import('modern-flash').then((m) => m.Womblator),
  { ssr: false, loading: () => null }
);
const GPXRoute = dynamic(
  () => import('modern-flash').then((m) => m.GPXRoute),
  { ssr: false, loading: () => null }
);
const SoundFX = dynamic(
  () => import('modern-flash').then((m) => m.SoundFX),
  { ssr: false, loading: () => null }
);
const InfoDice = dynamic(
  () => import('modern-flash').then((m) => m.InfoDice),
  { ssr: false, loading: () => null }
);

export interface InteractiveStageProps {
  movie?: MovieName;
  slug?: string;
  loop?: boolean;
  speed?: number;
  showHomeButton?: boolean;
}

export function InteractiveStage({
  movie = 'FlashStory',
  slug,
  loop = false,
  speed = 1,
  showHomeButton = false,
}: InteractiveStageProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [homeSelected, setHomeSelected] = useState(false);
  const { isMuted, toggleMuted } = useSound();

  const isTimemachine =
    slug === 'timemachine' || movie === 'timemachine' || movie === 'Timemachine';
  const isPokerDice =
    slug === 'poker-dice' || movie === 'poker-dice' || movie === 'PokerDice';
  const isWomblator =
    slug === 'womblator' || movie === 'womblator' || movie === 'Womblator';
  const isGpxRoute =
    slug === 'gpx-route' || movie === 'gpx-route' || movie === 'GPXRoute';
  const isThreeDDice =
    slug === 'three-d-dice' || movie === 'three-d-dice' || movie === 'ThreeDDice';
  const isInfoDice =
    slug === 'info-dice' || movie === 'info-dice' || movie === 'InfoDice';
  const infoDice = useInfoDice(isInfoDice);
  const isSoundFx =
    slug === 'sound-fx' ||
    slug === 'soundfx' ||
    movie === 'sound-fx' ||
    movie === 'soundfx' ||
    movie === 'SoundFX';
  const isBottomBar =
    isTimemachine || isPokerDice || isWomblator || isGpxRoute || isThreeDDice || isInfoDice || isSoundFx;
  const hasSoundToggle = isTimemachine || isPokerDice || isWomblator || isGpxRoute;
  const controlTone: 'light' | 'dark' = isTimemachine ? 'dark' : 'light';

  useEffect(() => {
    setMounted(true);
    return () => {
      soundManager.stopAll();
    };
  }, []);

  const handleNavigate = useCallback(
    (path: string) => {
      soundManager.stopAll();
      router.push(path);
    },
    [router]
  );

  const handleSelectMovie = useCallback(
    (selectedMovie: string) => {
      soundManager.stopAll();
      router.push(`/${selectedMovie.toLowerCase()}`);
      return true;
    },
    [router]
  );

  const handleReturnToMenu = useCallback(() => {
    soundManager.stopAll();
    router.push('/');
  }, [router]);

  useEffect(() => {
    if (!showHomeButton || slug === 'poker-dice') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleReturnToMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showHomeButton, slug, handleReturnToMenu]);

  const renderStageContent = () => {
    if (slug === 'poker-dice') {
      return (
        <PokerDice
          width="100%"
          height="100%"
          shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)"
          onHomeFocusChange={setHomeSelected}
          onComplete={handleReturnToMenu}
        />
      );
    }

    if (slug === 'timemachine') {
      return (
        <Timemachine
          style={{ width: '100%', height: '100%' }}
          shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)"
          onComplete={handleReturnToMenu}
        />
      );
    }

    if (isWomblator) {
      return (
        <Womblator
          width="100%"
          height="100%"
          mode="dark"
          shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)"
        />
      );
    }

    if (isGpxRoute) {
      return (
        <GPXRoute
          shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)"
        />
      );
    }

    if (slug === 'sound-fx') {
      return <SoundFX onBack={handleReturnToMenu} />;
    }

    if (isInfoDice) {
      return (
        <InfoDice
          width="100%"
          height="100%"
          config={infoDice.config}
          isLoading={infoDice.isLoading}
          onConfigSave={infoDice.saveConfig}
          onRestart={infoDice.deleteConfig}
          onFaceIconUpload={infoDice.uploadFaceIcon}
          fingerprint={infoDice.visitorId ?? (infoDice.isLoading ? 'resolving...' : 'unavailable')}
          onComplete={handleReturnToMenu}
        />
      );
    }

    return (
      <Flash
        movie={movie}
        speed={speed}
        loop={loop}
        autoPlay={true}
        width="100%"
        height="100%"
        color="transparent"
        onNavigate={handleNavigate}
        onSelectMovie={handleSelectMovie}
      />
    );
  };

  return (
    <figure
      style={{
        margin: 0,
        padding: 0,
        position: 'relative',
        width: '100vw',
        height: '100dvh',
        backgroundColor: '#3858E9',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {mounted && showHomeButton && (
        <div
          style={{
            position: 'absolute',
            ...(isBottomBar
              ? {
                  bottom: 'clamp(12px, 2vh, 20px)',
                  left: 'clamp(12px, 2vw, 24px)',
                  justifyContent: 'flex-start',
                }
              : {
                  top: 'clamp(12px, 2vh, 20px)',
                  right: 'clamp(12px, 2vw, 24px)',
                  justifyContent: 'flex-end',
                }),
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <HomeBtn
            label="Game Menu"
            ariaLabel="Game Menu"
            iconOnly
            size="fat"
            tone={isBottomBar ? controlTone : 'light'}
            selected={homeSelected}
            onClick={handleReturnToMenu}
          />
        </div>
      )}
      {mounted && hasSoundToggle && (
        <div
          style={{
            position: 'absolute',
            bottom: 'clamp(12px, 2vh, 20px)',
            right: 'clamp(12px, 2vw, 24px)',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          <HomeBtn
            label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            ariaLabel={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            iconOnly
            leadingIcon={isMuted ? <SoundOffIcon size={26} /> : <SoundOnIcon size={26} />}
            size="fat"
            tone={controlTone}
            soundEnabled={false}
            onClick={() => {
              const nextMuted = toggleMuted();
              if (!nextMuted) {
                try {
                  playSound('ui/click-02', { volume: 0.18 });
                } catch {}
              }
            }}
          />
        </div>
      )}
      {renderStageContent()}
    </figure>
  );
}

export default InteractiveStage;
