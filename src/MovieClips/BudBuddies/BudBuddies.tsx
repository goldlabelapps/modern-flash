import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
} from 'react';
import { gsap } from 'gsap';
import { CleverText } from '../Typography/CleverText';
import { DieStage, type DieStageHandle } from '../InfoDice/DieStage';
import type { InfoDiceCardItem } from '../InfoDice/characters';
import AppleButton from '../../themes/apple/Button';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import logoSvgUrl from './assets/logo-footer-optimised.svg';
import illustrationUrl from './assets/illustration.webp';
import { BUDBUDDIES_PRODUCTS, type BudBuddiesProductCard } from './products';
import type { BudBuddiesProps } from './types';

type BudBuddiesScene = 'intro' | 'dice';

interface SnowFlake {
  id: number;
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  duration: number;
  delay: number;
}

function DiceIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export const BudBuddies: FC<BudBuddiesProps> = ({
  width = '100%',
  height = '100%',
  autoPlay = true,
  speed = 1,
  onComplete,
  className = '',
  style,
}) => {
  const [scene, setScene] = useState<BudBuddiesScene>('intro');
  const [introKey, setIntroKey] = useState(0);
  const [introTextDone, setIntroTextDone] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [hasRolledOnce, setHasRolledOnce] = useState(false);
  const [activeProduct, setActiveProduct] = useState<BudBuddiesProductCard | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const diceSceneRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const dieRef = useRef<DieStageHandle | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const snowflakes = useMemo<readonly SnowFlake[]>(() => {
    const flakes: SnowFlake[] = [];
    for (let i = 0; i < 28; i += 1) {
      flakes.push({
        id: i,
        cx: ((i * 37 + 13) % 96) + 2,
        cy: ((i * 53 + 7) % 92) + 4,
        r: (i % 3) + 1.2,
        opacity: 0.16 + (i % 4) * 0.08,
        duration: 6 + (i % 5) * 1.8,
        delay: (i % 7) * 0.6,
      });
    }
    return flakes;
  }, []);

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  const transitionToDice = useCallback(() => {
    clearTransitionTimer();
    const introEl = introRef.current;
    if (!introEl || prefersReducedMotion()) {
      setScene('dice');
      onComplete?.();
      return;
    }

    gsap.killTweensOf(introEl);
    gsap.to(introEl, {
      opacity: 0,
      scale: 0.96,
      duration: 0.45 / Math.max(0.25, speed),
      ease: 'power2.inOut',
      onComplete: () => {
        setScene('dice');
        onComplete?.();
      },
    });
  }, [clearTransitionTimer, onComplete, speed]);

  // Animate intro entrance
  useEffect(() => {
    if (scene !== 'intro') return;
    const introEl = introRef.current;
    if (!introEl || prefersReducedMotion()) return;

    gsap.killTweensOf(introEl);
    gsap.fromTo(
      introEl,
      { opacity: 0, y: 14, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65 / Math.max(0.25, speed),
        ease: 'power3.out',
      },
    );
  }, [scene, introKey, speed]);

  // Animate dice stage entrance
  useEffect(() => {
    if (scene !== 'dice') return;
    const diceEl = diceSceneRef.current;
    if (!diceEl || prefersReducedMotion()) return;

    gsap.killTweensOf(diceEl);
    gsap.fromTo(
      diceEl,
      { opacity: 0, scale: 0.95 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.55 / Math.max(0.25, speed),
        ease: 'power3.out',
      },
    );
  }, [scene, speed]);

  // Animate modal entrance
  useEffect(() => {
    if (!activeProduct) return;
    const modalEl = modalRef.current;
    if (!modalEl || prefersReducedMotion()) return;

    gsap.killTweensOf(modalEl);
    gsap.fromTo(
      modalEl,
      { opacity: 0, scale: 0.92, y: 12 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.3 / Math.max(0.25, speed),
        ease: 'back.out(1.4)',
      },
    );
  }, [activeProduct, speed]);

  // Close modal on Escape
  useEffect(() => {
    if (!activeProduct) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProduct(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProduct]);

  useEffect(() => {
    return () => {
      clearTransitionTimer();
    };
  }, [clearTransitionTimer]);

  const handleIntroFinish = useCallback(() => {
    setIntroTextDone(true);
    clearTransitionTimer();
    transitionTimerRef.current = setTimeout(() => {
      transitionToDice();
    }, 1500 / Math.max(0.25, speed));
  }, [clearTransitionTimer, speed, transitionToDice]);

  const handleReplayIntro = useCallback(() => {
    clearTransitionTimer();
    setActiveProduct(null);
    setIsRolling(false);
    setIntroTextDone(false);
    setIntroKey((prev) => prev + 1);
    setScene('intro');
  }, [clearTransitionTimer]);

  const findProductByCard = useCallback(
    (card: InfoDiceCardItem): BudBuddiesProductCard =>
      BUDBUDDIES_PRODUCTS.find((p) => p.id === card.id) ?? BUDBUDDIES_PRODUCTS[0],
    [],
  );

  const handleOpenFrontProduct = useCallback(() => {
    if (isRolling) return;
    const frontCard = dieRef.current?.getFrontCard();
    if (!frontCard) return;
    setActiveProduct(findProductByCard(frontCard));
  }, [findProductByCard, isRolling]);

  const handleTriggerRoll = useCallback(() => {
    if (isRolling) return;
    setActiveProduct(null);
    setIsRolling(true);
    setHasRolledOnce(true);
    dieRef.current?.roll();
  }, [isRolling]);

  const handleRollComplete = useCallback(
    (landedCard: InfoDiceCardItem) => {
      setIsRolling(false);
      setActiveProduct(findProductByCard(landedCard));
    },
    [findProductByCard],
  );

  const handleBuyNow = useCallback((url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  }, []);

  const reducedMotion = prefersReducedMotion();

  return (
    <div
      ref={stageRef}
      className={`flash-budbuddies ${className}`.trim()}
      data-movieclip="budbuddies"
      role="region"
      aria-label="BudBuddies Christmas Card"
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 50% 34%, #3D2148 0%, #24122D 58%, #130819 100%)',
        color: '#F8ECC3',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        padding: 'clamp(16px, 3vh, 28px) clamp(16px, 3vw, 32px)',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
        ...style,
      }}
    >
      <style>{`
        @keyframes budbuddies-snow-float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(10px);
          }
        }
        .budbuddies-flake {
          animation-name: budbuddies-snow-float;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
      `}</style>

      {/* Subtle ambient winter starlight / snow */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        {snowflakes.map((flake) => (
          <circle
            key={flake.id}
            className={reducedMotion ? undefined : 'budbuddies-flake'}
            cx={flake.cx}
            cy={flake.cy}
            r={flake.r * 0.28}
            fill={flake.id % 5 === 0 ? '#FFCB07' : '#F8ECC3'}
            opacity={flake.opacity}
            style={
              reducedMotion
                ? undefined
                : {
                    animationDuration: `${flake.duration}s`,
                    animationDelay: `${flake.delay}s`,
                  }
            }
          />
        ))}
      </svg>

      {/* Scene 1: Christmas Greeting Intro */}
      {scene === 'intro' && (
        <div
          ref={introRef}
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: 'clamp(16px, 3vh, 26px)',
            maxWidth: 'min(640px, 92vw)',
          }}
        >
          {/* Subtle BudBuddies crest */}
          <img
            src={logoSvgUrl}
            alt="BudBuddies"
            style={{
              height: 'clamp(42px, 7vh, 56px)',
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 6px 18px rgba(0, 0, 0, 0.35))',
            }}
          />

          {/* Festive illustration medallion */}
          <div
            style={{
              width: 'clamp(140px, 26vh, 210px)',
              height: 'clamp(140px, 26vh, 210px)',
              borderRadius: '28px',
              padding: '6px',
              background:
                'linear-gradient(135deg, rgba(255, 203, 7, 0.72), rgba(138, 106, 173, 0.45))',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={illustrationUrl}
              alt="BudBuddies festive illustration"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '22px',
                objectFit: 'cover',
                display: 'block',
                backgroundColor: '#24122D',
              }}
            />
          </div>

          {/* CleverText greeting */}
          <div
            style={{
              minHeight: 'clamp(56px, 9vh, 80px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CleverText
              key={introKey}
              text="BudBuddies wish you a Merry Christmas"
              speed={Math.round(42 / Math.max(0.25, speed))}
              cursor="|"
              active={autoPlay}
              onFinish={handleIntroFinish}
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
                fontSize: 'clamp(22px, 4vw, 38px)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.22,
                color: '#F8ECC3',
                textShadow: '0 2px 18px rgba(0, 0, 0, 0.45)',
              }}
            />
          </div>

          <button
            type="button"
            onClick={transitionToDice}
            style={{
              background: 'rgba(248, 236, 195, 0.1)',
              border: '1px solid rgba(255, 203, 7, 0.35)',
              color: '#F8ECC3',
              borderRadius: '999px',
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              opacity: introTextDone ? 1 : 0.72,
              transition: 'opacity 180ms ease, background 180ms ease',
            }}
          >
            Open Gift
          </button>
        </div>
      )}

      {/* Scene 2: Autoplaying 3D Info Dice */}
      {scene === 'dice' && (
        <div
          ref={diceSceneRef}
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'clamp(8px, 1.8vh, 16px)',
          }}
        >
          {/* Subtle header */}
          <header
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              paddingTop: '4px',
              flexShrink: 0,
            }}
          >
            <img
              src={logoSvgUrl}
              alt="BudBuddies"
              style={{
                height: '30px',
                width: 'auto',
                objectFit: 'contain',
              }}
            />
            <span
              style={{
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                backgroundColor: 'rgba(255, 203, 7, 0.14)',
                border: '1px solid rgba(255, 203, 7, 0.35)',
                color: '#F8ECC3',
              }}
            >
              Merry Christmas
            </span>
          </header>

          {/* 3D Info Dice */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <DieStage
              ref={dieRef}
              mode="dark"
              autoSpin={!isRolling && activeProduct === null}
              isRolling={isRolling}
              speed={speed}
              size="min(340px, 70vw, 52dvh)"
              cards={BUDBUDDIES_PRODUCTS}
              onDieClick={handleOpenFrontProduct}
              onRollComplete={handleRollComplete}
            />
            <p
              style={{
                margin: 0,
                fontSize: '12px',
                color: 'rgba(248, 236, 195, 0.72)',
                letterSpacing: '0.02em',
                textAlign: 'center',
              }}
            >
              Drag to spin · Tap a face for product details · Roll to pick
            </p>
          </div>

          {/* Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              paddingBottom: '4px',
              flexShrink: 0,
            }}
          >
            <AppleButton
              variant="secondary"
              size="md"
              label=""
              ariaLabel="Replay Christmas intro"
              leadingIcon={<ReplayIcon />}
              style={{ paddingLeft: '14px', paddingRight: '14px', gap: 0 }}
              onClick={handleReplayIntro}
            />
            <AppleButton
              variant="primary"
              size="md"
              label={hasRolledOnce ? 'Roll again' : 'Roll'}
              ariaLabel="Roll the BudBuddies 3D die"
              leadingIcon={<DiceIcon />}
              disabled={isRolling}
              onClick={handleTriggerRoll}
            />
          </div>
        </div>
      )}

      {/* Product Detail & Affiliate CTA Modal */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProduct.title}
          onClick={() => setActiveProduct(null)}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 20,
            backgroundColor: 'rgba(13, 5, 18, 0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <article
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: 'min(440px, 100%)',
              backgroundColor: '#FFFDF8',
              color: '#2A1830',
              borderRadius: '24px',
              padding: '24px',
              boxShadow: '0 28px 64px rgba(0, 0, 0, 0.5)',
              border: '1px solid rgba(255, 203, 7, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '14px',
              boxSizing: 'border-box',
            }}
          >
            <button
              type="button"
              aria-label="Close product details"
              onClick={() => setActiveProduct(null)}
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                width: '32px',
                height: '32px',
                borderRadius: '999px',
                border: '1px solid rgba(67, 42, 73, 0.16)',
                backgroundColor: '#F6F1F8',
                color: '#432A49',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>

            <span
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                backgroundColor: '#F3ECF6',
                color: '#432A49',
              }}
            >
              {activeProduct.wLabel} · {activeProduct.product}
            </span>

            {activeProduct.image && (
              <div
                style={{
                  width: '132px',
                  height: '132px',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  border: '1px solid rgba(67, 42, 73, 0.12)',
                  backgroundColor: '#F8F5FA',
                  flexShrink: 0,
                }}
              >
                <img
                  src={activeProduct.image}
                  alt={activeProduct.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </div>
            )}

            <h2
              style={{
                margin: 0,
                fontSize: '19px',
                fontWeight: 800,
                lineHeight: 1.25,
                color: '#2A1830',
              }}
            >
              {activeProduct.title}
            </h2>

            <p
              style={{
                margin: 0,
                fontSize: '13px',
                fontWeight: 600,
                color: '#6E4C7C',
              }}
            >
              {activeProduct.subheader}
            </p>

            <p
              style={{
                margin: 0,
                fontSize: '14px',
                lineHeight: 1.5,
                color: '#47364D',
              }}
            >
              {activeProduct.body}
            </p>

            <div
              style={{
                marginTop: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                width: '100%',
              }}
            >
              <AppleButton
                variant="primary"
                size="md"
                label={activeProduct.ctaLabel}
                ariaLabel={`${activeProduct.ctaLabel}: ${activeProduct.title}`}
                trailingIcon={<ExternalLinkIcon />}
                onClick={() => handleBuyNow(activeProduct.ctaUrl)}
              />
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

export default BudBuddies;
