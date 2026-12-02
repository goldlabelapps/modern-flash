import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import { playSound, soundManager } from '../../Sound';
import { StarWars } from '../StarWars';
import { LightningBolt } from '../LightningBolt';
import { Blackjack } from '../Blackjack';
import { Pingpongball } from '../Pingpongball';
import { PokerDice, PokerDiceLogo } from '../PokerDice';
import { Timemachine, TimemachineLogo } from '../Timemachine';
import { Battletank } from '../Battletank';
import { SoundFX } from '../SoundFX';
import { Ident } from '../Ident';
import { SpriteMC } from '../Sprite';
import { AgentText } from '../Typography/AgentText';
import { HomeBtn, GamepadIcon } from '../../components/HomeBtn';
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

interface LogoMenuButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  children: ReactNode;
}

function LogoMenuButton({
  label,
  selected,
  onClick,
  onMouseEnter,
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
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '112px',
        margin: 0,
        padding: '20px 22px',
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
        overflow: 'visible',
        borderRadius: '18px',
        outline: isFocused ? '2px solid #FCFF20' : 'none',
        outlineOffset: '4px',
      }}
    >
      {children}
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

  // Flash Logo Home Item
  const flashLogoItem: GameMenuItem = {
    id: 'flash-logo',
    label: 'Modern Flash',
    description: 'Return to stage home',
    badge: 'HOME',
    icon: '⚡',
    route: '/',
  };

  // Default menu covering primary options including the Flash logo
  const defaultItems: GameMenuItem[] = [
    flashLogoItem,
    {
      id: 'timemachine',
      label: 'Time Machine',
      description: 'Vector Time Machine on lunar surface with parallax starfield',
      badge: 'TIME',
      icon: '⏳',
      movie: 'timemachine',
    },
    {
      id: 'poker-dice',
      label: 'Poker Dice',
      description: 'Single die vector placeholder graphic',
      badge: 'DICE',
      icon: '🎲',
      movie: 'poker-dice',
    },
  ];

  const rootItems = customItems
    ? customItems.some((it) => it.id === 'flash-logo' || it.id === 'flash-home')
      ? customItems
      : [flashLogoItem, ...customItems]
    : defaultItems;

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
      activeMovie === 'Timemachine';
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
        padding: 'clamp(12px, 2vw, 24px)',
        paddingBottom: activeMovie
          ? 'clamp(12px, 2vw, 24px)'
          : 'calc(clamp(12px, 2vw, 24px) + 84px)',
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
            <div
              style={{
                position: 'absolute',
                top: 'clamp(12px, 2vh, 20px)',
                right: 'clamp(12px, 2vw, 24px)',
                zIndex: 40,
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <HomeBtn
                label="Game Menu"
                ariaLabel="Game Menu"
                iconOnly
                leadingIcon={<GamepadIcon size={26} />}
                size="fat"
                selected={activeMovieHomeSelected}
                onClick={handleBack}
              />
            </div>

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
              padding: '8px',
              boxSizing: 'border-box',
            }}
          >
            <style>{`
              .flash-game-menu-grid {
                width: 100%;
                max-width: 400px;
                display: grid;
                grid-template-columns: 1fr;
                gap: 16px;
                align-items: stretch;
              }
              .flash-game-menu-row-full {
                grid-column: 1 / -1;
              }
              @media (min-width: 640px) {
                .flash-game-menu-grid {
                  max-width: 760px;
                  grid-template-columns: repeat(2, minmax(0, 1fr));
                  gap: 20px;
                }
                .flash-game-menu-card {
                  min-height: 128px !important;
                  padding: 24px 22px !important;
                }
              }
            `}</style>
            <div ref={listRef} className="flash-game-menu-grid">
              {navStack.length > 0 && (
                <HomeBtn
                  key="nav-back-button"
                  className="flash-game-menu-row-full"
                  label="Game Menu"
                  leadingIcon={<GamepadIcon size={22} />}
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
                      onClick={() => {
                        setSelectedIndex(idx);
                        activateItem(item);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        triggerSound('blip');
                      }}
                    >
                      <TimemachineLogo width="100%" height="auto" decorative animated={false} />
                    </LogoMenuButton>
                  );
                }

                return (
                  <AppleButton
                    key={item.id}
                    className="flash-game-menu-row-full"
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

      {children}
    </div>
  );
}

export default GameMenu;
