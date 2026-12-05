import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FC,
  type FocusEvent,
  type KeyboardEvent,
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
import type { GoldlabelMode } from './types';

export interface GoldlabelCardItem {
  id: string;
  title: string;
  image: string;
  bgClassName: string;
}

export const GOLDLABEL_CARDS: readonly GoldlabelCardItem[] = [
  { id: 'modern-flash', title: 'Modern Flash', image: modernFlashImg, bgClassName: 'flash-gl-bg-black' },
  { id: 'modern-nx', title: 'Modern Nx', image: modernNxImg, bgClassName: 'flash-gl-bg-slate' },
  { id: 'modern-publishing', title: 'Modern Publishing', image: modernPublishingImg, bgClassName: 'flash-gl-bg-publishing' },
  { id: 'wolfpack', title: 'Wolfpack', image: wolfpackImg, bgClassName: 'flash-gl-bg-navy' },
  { id: 'modern-wordpress', title: 'Modern WordPress', image: wordpressImg, bgClassName: 'flash-gl-bg-black' },
  { id: 'gpxroute', title: 'GpxRoute', image: gpxrouteImg, bgClassName: 'flash-gl-bg-navy' },
];

interface SproingCardButtonProps {
  card: GoldlabelCardItem;
  hasSelection: boolean;
  isSelected: boolean;
  lockedSize: number | null;
  registerRef: (el: HTMLButtonElement | null) => void;
  onSelect: (cardId: string) => void;
}

const SproingCardButton: FC<SproingCardButtonProps> = ({
  card,
  hasSelection,
  isSelected,
  lockedSize,
  registerRef,
  onSelect,
}) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusVisible, setIsFocusVisible] = useState(false);

  const setRefs = (el: HTMLButtonElement | null) => {
    buttonRef.current = el;
    registerRef(el);
  };

  useEffect(() => {
    const el = buttonRef.current;
    return () => {
      if (el) {
        gsap.killTweensOf(el);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!hasSelection) {
      playSproingHover(buttonRef.current);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (!hasSelection) {
      playSproingRest(buttonRef.current);
    }
  };

  const handlePointerDown = () => {
    if (!hasSelection) {
      playSproingPress(buttonRef.current);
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
          playSproingHover(buttonRef.current);
        }
      }
    } catch {
      // Ignore selector errors in non-standard environments
    }
  };

  const handleBlur = () => {
    setIsFocusVisible(false);
    if (!isHovered && !hasSelection) {
      playSproingRest(buttonRef.current);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!hasSelection && (e.key === ' ' || e.key === 'Enter')) {
      playSproingPress(buttonRef.current);
    }
  };

  return (
    <button
      ref={setRefs}
      type="button"
      className={card.bgClassName}
      aria-label={card.title}
      aria-hidden={hasSelection && !isSelected ? true : undefined}
      tabIndex={hasSelection && !isSelected ? -1 : undefined}
      data-card-id={card.id}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      style={{
        display: 'block',
        minHeight: '44px',
        padding: 0,
        margin: 0,
        border: 'none',
        borderRadius: '12px',
        boxShadow: 'none',
        overflow: 'hidden',
        cursor: 'pointer',
        pointerEvents: hasSelection && !isSelected ? 'none' : 'auto',
        outline: isFocusVisible ? '2px solid #15868F' : 'none',
        outlineOffset: '3px',
        willChange: 'transform, width, height',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <img
        src={card.image}
        alt={card.title}
        draggable={false}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'block',
          width: lockedSize ? `${lockedSize}px` : '100%',
          height: lockedSize ? `${lockedSize}px` : '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
    </button>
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
    const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const selectTlRef = useRef<gsap.core.Timeline | null>(null);
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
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
    })).filter((entry): entry is { el: HTMLButtonElement; idx: number; id: string } =>
      Boolean(entry.el && entry.id !== cardId),
    );

    const otherEls = otherEntries.map((e) => e.el);

    selectTlRef.current?.kill();
    gsap.killTweensOf([clickedEl, ...otherEls]);

    if (selectedCardId === cardId) {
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
      return;
    }

    const tl = gsap.timeline();
    selectTlRef.current = tl;

    tl.to(
      otherEls,
      {
        x: (i) => (otherEntries[i].idx % 2 === 0 ? -180 : 180),
        y: '100vh',
        scale: 0.76,
        rotation: (i) => (otherEntries[i].idx % 2 === 0 ? -14 : 14),
        opacity: 0,
        duration: 0.44,
        ease: 'back.in(1.2)',
        stagger: 0.06,
      },
      0,
    );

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
        .flash-goldlabel-card-slot > button {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }
        .flash-gl-bg-black {
          background-color: #000000;
        }
        .flash-gl-bg-slate {
          background-color: #0F172A;
        }
        .flash-gl-bg-publishing {
          background-color: #000000;
        }
        @media (prefers-color-scheme: light) {
          .flash-gl-bg-publishing {
            background-color: #FFFFFF;
          }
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
