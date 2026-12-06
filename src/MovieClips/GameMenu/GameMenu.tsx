/// <reference types="vite/client" />
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import { playSound, soundManager, useSound } from '../../Sound';
import { StarWars } from '../StarWars';
import { LightningBolt } from '../LightningBolt';
import { Blackjack } from '../Blackjack';
import { Pingpongball } from '../Pingpongball';
import { PokerDice, PokerDiceLogo } from '../PokerDice';
import { PokerFeltBackground } from '../PokerDice/PokerFeltBackground';
import { Timemachine, TimemachineLogo } from '../Timemachine';
import { TimeMachineCardStarfield } from '../Timemachine/TimeMachineCardStarfield';
import { Battletank } from '../Battletank';
import { SoundFX } from '../SoundFX';
import { Ident } from '../Ident';
import { Goldlabel } from '../Goldlabel';
import { Typewriter } from '../Typewriter';
import { Womblator, WomblatorLogo } from '../Womblator';
import { GPXRoute, RoutePinIcon } from '../GPXRoute';
import { ThreeDDice, ThreeDDiceLogo } from '../ThreeDDice';
import womblatorBgThumb from '../Womblator/assets/jpg/thumbs/06_Tricycle_Race/01_Empty_Track_Start.jpg';
import { Govmint } from '../Govmint';
import { SpriteMC } from '../Sprite';
import { AgentText } from '../Typography/AgentText';
import { HomeBtn, HomeIcon, SoundOnIcon, SoundOffIcon } from '../../components/HomeBtn';
import { ShareBtn } from '../../components/ShareBtn';
import { Button as AppleButton } from '../../themes/apple';
import {
  playSproingHover,
  playSproingPress,
  playSproingActivate,
  playSproingRest,
} from '../../themes/apple/sproing';
import type { GameMenuItem, GameMenuProps } from './types';

function PingpongStage() {
  const ballRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ballRef.current;
    if (!el) return;

    const tl = gsap.timeline({ repeat: -1 });
    tl.to(el, {
      y: 110,
      duration: 0.55,
      ease: 'power2.in',
    })
      .to(el, {
        scaleX: 1.4,
        scaleY: 0.6,
        duration: 0.08,
        ease: 'power1.out',
      })
      .to(el, {
        scaleX: 0.9,
        scaleY: 1.15,
        y: -110,
        duration: 0.55,
        ease: 'power2.out',
      })
      .to(el, {
        scaleX: 1.25,
        scaleY: 0.75,
        duration: 0.08,
        ease: 'power1.out',
      });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div ref={ballRef} style={{ position: 'relative', width: 56, height: 56 }}>
        <Pingpongball color="#F59E0B" size={56} style={{ filter: 'drop-shadow(0 0 16px rgba(245, 158, 11, 0.75))' }} />
      </div>
    </div>
  );
}

function ThreeDDiceCardBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse 85% 80% at 30% 50%, rgba(45, 212, 191, 0.2) 0%, rgba(15, 23, 42, 0.94) 65%, #070B14 100%)',
      }}
    />
  );
}

function GPXRouteCardBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse 85% 80% at 50% 45%, rgba(16, 185, 129, 0.24) 0%, rgba(6, 78, 59, 0.28) 45%, rgba(2, 6, 23, 0.92) 100%)',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 320 180"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, opacity: 0.32 }}
      >
        <path
          d="M-10 135 Q 75 95, 150 118 T 330 78"
          fill="none"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
        <path
          d="M-10 155 Q 90 120, 175 142 T 330 110"
          fill="none"
          stroke="rgba(52, 211, 153, 0.35)"
          strokeWidth="1.2"
        />
        <circle cx="72" cy="108" r="4" fill="#34d399" />
        <circle cx="246" cy="96" r="4" fill="#34d399" />
      </svg>
    </div>
  );
}

function WomblatorCardBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      <img
        src={womblatorBgThumb}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 42%',
          // Crop out 4:3 black pillarbox bars baked into the source frame
          transform: 'scale(1.36)',
          display: 'block',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 88% 82% at 50% 50%, rgba(15, 23, 42, 0.34) 0%, rgba(2, 6, 23, 0.64) 100%)',
        }}
      />
    </div>
  );
}

interface LogoMenuButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onFocusSelect?: () => void;
  background?: ReactNode;
  children: ReactNode;
}

function LogoMenuButton({
  label,
  selected,
  onClick,
  onMouseEnter,
  onFocusSelect,
  background,
  children,
}: LogoMenuButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const prevSelectedRef = useRef<boolean>(selected);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const wasSelected = prevSelectedRef.current;
    prevSelectedRef.current = selected;

    if (!buttonRef.current) return;

    if (selected && !wasSelected) {
      playSproingHover(buttonRef.current);
    } else if (!selected && wasSelected && !isHovered) {
      playSproingRest(buttonRef.current);
    }
  }, [selected, isHovered]);

  useEffect(() => {
    return () => {
      if (buttonRef.current) {
        gsap.killTweensOf(buttonRef.current);
      }
    };
  }, []);

  const isHighlighted = selected || isHovered;

  return (
    <button
      ref={buttonRef}
      type="button"
      className="flash-game-menu-card"
      aria-label={label}
      aria-current={selected ? 'true' : undefined}
      onClick={() => {
        playSproingActivate(buttonRef.current);
        onClick();
      }}
      onMouseEnter={() => {
        setIsHovered(true);
        playSproingHover(buttonRef.current);
        onMouseEnter();
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        if (!selected) {
          playSproingRest(buttonRef.current);
        }
      }}
      onMouseDown={() => {
        playSproingPress(buttonRef.current);
      }}
      onMouseUp={() => {
        playSproingHover(buttonRef.current);
      }}
      onFocus={() => {
        setIsFocused(true);
        onFocusSelect?.();
      }}
      onBlur={() => setIsFocused(false)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '102px',
        margin: 0,
        padding: '16px 20px',
        boxSizing: 'border-box',
        border: isHighlighted
          ? '1.5px solid rgba(252, 255, 32, 0.72)'
          : '1.5px solid rgba(148, 163, 184, 0.24)',
        background: isHighlighted
          ? 'linear-gradient(145deg, rgba(30, 41, 59, 0.96), rgba(15, 23, 42, 0.98))'
          : 'linear-gradient(145deg, rgba(15, 23, 42, 0.88), rgba(2, 6, 23, 0.94))',
        boxShadow: isHighlighted
          ? '0 16px 36px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(252, 255, 32, 0.24)'
          : '0 10px 26px rgba(0, 0, 0, 0.38)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderRadius: '18px',
        outline: isFocused ? '2px solid #FCFF20' : 'none',
        outlineOffset: '4px',
      }}
    >
      {background}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    </button>
  );
}

export function GameMenu({
  items: customItems,
  onNavigate,
  onSelectMovie,
  width = '100%',
  height = '100%',
  className,
  style,
  title: _title = 'GAME MENU',
  onBackToTop,
  onReplayStory: _onReplayStory,
  soundEnabled = true,
  children,
}: GameMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { isMuted, toggleMuted } = useSound();

  // Sound triggers
  const triggerSound = useCallback(
    (type: 'blip' | 'accept' | 'cancel') => {
      if (!soundEnabled) return;
      try {
        if (type === 'blip') {
          playSound('ui/hover-02', { volume: 0.16 });
        } else if (type === 'accept') {
          playSound('ui/click-01', { volume: 0.35 });
        } else if (type === 'cancel') {
          playSound('ui/cancel-01', { volume: 0.35 });
        }
      } catch {
        // Audio context may require user interaction first
      }
    },
    [soundEnabled]
  );

  // Default menu covering primary games
  const defaultItems: GameMenuItem[] = [
    {
      id: 'three-d-dice',
      label: 'Three Dee',
      description: '3D character die and unrolled card grid',
      badge: '3D',
      icon: '🎲',
      movie: 'three-d-dice',
    },
    {
      id: 'gpx-route',
      label: 'GPXRoute',
      description: '3D Cesium GPX route flythrough',
      badge: '3D',
      icon: '🗺️',
      movie: 'gpx-route',
    },
    {
      id: 'womblator',
      label: 'Womblator',
      description: '1970s PAL-era Womblator television',
      badge: 'TV',
      icon: '📺',
      movie: 'womblator',
    },
    {
      id: 'poker-dice',
      label: 'Poker Dice',
      description: 'Single die vector placeholder graphic',
      badge: 'DICE',
      icon: '🎲',
      movie: 'poker-dice',
    },
    {
      id: 'timemachine',
      label: 'Time Machine',
      description: 'Vector Time Machine on lunar surface with parallax starfield',
      badge: 'TIME',
      icon: '⏳',
      movie: 'timemachine',
    },
  ];

  const rootItems = customItems ?? defaultItems;

  // Navigation state
  // navStack contains previous parent items. Empty means we are at top level.
  const [navStack, setNavStack] = useState<GameMenuItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activeMovie, setActiveMovie] = useState<string | null>(null);
  const [activeMovieHomeSelected, setActiveMovieHomeSelected] = useState<boolean>(false);

  // Active items at the current depth
  const currentItems =
    navStack.length === 0
      ? rootItems
      : navStack[navStack.length - 1].children ?? [];

  const currentSelectedItem = currentItems[selectedIndex] ?? currentItems[0];

  // Activate a specific menu item
  const activateItem = useCallback(
    (item: GameMenuItem) => {
      if (!item || item.disabled) return;

      triggerSound('accept');

      // If item has children, drill down into submenu
      if (item.children && item.children.length > 0) {
        setNavStack((prev) => [...prev, item]);
        setSelectedIndex(0);
        return;
      }

      // If item launches a movie demo
      if (item.movie) {
        if (onSelectMovie && onSelectMovie(item.movie) === true) {
          return;
        }
        setActiveMovie(item.movie);
        return;
      }

      // If item navigates to route
      if (item.route) {
        if (onNavigate) {
          onNavigate(item.route);
        } else if (typeof window !== 'undefined') {
          window.location.pathname = item.route;
        }
        return;
      }

      // If item has custom action
      if (item.action) {
        item.action();
      }
    },
    [onNavigate, onSelectMovie, triggerSound]
  );

  // Red Button (Back, Cancel)
  const handleBack = useCallback(() => {
    // If currently previewing a movie demo, kill all audio and exit back to the menu
    if (activeMovie) {
      soundManager.stopAll();
      triggerSound('cancel');
      setActiveMovie(null);
      return;
    }

    triggerSound('cancel');

    // If inside a submenu, pop back up one level
    if (navStack.length > 0) {
      setNavStack((prev) => prev.slice(0, prev.length - 1));
      setSelectedIndex(0);
      return;
    }

    // At top level menu: trigger onBackToTop if provided
    if (onBackToTop) {
      onBackToTop();
    }
  }, [activeMovie, navStack.length, onBackToTop, triggerSound]);

  // Accept current keyboard selection
  const handleAccept = useCallback(() => {
    if (activeMovie) {
      handleBack();
      return;
    }
    if (currentSelectedItem) {
      activateItem(currentSelectedItem);
    }
  }, [activeMovie, handleBack, currentSelectedItem, activateItem]);

  // Navigate Up
  const handleMoveUp = useCallback(() => {
    if (activeMovie) return;
    triggerSound('blip');
    setSelectedIndex((prev) =>
      prev <= 0 ? currentItems.length - 1 : prev - 1
    );
  }, [activeMovie, currentItems.length, triggerSound]);

  // Navigate Down
  const handleMoveDown = useCallback(() => {
    if (activeMovie) return;
    triggerSound('blip');
    setSelectedIndex((prev) =>
      prev >= currentItems.length - 1 ? 0 : prev + 1
    );
  }, [activeMovie, currentItems.length, triggerSound]);

  // Keyboard navigation listener
  useEffect(() => {
    const isInteractiveMovieActive =
      activeMovie === 'poker-dice' ||
      activeMovie === 'PokerDice' ||
      activeMovie === 'timemachine' ||
      activeMovie === 'Timemachine' ||
      activeMovie === 'three-d-dice' ||
      activeMovie === 'ThreeDDice';
    if (isInteractiveMovieActive) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'ArrowLeft':
        case 'w':
        case 'W':
          e.preventDefault();
          handleMoveUp();
          break;
        case 'ArrowDown':
        case 'ArrowRight':
        case 's':
        case 'S':
          e.preventDefault();
          handleMoveDown();
          break;
        case 'Enter':
        case ' ':
        case 'a':
        case 'A':
          e.preventDefault();
          handleAccept();
          break;
        case 'Escape':
        case 'Backspace':
        case 'b':
        case 'B':
          e.preventDefault();
          handleBack();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMovie, handleMoveUp, handleMoveDown, handleAccept, handleBack]);

  // Fast GSAP entrance tween on mount or depth change
  useEffect(() => {
    if (listRef.current) {
      gsap.fromTo(
        listRef.current.children,
        { opacity: 0, x: -8 },
        { opacity: 1, x: 0, duration: 0.16, stagger: 0.03, ease: 'power2.out' }
      );
    }
  }, [navStack.length, activeMovie]);

  const renderSoundToggleButton = (tone: 'light' | 'dark') => (
    <HomeBtn
      label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
      ariaLabel={isMuted ? 'Unmute Sound' : 'Mute Sound'}
      iconOnly
      leadingIcon={isMuted ? <SoundOffIcon size={26} /> : <SoundOnIcon size={26} />}
      size="fat"
      tone={tone}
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
  );

  // Render movie demo preview when selected
  const renderActiveMovie = () => {
    switch (activeMovie) {
      case 'starwars':
      case 'macromedia':
        return <StarWars color="#E5252A" />;
      case 'lightning':
        return <LightningBolt width="160px" height="260px" color="#FCFF20" />;
      case 'blackjack':
        return <Blackjack />;
      case 'poker-dice':
      case 'PokerDice':
        return (
          <PokerDice
            style={{ width: '100%', height: '100%' }}
            shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)"
            onHomeFocusChange={setActiveMovieHomeSelected}
            onComplete={() => {
              setActiveMovieHomeSelected(false);
              setActiveMovie(null);
            }}
          />
        );
      case 'battletank':
      case 'Battletank':
        return (
          <Battletank
            style={{ width: '100%', height: '100%' }}
            onComplete={() => {
              setActiveMovieHomeSelected(false);
              setActiveMovie(null);
            }}
          />
        );
      case 'timemachine':
      case 'Timemachine':
        return (
          <Timemachine
            style={{ width: '100%', height: '100%' }}
            shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)"
            onComplete={() => {
              setActiveMovieHomeSelected(false);
              setActiveMovie(null);
            }}
          />
        );
      case 'pingpong':
        return <PingpongStage />;
      case 'sound-fx':
      case 'soundfx':
      case 'SoundFX':
        return <SoundFX onBack={handleBack} />;
      case 'ident':
      case 'Ident':
        return <Ident />;
      case 'goldlabel':
      case 'Goldlabel':
        return <Goldlabel />;
      case 'typewriter':
      case 'Typewriter':
        return <Typewriter />;
      case 'womblator':
      case 'Womblator':
        return <Womblator shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)" />;
      case 'gpx-route':
      case 'GPXRoute':
        return <GPXRoute shareRightOffset="calc(clamp(12px, 2vw, 24px) + 64px)" />;
      case 'three-d-dice':
      case 'ThreeDDice':
        return <ThreeDDice style={{ width: '100%', height: '100%' }} />;
      case 'govmint':
      case 'Govmint':
        return <Govmint />;
      case 'sprite':
        return <SpriteMC size={90} />;
      case 'agent-text':
        return <AgentText title="Running `check apps/web contents`" status="active" />;
      case 'apple-button':
      case 'apple':
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              width: '100%',
              maxWidth: '380px',
              padding: '16px',
              boxSizing: 'border-box',
            }}
          >
            <AppleButton size="fat" label="Primary Button" style={{ width: '100%' }} />
            <AppleButton size="fat" selected label="Selected Button" style={{ width: '100%' }} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flash-game-menu ${className ?? ''}`.trim()}
      style={{
        position: 'relative',
        width,
        height,
        maxWidth: '100%',
        maxHeight: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding:
          activeMovie === 'gpx-route' || activeMovie === 'GPXRoute'
            ? 0
            : 'clamp(12px, 2vw, 24px)',
        boxSizing: 'border-box',
        color: '#f8fafc',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        userSelect: 'none',
        ...style,
      }}
      role="menu"
      aria-label="Video Game Navigation Menu"
    >
      {/* Main Display Stage Area (Zero Scrolling) */}
      <main
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: 'stretch',
          gap: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {activeMovie ? (
          // In-Stage Movie Clip Preview
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Home Button: Left */}
            <div
              style={{
                position: 'absolute',
                ...(activeMovie === 'timemachine' ||
                activeMovie === 'Timemachine' ||
                activeMovie === 'poker-dice' ||
                activeMovie === 'PokerDice' ||
                activeMovie === 'womblator' ||
                activeMovie === 'Womblator' ||
                activeMovie === 'gpx-route' ||
                activeMovie === 'GPXRoute' ||
                activeMovie === 'three-d-dice' ||
                activeMovie === 'ThreeDDice' ||
                activeMovie === 'sound-fx' ||
                activeMovie === 'soundfx' ||
                activeMovie === 'SoundFX'
                  ? { bottom: 'clamp(12px, 2vh, 20px)' }
                  : { top: 'clamp(12px, 2vh, 20px)' }),
                left: 'clamp(12px, 2vw, 24px)',
                zIndex: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
              }}
            >
              <HomeBtn
                label="Game Menu"
                ariaLabel="Game Menu"
                iconOnly
                leadingIcon={<HomeIcon size={26} />}
                size="fat"
                tone={
                  activeMovie === 'timemachine' || activeMovie === 'Timemachine'
                    ? 'dark'
                    : 'light'
                }
                selected={activeMovieHomeSelected}
                onClick={handleBack}
              />
            </div>

            {/* Sound Toggle Button: Furthest right */}
            {(activeMovie === 'timemachine' ||
              activeMovie === 'Timemachine' ||
              activeMovie === 'poker-dice' ||
              activeMovie === 'PokerDice' ||
              activeMovie === 'womblator' ||
              activeMovie === 'Womblator' ||
              activeMovie === 'gpx-route' ||
              activeMovie === 'GPXRoute') && (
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
                {renderSoundToggleButton(
                  activeMovie === 'timemachine' || activeMovie === 'Timemachine'
                    ? 'dark'
                    : 'light'
                )}
              </div>
            )}

            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {renderActiveMovie()}
            </div>
          </div>
        ) : (
          // Responsive Grid: Full-width top row, stacked cards on mobile, side-by-side at sm+
          <div
            style={{
              flex: 1,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              overflowY: 'auto',
              padding: '8px 8px 80px 8px',
              boxSizing: 'border-box',
              position: 'relative',
            }}
          >
            <style>{`
              .flash-game-menu-grid {
                width: 100%;
                max-width: 400px;
                display: grid;
                grid-template-columns: 1fr;
                gap: 12px;
                align-items: stretch;
              }
              .flash-game-menu-row-full {
                grid-column: 1 / -1;
              }
              .flash-game-menu-ident-scaler {
                width: 220px;
                height: 220px;
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                transform: scale(0.46);
                transform-origin: center center;
              }
              @media (min-width: 640px) {
                .flash-game-menu-grid {
                  max-width: 760px;
                  grid-template-columns: repeat(2, minmax(0, 1fr));
                  gap: 20px;
                }
                .flash-game-menu-tv-header {
                  height: 174px !important;
                  min-height: 174px !important;
                }
                .flash-game-menu-ident-scaler {
                  transform: scale(0.78);
                }
                .flash-game-menu-card {
                  min-height: 174px !important;
                  padding: 24px 22px !important;
                }
              }
            `}</style>
            <div ref={listRef} className="flash-game-menu-grid">
              {navStack.length === 0 && (
                <header
                  aria-label="Featured Flash Movie"
                  className="flash-game-menu-tv-header flash-game-menu-row-full"
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '102px',
                    minHeight: '102px',
                    margin: 0,
                    padding: 0,
                    boxSizing: 'border-box',
                    border: 'none',
                    background: 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    pointerEvents: 'none',
                    cursor: 'default',
                  }}
                >
                  <div className="flash-game-menu-ident-scaler">
                    <Ident
                      background="none"
                      width="220px"
                      height="220px"
                      style={{
                        padding: '12px',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                </header>
              )}
              {navStack.length > 0 && (
                <HomeBtn
                  key="nav-back-button"
                  className="flash-game-menu-row-full"
                  label="Game Menu"
                  leadingIcon={<HomeIcon size={22} />}
                  size="fat"
                  onClick={handleBack}
                  style={{ width: '100%', margin: 0 }}
                />
              )}
              {currentItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;

                if (item.id === 'flash-logo' || item.id === 'flash-home') {
                  return (
                    <HomeBtn
                      key={item.id}
                      className="flash-game-menu-row-full"
                      label={item.label || 'Modern Flash'}
                      size="fat"
                      selected={isSelected}
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                      style={{ width: '100%', margin: 0 }}
                    />
                  );
                }

                if (item.id === 'three-d-dice' || item.movie === 'three-d-dice') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'Three Dee'}
                      selected={isSelected}
                      background={<ThreeDDiceCardBackground />}
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                      onFocusSelect={() => setSelectedIndex(idx)}
                    >
                      <ThreeDDiceLogo width="100%" height="auto" decorative animated />
                    </LogoMenuButton>
                  );
                }

                if (item.id === 'poker-dice' || item.movie === 'poker-dice') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'Poker Dice'}
                      selected={isSelected}
                      background={<PokerFeltBackground />}
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                      onFocusSelect={() => setSelectedIndex(idx)}
                    >
                      <PokerDiceLogo width="100%" height="auto" decorative interactiveDice={false} />
                    </LogoMenuButton>
                  );
                }

                if (item.id === 'timemachine' || item.movie === 'timemachine') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'Time Machine'}
                      selected={isSelected}
                      background={<TimeMachineCardStarfield />}
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                      onFocusSelect={() => setSelectedIndex(idx)}
                    >
                      <TimemachineLogo width="100%" height="auto" decorative animated={false} />
                    </LogoMenuButton>
                  );
                }

                if (item.id === 'gpx-route' || item.movie === 'gpx-route') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'GPXRoute'}
                      selected={isSelected}
                      background={<GPXRouteCardBackground />}
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                      onFocusSelect={() => setSelectedIndex(idx)}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '8px 14px',
                          borderRadius: '12px',
                          backgroundColor: 'rgba(15, 23, 42, 0.6)',
                          border: '1px solid rgba(52, 211, 153, 0.35)',
                          boxShadow: '0 8px 24px rgba(16, 185, 129, 0.16)',
                        }}
                      >
                        <RoutePinIcon size={28} style={{ color: '#34d399', flexShrink: 0 }} />
                        <span
                          style={{
                            fontSize: 'clamp(1.25rem, 3vw, 1.65rem)',
                            fontWeight: 800,
                            letterSpacing: '-0.02em',
                            color: '#f8fafc',
                            lineHeight: 1,
                          }}
                        >
                          GPX<span style={{ color: '#34d399' }}>Route</span>
                        </span>
                      </div>
                    </LogoMenuButton>
                  );
                }

                if (item.id === 'womblator' || item.movie === 'womblator') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'Womblator'}
                      selected={isSelected}
                      background={<WomblatorCardBackground />}
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                      onFocusSelect={() => setSelectedIndex(idx)}
                    >
                      <WomblatorLogo width="100%" height="auto" mode="dark" decorative />
                    </LogoMenuButton>
                  );
                }

                return (
                  <AppleButton
                    key={item.id}
                    label={item.label}
                    size="fat"
                    selected={isSelected}
                    onClick={() => {
                      setSelectedIndex(idx);
                      activateItem(item);
                    }}
                    onMouseEnter={() => {
                      setSelectedIndex(idx);
                      triggerSound('blip');
                    }}
                    style={{ width: '100%', margin: 0 }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Share & Sound Toggle Buttons on GameMenu: Bottom-center */}
      {!activeMovie && (
        <div
          style={{
            position: 'absolute',
            bottom: 'clamp(12px, 2vh, 20px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <ShareBtn
            size="fat"
            title="Modern Flash"
            description="Interactive vector graphics and retro game stage powered by Modern Flash."
          />
          {renderSoundToggleButton('light')}
        </div>
      )}

      {children}
    </div>
  );
}

export default GameMenu;
