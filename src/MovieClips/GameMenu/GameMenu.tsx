/// <reference types="vite/client" />
import {
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import { playSound, soundManager, useSound } from '../../Sound';
import { PokerDiceLogo } from '../PokerDice/PokerDiceLogo';
import { TimemachineLogo } from '../Timemachine/TimemachineLogo';
import { TimeMachineCardStarfield } from '../Timemachine/TimeMachineCardStarfield';
import { WomblatorLogo } from '../Womblator/WomblatorLogo';
import { GPXRouteLogo } from '../GPXRoute/GPXRouteLogo';
import { InfoDiceLogo } from '../InfoDice/InfoDiceLogo';
import { AgentText } from '../Typography/AgentText';
import { HomeBtn, SoundOnIcon, SoundOffIcon } from '../../components/HomeBtn';
import { ShareBtn } from '../../components/ShareBtn';
import { Button as AppleButton } from '../../themes/apple';
import { WORDPRESS_PRESET_COLORS } from '../../themes/wordpress';
import {
  playSproingHover,
  playSproingPress,
  playSproingActivate,
  playSproingRest,
} from '../../themes/apple/sproing';
import type { GameMenuItem, GameMenuProps } from './types';

const StarFighter = lazy(() =>
  import('../StarFighter').then((m) => ({ default: m.StarFighter }))
);
const LightningBolt = lazy(() =>
  import('../LightningBolt').then((m) => ({ default: m.LightningBolt }))
);
const Blackjack = lazy(() =>
  import('../Blackjack').then((m) => ({ default: m.Blackjack }))
);
const Pingpongball = lazy(() =>
  import('../Pingpongball').then((m) => ({ default: m.Pingpongball }))
);
const PokerDice = lazy(() =>
  import('../PokerDice/PokerDice').then((m) => ({ default: m.PokerDice }))
);
const Timemachine = lazy(() =>
  import('../Timemachine/Timemachine').then((m) => ({ default: m.Timemachine }))
);
const Battletank = lazy(() =>
  import('../Battletank').then((m) => ({ default: m.Battletank }))
);
const SoundFX = lazy(() =>
  import('../SoundFX').then((m) => ({ default: m.SoundFX }))
);
const Ident = lazy(() =>
  import('../Ident').then((m) => ({ default: m.Ident }))
);
const Goldlabel = lazy(() =>
  import('../Goldlabel').then((m) => ({ default: m.Goldlabel }))
);
const Typewriter = lazy(() =>
  import('../Typewriter').then((m) => ({ default: m.Typewriter }))
);
const Womblator = lazy(() =>
  import('../Womblator/Womblator').then((m) => ({ default: m.Womblator }))
);
const GPXRoute = lazy(() =>
  import('../GPXRoute/GPXRoute').then((m) => ({ default: m.GPXRoute }))
);
const InfoDice = lazy(() =>
  import('../InfoDice/InfoDice').then((m) => ({ default: m.InfoDice }))
);
const Govmint = lazy(() =>
  import('../Govmint').then((m) => ({ default: m.Govmint }))
);
const SpriteMC = lazy(() =>
  import('../Sprite').then((m) => ({ default: m.SpriteMC }))
);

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

interface LogoMenuButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onFocusSelect?: () => void;
  background?: ReactNode;
  href?: string;
  className?: string;
  children: ReactNode;
}

function LogoMenuButton({
  label,
  selected,
  onClick,
  onMouseEnter,
  onFocusSelect,
  background,
  href,
  className,
  children,
}: LogoMenuButtonProps) {
  const buttonRef = useRef<HTMLElement | null>(null);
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

  const sharedProps = {
    className: `flash-game-menu-card ${className ?? ''}`.trim(),
    'aria-label': label,
    'aria-current': selected ? ('true' as const) : undefined,
    onClick: () => {
      playSproingActivate(buttonRef.current);
      onClick();
    },
    onMouseEnter: () => {
      setIsHovered(true);
      playSproingHover(buttonRef.current);
      onMouseEnter();
    },
    onMouseLeave: () => {
      setIsHovered(false);
      if (!selected) {
        playSproingRest(buttonRef.current);
      }
    },
    onMouseDown: () => {
      playSproingPress(buttonRef.current);
    },
    onMouseUp: () => {
      playSproingHover(buttonRef.current);
    },
    onFocus: () => {
      setIsFocused(true);
      onFocusSelect?.();
    },
    onBlur: () => setIsFocused(false),
    style: {
      position: 'relative' as const,
      width: '100%',
      height: '100%',
      minHeight: '102px',
      margin: 0,
      padding: '16px 20px',
      boxSizing: 'border-box' as const,
      border: isHighlighted
        ? `1.5px solid ${WORDPRESS_PRESET_COLORS.blueberry3}`
        : '1.5px solid rgba(199, 209, 255, 0.28)',
      background: isHighlighted
        ? `linear-gradient(155deg, ${WORDPRESS_PRESET_COLORS.blueberry1} 0%, ${WORDPRESS_PRESET_COLORS.deepBlueberry} 100%)`
        : `linear-gradient(155deg, ${WORDPRESS_PRESET_COLORS.deepBlueberry} 0%, ${WORDPRESS_PRESET_COLORS.darkBlueberry} 100%)`,
      boxShadow: isHighlighted
        ? '0 16px 36px rgba(8, 40, 187, 0.56), 0 0 0 1px rgba(199, 209, 255, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.28)'
        : '0 10px 26px rgba(8, 40, 187, 0.42), inset 0 1px 0 rgba(239, 242, 255, 0.16)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: '18px',
      textDecoration: 'none',
      outline: isFocused ? `2px solid ${WORDPRESS_PRESET_COLORS.blueberry3}` : 'none',
      outlineOffset: '4px',
      transition: 'background 180ms ease, border-color 180ms ease, box-shadow 180ms ease',
    },
  };

  const innerContent = (
    <>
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
    </>
  );

  if (href) {
    return (
      <a
        ref={(el) => {
          buttonRef.current = el;
        }}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        {...sharedProps}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={(el) => {
        buttonRef.current = el;
      }}
      type="button"
      {...sharedProps}
    >
      {innerContent}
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

  const gridButtonCount = currentItems.filter(
    (item) => item.id !== 'flash-logo' && item.id !== 'flash-home'
  ).length;
  const hasOddButtonCount = gridButtonCount % 2 === 1;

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
      activeMovie === 'info-dice' ||
      activeMovie === 'InfoDice';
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
      case 'starfighter':
      case 'macromedia':
        return <StarFighter color="#E5252A" />;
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
      case 'info-dice':
      case 'InfoDice':
        return <InfoDice style={{ width: '100%', height: '100%' }} />;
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
        padding: activeMovie ? 0 : 'clamp(12px, 2vw, 24px)',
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
                activeMovie === 'info-dice' ||
                activeMovie === 'InfoDice' ||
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
              <Suspense fallback={null}>{renderActiveMovie()}</Suspense>
            </div>
          </div>
        ) : (
          // Responsive Grid: Full-width top row, stacked cards on mobile, side-by-side at sm+
          <div
            style={{
              flex: 1,
              width: '100%',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              overflowX: 'hidden',
              overflowY: 'auto',
              padding: '16px 8px 80px 8px',
              boxSizing: 'border-box',
              position: 'relative',
            }}
          >
            <style>{`
              .flash-game-menu-grid {
                width: 100%;
                max-width: 400px;
                margin: auto 0;
                display: grid;
                grid-template-columns: 1fr;
                gap: 12px;
                align-items: stretch;
              }
              .flash-game-menu-row-full {
                grid-column: 1 / -1;
              }
              .flash-game-menu-tv-header {
                height: 102px;
                padding: 0 !important;
              }
              .flash-game-menu-ident-scaler {
                width: 360px;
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
                <LogoMenuButton
                  label="Modern Flash"
                  href="https://modern-publishing.pro/books/modern-flash/"
                  className={`flash-game-menu-tv-header${hasOddButtonCount ? '' : ' flash-game-menu-row-full'}`}
                  selected={false}
                  onClick={() => triggerSound('accept')}
                  onMouseEnter={() => triggerSound('blip')}
                >
                  <div className="flash-game-menu-ident-scaler">
                    <Ident
                      background="none"
                      width="360px"
                      height="220px"
                      style={{
                        padding: '12px',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                </LogoMenuButton>
              )}
              {navStack.length > 0 && (
                <HomeBtn
                  key="nav-back-button"
                  className="flash-game-menu-row-full"
                  label="Game Menu"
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

                if (item.id === 'info-dice' || item.movie === 'info-dice') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'InfoDice'}
                      selected={isSelected}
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
                      <InfoDiceLogo width="100%" height="auto" decorative animated />
                    </LogoMenuButton>
                  );
                }

                if (item.id === 'poker-dice' || item.movie === 'poker-dice') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'Poker Dice'}
                      selected={isSelected}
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
                      background={<TimeMachineCardStarfield background="transparent" />}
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
                      <GPXRouteLogo width="100%" height="auto" decorative />
                    </LogoMenuButton>
                  );
                }

                if (item.id === 'womblator' || item.movie === 'womblator') {
                  return (
                    <LogoMenuButton
                      key={item.id}
                      label={item.label || 'Womblator'}
                      selected={isSelected}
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
