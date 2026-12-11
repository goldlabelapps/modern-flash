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
import AppleButton from '../../themes/apple/Button';
import { prefersReducedMotion } from '../../themes/apple/sproing';
import logoSvgUrl from './assets/logo-footer-optimised.svg';
import { BUDBUDDIES_PRODUCTS, type BudBuddiesProductCard } from './products';
import type { BudBuddiesProps } from './types';

interface SnowFlake {
  id: number;
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  duration: number;
  delay: number;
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

export const BudBuddies: FC<BudBuddiesProps> = ({
  width = '100%',
  height = '100%',
  autoPlay = true,
  speed = 1,
  onComplete,
  className = '',
  style,
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [hasRolled, setHasRolled] = useState(false);
  const [activeProduct, setActiveProduct] = useState<BudBuddiesProductCard | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const diceSceneRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const dieRef = useRef<DieStageHandle | null>(null);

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

  // Animate stage entrance
  useEffect(() => {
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
  }, [speed]);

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

  const handleDieClick = useCallback(() => {
    if (isRolling) return;
    setActiveProduct(null);
    setHasRolled(true);
    setIsRolling(true);
    dieRef.current?.roll();
  }, [isRolling]);

  const handleRollComplete = useCallback(() => {
    setIsRolling(false);
  }, []);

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

      {/* Autoplaying 3D Info Dice + CleverText */}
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
          gap: 'clamp(8px, 1.5vh, 14px)',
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
              height: '90px',
              width: 'auto',
              objectFit: 'contain',
            }}
          />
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
            autoSpin={!isRolling && !hasRolled && activeProduct === null}
            isRolling={isRolling}
            speed={speed}
            size="min(320px, 66vw, 48dvh)"
            cards={BUDBUDDIES_PRODUCTS}
            onDieClick={handleDieClick}
            onRollComplete={handleRollComplete}
          />
        </div>

        {/* CleverText greeting underneath the die */}
        <div
          style={{
            flexShrink: 0,
            minHeight: 'clamp(48px, 8vh, 72px)',
            paddingBottom: 'clamp(10px, 2.5vh, 22px)',
            maxWidth: 'min(640px, 92vw)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <CleverText
            text="BudBuddies wish you a Merry Christmas"
            speed={Math.round(42 / Math.max(0.25, speed))}
            cursor="|"
            active={autoPlay}
            onFinish={onComplete}
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
              fontSize: 'clamp(20px, 3.6vw, 34px)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              lineHeight: 1.22,
              color: '#F8ECC3',
              textShadow: '0 2px 18px rgba(0, 0, 0, 0.45)',
            }}
          />
        </div>
      </div>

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
