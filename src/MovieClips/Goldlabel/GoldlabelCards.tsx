import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FC,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import {
  playSproingHover,
  playSproingPress,
  playSproingRest,
  prefersReducedMotion,
} from '../../themes/apple/sproing';
import modernFlashImg from './assets/svg/dice/flash.svg';
import modernNxImg from './assets/svg/dice/nx.svg';
import modernPublishingImg from './assets/svg/dice/publishing.svg';
import wolfpackImg from './assets/svg/dice/wolfpack.svg';
import wordpressImg from './assets/svg/dice/wordpress.svg';
import gpxrouteImg from './assets/svg/dice/gpxroute.svg';
import { WomblatorLogo } from '../Womblator/WomblatorLogo';
import womblatorBgThumb from '../Womblator/assets/jpg/thumbs/06_Tricycle_Race/01_Empty_Track_Start.jpg';
import { PokerDiceLogo } from '../PokerDice';
import { PokerFeltBackground } from '../PokerDice/PokerFeltBackground';
import { TimemachineLogo } from '../Timemachine';
import { TimeMachineCardStarfield } from '../Timemachine/TimeMachineCardStarfield';
import type { GoldlabelMode } from './types';

export interface GoldlabelCardItem {
  id: string;
  title: string;
  subheader: string;
  image: string;
  bgClassName: string;
}

export const GOLDLABEL_CARDS: readonly GoldlabelCardItem[] = [
  {
    id: 'modern-flash',
    title: 'Modern Flash',
    subheader: 'Motion. Timelines. Stage.',
    image: modernFlashImg,
    bgClassName: 'flash-gl-bg-black',
  },
  {
    id: 'modern-nx',
    title: 'Modern JavaScript',
    subheader: 'Monorepo. Workspace. Core.',
    image: modernNxImg,
    bgClassName: 'flash-gl-bg-slate',
  },
  {
    id: 'modern-publishing',
    title: 'Modern Publishing',
    subheader: 'Books. Guides. Standards.',
    image: modernPublishingImg,
    bgClassName: 'flash-gl-bg-black',
  },
  {
    id: 'wolfpack',
    title: 'Wolfpack',
    subheader: 'Agents. Rules. Execution.',
    image: wolfpackImg,
    bgClassName: 'flash-gl-bg-navy',
  },
  {
    id: 'modern-wordpress',
    title: 'Modern WordPress',
    subheader: 'Blocks. Themes. Speed.',
    image: wordpressImg,
    bgClassName: 'flash-gl-bg-black',
  },
  {
    id: 'gpxroute',
    title: 'GpxRoute',
    subheader: 'Routes. Tracks. Elevation.',
    image: gpxrouteImg,
    bgClassName: 'flash-gl-bg-navy',
  },
];

interface GameMenuLinkButtonProps {
  href: string;
  label: string;
  background: ReactNode;
  children: ReactNode;
}

const GameMenuLinkButton: FC<GameMenuLinkButtonProps> = ({
  href,
  label,
  background,
  children,
}) => {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const el = linkRef.current;
    return () => {
      if (el) {
        gsap.killTweensOf(el);
      }
    };
  }, []);

  return (
    <a
      ref={linkRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flash-gl-womblator-link"
      onMouseEnter={() => {
        setIsHovered(true);
        playSproingHover(linkRef.current);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        playSproingRest(linkRef.current);
      }}
      onPointerDown={() => {
        playSproingPress(linkRef.current);
      }}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: '68px',
        padding: '10px 16px',
        boxSizing: 'border-box',
        borderRadius: '14px',
        border: isHovered
          ? '1.5px solid rgba(252, 255, 32, 0.72)'
          : '1.5px solid rgba(148, 163, 184, 0.24)',
        background:
          'linear-gradient(145deg, rgba(15, 23, 42, 0.88), rgba(2, 6, 23, 0.94))',
        boxShadow: isHovered
          ? '0 16px 36px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(252, 255, 32, 0.24)'
          : '0 10px 26px rgba(0, 0, 0, 0.38)',
        overflow: 'hidden',
        textDecoration: 'none',
        pointerEvents: 'auto',
      }}
    >
      {background}
      <span
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {children}
      </span>
    </a>
  );
};

interface SproingCardButtonProps {
  card: GoldlabelCardItem;
  hasSelection: boolean;
  isSelected: boolean;
  isSettled: boolean;
  lockedSize: number | null;
  registerRef: (el: HTMLDivElement | null) => void;
  onSelect: (cardId: string) => void;
}

const SproingCardButton: FC<SproingCardButtonProps> = ({
  card,
  hasSelection,
  isSelected,
  isSettled,
  lockedSize,
  registerRef,
  onSelect,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const buttonsRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusVisible, setIsFocusVisible] = useState(false);

  const setRefs = (el: HTMLDivElement | null) => {
    cardRef.current = el;
    registerRef(el);
  };

  useEffect(() => {
    const el = cardRef.current;
    return () => {
      if (el) {
        gsap.killTweensOf(el);
      }
    };
  }, []);

  useEffect(() => {
    const el = textRef.current;
    const buttonsEl = buttonsRef.current;
    if (!isSettled || !el) return;
    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1, y: 0 });
      if (buttonsEl) {
        gsap.set(buttonsEl, { opacity: 1, x: 0 });
      }
      return;
    }
    gsap.fromTo(
      el,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out' },
    );
    if (buttonsEl) {
      gsap.fromTo(
        buttonsEl,
        { opacity: 0, x: 12 },
        { opacity: 1, x: 0, duration: 0.28, ease: 'power2.out', delay: 0.04 },
      );
    }
    return () => {
      gsap.killTweensOf(el);
      if (buttonsEl) {
        gsap.killTweensOf(buttonsEl);
      }
    };
  }, [isSettled]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!hasSelection) {
      playSproingHover(cardRef.current);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!hasSelection) {
      playSproingRest(cardRef.current);
    }
  };

  const handlePointerDown = () => {
    if (!hasSelection) {
      playSproingPress(cardRef.current);
    }
  };

  const handleClick = () => {
    onSelect(card.id);
  };

  const handleFocus = (e: FocusEvent<HTMLButtonElement>) => {
    try {
      if (e.currentTarget.matches(':focus-visible')) {
        setIsFocusVisible(true);
        if (!hasSelection) {
          playSproingHover(cardRef.current);
        }
      }
    } catch {
      // Ignore selector errors in non-standard environments
    }
  };

  const handleBlur = () => {
    setIsFocusVisible(false);
    if (!isHovered && !hasSelection) {
      playSproingRest(cardRef.current);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!hasSelection && (e.key === ' ' || e.key === 'Enter')) {
      playSproingPress(cardRef.current);
    }
  };

  const hasWomblatorLogo = card.id === 'modern-flash';
  const isModernFlashOpen = hasWomblatorLogo && isSelected;
  const openLogoSize = lockedSize
    ? isModernFlashOpen
      ? Math.round(lockedSize * 0.55)
      : lockedSize
    : null;

  return (
    <div
      ref={setRefs}
      className={`flash-goldlabel-card-surface ${card.bgClassName}`}
      aria-hidden={hasSelection && !isSelected ? true : undefined}
      data-card-id={card.id}
      style={{
        display: 'block',
        minHeight: '44px',
        padding: 0,
        margin: 0,
        border: 'none',
        borderRadius: '12px',
        boxShadow: 'none',
        overflow: 'hidden',
        pointerEvents: hasSelection && !isSelected ? 'none' : 'auto',
        outline: isFocusVisible ? '2px solid #15868F' : 'none',
        outlineOffset: '3px',
        willChange: 'transform, width, height',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <button
        type="button"
        aria-label={card.title}
        tabIndex={hasSelection && !isSelected ? -1 : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          padding: 0,
          margin: 0,
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          outline: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      />
      <img
        src={card.image}
        alt={card.title}
        draggable={false}
        style={{
          position: 'absolute',
          top: openLogoSize
            ? isModernFlashOpen
              ? 'calc(50% + 28px)'
              : 'calc(50% - 28px)'
            : '50%',
          left: isModernFlashOpen ? 'max(24px, calc(50% - 244px))' : '50%',
          transform: isModernFlashOpen ? 'translate(0, -50%)' : 'translate(-50%, -50%)',
          display: 'block',
          width: openLogoSize ? `${openLogoSize}px` : '100%',
          height: openLogoSize ? `${openLogoSize}px` : '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
      {isSettled && lockedSize !== null && openLogoSize !== null && (
        <>
          <span
            ref={textRef}
            style={{
              position: 'absolute',
              top: isModernFlashOpen
                ? `calc(50% - ${Math.round(openLogoSize / 2) + 28}px)`
                : `calc(50% + ${Math.round(lockedSize / 2) - 24}px)`,
              left: isModernFlashOpen ? 'max(24px, calc(50% - 244px))' : 0,
              right: isModernFlashOpen ? 'auto' : 0,
              display: 'block',
              padding: isModernFlashOpen ? 0 : '0 24px',
              textAlign: isModernFlashOpen ? 'left' : 'center',
              fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <span
              style={{
                display: 'block',
                fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.15,
                color: '#FFFFFF',
              }}
            >
              {card.title}
            </span>
            <span
              style={{
                display: 'block',
                marginTop: '2px',
                fontSize: 'clamp(0.875rem, 1.8vw, 1.05rem)',
                fontWeight: 500,
                letterSpacing: '0.01em',
                lineHeight: 1.3,
                color: 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {card.subheader}
            </span>
          </span>
          {hasWomblatorLogo && (
            <div
              ref={buttonsRef}
              style={{
                position: 'absolute',
                top: '50%',
                right: 'max(24px, calc(50% - 244px))',
                transform: 'translateY(-50%)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                width: 'min(248px, 46%)',
                pointerEvents: 'none',
              }}
            >
              <GameMenuLinkButton
                href="https://modern-flash.pro/womblator"
                label="Womblator"
                background={
                  <span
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
                        transform: 'scale(1.36)',
                        display: 'block',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'radial-gradient(ellipse 88% 82% at 50% 50%, rgba(15, 23, 42, 0.34) 0%, rgba(2, 6, 23, 0.64) 100%)',
                      }}
                    />
                  </span>
                }
              >
                <WomblatorLogo
                  mode="dark"
                  width="100%"
                  height="auto"
                  decorative
                />
              </GameMenuLinkButton>
              <GameMenuLinkButton
                href="https://modern-flash.pro/poker-dice"
                label="Poker Dice"
                background={<PokerFeltBackground />}
              >
                <PokerDiceLogo
                  width="100%"
                  height="auto"
                  decorative
                  interactiveDice={false}
                />
              </GameMenuLinkButton>
              <GameMenuLinkButton
                href="https://modern-flash.pro/timemachine"
                label="Time Machine"
                background={<TimeMachineCardStarfield />}
              >
                <TimemachineLogo
                  width="100%"
                  height="auto"
                  decorative
                  animated={false}
                />
              </GameMenuLinkButton>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export interface GoldlabelCardsHandle {
  goHome: () => void;
}

export interface GoldlabelCardsProps {
  mode: GoldlabelMode;
  onCardClick?: (cardId: string) => void;
}

export const GoldlabelCards = forwardRef<GoldlabelCardsHandle, GoldlabelCardsProps>(
  ({ mode: _mode, onCardClick }, ref) => {
    const navRef = useRef<HTMLElement | null>(null);
    const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
    const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
    const selectTlRef = useRef<gsap.core.Timeline | null>(null);
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
    const [settledCardId, setSettledCardId] = useState<string | null>(null);
    const [lockedCardSize, setLockedCardSize] = useState<number | null>(null);

    useEffect(() => {
      return () => {
        selectTlRef.current?.kill();
      };
    }, []);

    // Keep the expanded background aligned with the viewport if resized while a card is open
    useEffect(() => {
      if (!selectedCardId) return;
      const navEl = navRef.current;
      const selectedIdx = GOLDLABEL_CARDS.findIndex((c) => c.id === selectedCardId);
      const slotEl = selectedIdx >= 0 ? slotRefs.current[selectedIdx] : null;
      const cardEl = selectedIdx >= 0 ? cardRefs.current[selectedIdx] : null;
      if (!navEl || !slotEl || !cardEl || typeof ResizeObserver === 'undefined') return;

      const observer = new ResizeObserver(() => {
        gsap.set(cardEl, {
          x: -slotEl.offsetLeft,
          y: -slotEl.offsetTop,
          width: navEl.clientWidth,
          height: navEl.clientHeight,
        });
      });
      observer.observe(navEl);
      return () => observer.disconnect();
    }, [selectedCardId]);

  const handleSelect = (cardId: string) => {
    const navEl = navRef.current;
    const clickedIndex = GOLDLABEL_CARDS.findIndex((c) => c.id === cardId);
    const slotEl = clickedIndex >= 0 ? slotRefs.current[clickedIndex] : null;
    const clickedEl = clickedIndex >= 0 ? cardRefs.current[clickedIndex] : null;

    if (!navEl || !slotEl || !clickedEl) {
      setSelectedCardId((prev) => (prev === cardId ? null : cardId));
      onCardClick?.(cardId);
      return;
    }

    const otherEntries = GOLDLABEL_CARDS.map((c, idx) => ({
      el: cardRefs.current[idx],
      idx,
      id: c.id,
    })).filter((entry): entry is { el: HTMLDivElement; idx: number; id: string } =>
      Boolean(entry.el && entry.id !== cardId),
    );

    const otherEls = otherEntries.map((e) => e.el);

    selectTlRef.current?.kill();
    gsap.killTweensOf([clickedEl, ...otherEls]);

    if (selectedCardId === cardId) {
      setSettledCardId(null);
      setSelectedCardId(null);
      onCardClick?.(cardId);

      if (prefersReducedMotion()) {
        gsap.set(clickedEl, {
          clearProps: 'width,height,zIndex,transformOrigin,x,y,scaleX,scaleY',
        });
        gsap.set(otherEls, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 });
        setLockedCardSize(null);
        return;
      }

      const returnTl = gsap.timeline({
        onComplete: () => {
          gsap.set(clickedEl, {
            clearProps: 'width,height,zIndex,transformOrigin,x,y,scaleX,scaleY',
          });
          setLockedCardSize(null);
        },
      });
      selectTlRef.current = returnTl;

      returnTl.to(
        clickedEl,
        {
          x: 0,
          y: 0,
          width: slotEl.offsetWidth,
          height: slotEl.offsetHeight,
          scaleX: 1,
          scaleY: 1,
          duration: 0.44,
          ease: 'power3.out',
        },
        0,
      );

      returnTl.to(
        otherEls,
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.46,
          ease: 'back.out(1.2)',
          stagger: 0.06,
        },
        0.1,
      );
      return;
    }

    if (selectedCardId) {
      onCardClick?.(cardId);
      return;
    }

    const initialSize = slotEl.offsetWidth;
    setSettledCardId(null);
    setLockedCardSize(initialSize);
    setSelectedCardId(cardId);
    onCardClick?.(cardId);

    const targetX = -slotEl.offsetLeft;
    const targetY = -slotEl.offsetTop;
    const targetWidth = navEl.clientWidth;
    const targetHeight = navEl.clientHeight;

    gsap.set(clickedEl, {
      zIndex: 10,
      width: initialSize,
      height: slotEl.offsetHeight,
    });

    if (prefersReducedMotion()) {
      gsap.set(otherEls, { opacity: 0 });
      gsap.set(clickedEl, {
        x: targetX,
        y: targetY,
        width: targetWidth,
        height: targetHeight,
        scaleX: 1,
        scaleY: 1,
      });
      setSettledCardId(cardId);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setSettledCardId(cardId);
      },
    });
    selectTlRef.current = tl;

    const clickedCenterX = slotEl.offsetLeft + slotEl.offsetWidth / 2;
    const fallY = (typeof window !== 'undefined' ? window.innerHeight : 900) + 140;

    otherEntries.forEach((entry, i) => {
      const otherSlot = slotRefs.current[entry.idx];
      const otherCenterX = otherSlot
        ? otherSlot.offsetLeft + otherSlot.offsetWidth / 2
        : clickedCenterX;
      const deltaX = otherCenterX - clickedCenterX;
      const dir =
        Math.abs(deltaX) > 4
          ? Math.sign(deltaX)
          : entry.idx % 2 === 0
            ? -1
            : 1;

      const jitter = (min: number, max: number) => min + Math.random() * (max - min);

      const startOffset = i * 0.035 + jitter(0, 0.035);
      const upDuration = jitter(0.15, 0.21);
      const fallDuration = jitter(0.32, 0.4);
      const totalDuration = upDuration + fallDuration;

      const targetX = dir * jitter(120, 230) + jitter(-28, 28);
      const apexY = -jitter(36, 84);
      const targetRot = dir * jitter(14, 34) + jitter(-6, 6);
      const targetScale = jitter(0.7, 0.82);

      // Horizontal drift and tumble across the whole flight
      tl.to(
        entry.el,
        {
          x: targetX,
          rotation: targetRot,
          scale: targetScale,
          duration: totalDuration,
          ease: 'power1.out',
        },
        startOffset,
      );

      // Upward pop to arc apex
      tl.to(
        entry.el,
        {
          y: apexY,
          duration: upDuration,
          ease: 'power2.out',
        },
        startOffset,
      );

      // Gravity pull downward
      tl.to(
        entry.el,
        {
          y: fallY,
          duration: fallDuration,
          ease: 'power2.in',
        },
        startOffset + upDuration,
      );

      // Fade out near the end of the fall
      tl.to(
        entry.el,
        {
          opacity: 0,
          duration: 0.18,
          ease: 'power1.in',
        },
        startOffset + totalDuration - 0.18,
      );
    });

    tl.to(
      clickedEl,
      {
        x: targetX,
        y: targetY,
        width: targetWidth,
        height: targetHeight,
        scaleX: 1,
        scaleY: 1,
        duration: 0.52,
        ease: 'power3.out',
      },
      0.08,
    );
  };

  useImperativeHandle(
    ref,
    () => ({
      goHome: () => {
        if (selectedCardId) {
          handleSelect(selectedCardId);
        }
      },
    }),
    [selectedCardId],
  );

  return (
    <nav
      ref={navRef}
      aria-label="Goldlabel projects"
      className="flash-goldlabel-cards"
    >
      <style>{`
        .flash-goldlabel-cards {
          position: relative;
          flex: 0 1 auto;
          min-height: 0;
          width: 100%;
          max-width: 540px;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          align-items: center;
        }
        .flash-goldlabel-cards > .flash-goldlabel-card-slot {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          height: auto;
          max-height: 100%;
        }
        .flash-goldlabel-card-slot > .flash-goldlabel-card-surface {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
        .flash-gl-womblator-link:focus-visible {
          outline: 2px solid #15868F;
          outline-offset: 3px;
        }
        .flash-gl-bg-black {
          background-color: #000000;
        }
        .flash-gl-bg-slate {
          background-color: #0F172A;
        }
        .flash-gl-bg-navy {
          background-color: #0D1529;
        }
        @media (prefers-color-scheme: dark) {
          .flash-gl-bg-navy {
            background-color: #000000;
          }
        }
        @media (min-width: 640px) {
          .flash-goldlabel-cards {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            max-width: min(660px, 72dvh);
            gap: 12px;
          }
        }
      `}</style>
      {GOLDLABEL_CARDS.map((card, idx) => (
        <div
          key={card.id}
          ref={(el) => {
            slotRefs.current[idx] = el;
          }}
          className="flash-goldlabel-card-slot"
        >
          <SproingCardButton
            card={card}
            hasSelection={selectedCardId !== null}
            isSelected={selectedCardId === card.id}
            isSettled={settledCardId === card.id}
            lockedSize={selectedCardId === card.id ? lockedCardSize : null}
            registerRef={(el) => {
              cardRefs.current[idx] = el;
            }}
            onSelect={handleSelect}
          />
        </div>
      ))}
    </nav>
  );
});

GoldlabelCards.displayName = 'GoldlabelCards';
