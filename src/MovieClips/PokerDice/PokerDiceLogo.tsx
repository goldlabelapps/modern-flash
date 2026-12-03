import { useId, useRef, type CSSProperties } from 'react';
import { PokerDice, type PokerDiceHandle } from './PokerDice';

export interface PokerDiceLogoProps {
  /** Rendered width of the vector logo (CSS length or pixels). */
  width?: number | string;
  /** Rendered height of the vector logo (CSS length or pixels). */
  height?: number | string;
  /** Optional CSS class name for layout or CTA styling. */
  className?: string;
  /** Optional inline styles. */
  style?: CSSProperties;
  /** Accessible label when used as a standalone graphic or CTA. */
  ariaLabel?: string;
  /** Mark true when placed beside an existing heading so screen readers skip duplicate text. */
  decorative?: boolean;
  /** Whether the flanking 3D dice act as individual click-to-roll buttons (default: true). */
  interactiveDice?: boolean;
}

// Broken-apart wide vector letterforms extracted from Arial Black (POKER & DICE)
const POKER_WORDMARK_PATH =
  'M122.59,25.00 L150.32,25.00 Q159.38,25.00 163.90,28.19 Q168.41,31.38 168.41,37.28 Q168.41,43.34 163.49,46.75 Q158.57,50.16 148.48,50.16 L139.35,50.16 L139.35,65.00 L122.59,65.00 L122.59,25.00 Z M139.35,42.05 L143.43,42.05 Q148.26,42.05 150.21,40.81 Q152.16,39.57 152.16,37.63 Q152.16,35.75 150.47,34.44 Q148.78,33.13 144.10,33.13 L139.35,33.13 L139.35,42.05 Z M183.14,45.03 Q183.14,35.23 190.51,29.77 Q197.88,24.32 211.03,24.32 Q224.51,24.32 231.80,29.68 Q239.09,35.04 239.09,44.70 Q239.09,51.71 235.91,56.20 Q232.72,60.69 226.70,63.19 Q220.68,65.68 211.69,65.68 Q202.55,65.68 196.57,63.53 Q190.58,61.37 186.86,56.71 Q183.14,52.04 183.14,45.03 Z M199.83,45.08 Q199.83,51.14 202.87,53.79 Q205.91,56.43 211.14,56.43 Q216.52,56.43 219.46,53.84 Q222.41,51.25 222.41,44.54 Q222.41,38.89 219.33,36.28 Q216.26,33.68 210.99,33.68 Q205.94,33.68 202.89,36.32 Q199.83,38.97 199.83,45.08 Z M256.26,25.00 L272.95,25.00 L272.95,40.12 L290.44,25.00 L312.62,25.00 L292.95,40.09 L313.50,65.00 L292.95,65.00 L281.57,48.55 L272.95,55.23 L272.95,65.00 L256.26,65.00 L256.26,25.00 Z M327.09,25.00 L371.81,25.00 L371.81,33.54 L343.82,33.54 L343.82,39.90 L369.79,39.90 L369.79,48.06 L343.82,48.06 L343.82,55.94 L372.62,55.94 L372.62,65.00 L327.09,65.00 L327.09,25.00 Z M389.93,65.00 L389.93,25.00 L417.74,25.00 Q425.48,25.00 429.57,25.98 Q433.66,26.96 436.16,29.62 Q438.67,32.29 438.67,36.11 Q438.67,39.43 436.75,41.85 Q434.84,44.26 431.48,45.76 Q429.35,46.72 425.63,47.35 Q428.61,48.08 429.97,48.82 Q430.89,49.31 432.64,50.92 Q434.39,52.53 434.98,53.40 L443.05,65.00 L424.19,65.00 L415.28,52.78 Q413.58,50.40 412.26,49.69 Q410.45,48.77 408.17,48.77 L406.69,48.77 L406.69,65.00 L389.93,65.00 Z M406.69,41.21 L413.73,41.21 Q414.87,41.21 418.15,40.66 Q419.81,40.42 420.86,39.41 Q421.91,38.40 421.91,37.09 Q421.91,35.15 420.25,34.11 Q418.59,33.08 414.02,33.08 L406.69,33.08 L406.69,41.21 Z';

const DICE_WORDMARK_PATH =
  'M216.26,72.00 L230.03,72.00 Q234.10,72.00 236.61,72.88 Q239.11,73.77 240.75,75.42 Q242.39,77.08 243.12,79.27 Q243.86,81.46 243.86,83.92 Q243.86,87.77 242.77,89.89 Q241.67,92.01 239.73,93.44 Q237.78,94.87 235.55,95.35 Q232.50,96.00 230.03,96.00 L216.26,96.00 L216.26,72.00 Z M225.53,77.44 L225.53,90.55 L227.80,90.55 Q230.70,90.55 231.93,90.03 Q233.16,89.52 233.85,88.23 Q234.55,86.95 234.55,84.07 Q234.55,80.25 232.99,78.84 Q231.44,77.44 227.84,77.44 L225.53,77.44 Z M256.47,72.00 L265.76,72.00 L265.76,96.00 L256.47,96.00 L256.47,72.00 Z M299.75,86.19 L307.87,88.16 Q307.05,90.89 305.29,92.73 Q303.53,94.56 300.92,95.49 Q298.32,96.43 294.28,96.43 Q289.39,96.43 286.29,95.29 Q283.19,94.15 280.94,91.29 Q278.69,88.42 278.69,83.95 Q278.69,77.99 282.65,74.79 Q286.61,71.59 293.85,71.59 Q299.52,71.59 302.77,73.42 Q306.01,75.26 307.59,79.06 L299.40,80.51 Q298.97,79.42 298.50,78.91 Q297.72,78.06 296.60,77.60 Q295.47,77.14 294.08,77.14 Q290.93,77.14 289.25,79.17 Q287.98,80.68 287.98,83.90 Q287.98,87.90 289.50,89.38 Q291.01,90.86 293.75,90.86 Q296.41,90.86 297.77,89.66 Q299.13,88.47 299.75,86.19 Z M319.72,72.00 L344.56,72.00 L344.56,77.12 L329.01,77.12 L329.01,80.94 L343.44,80.94 L343.44,85.83 L329.01,85.83 L329.01,90.56 L345.01,90.56 L345.01,96.00 L319.72,96.00 L319.72,72.00 Z';

/**
 * Reusable pure-vector Poker Dice casino emblem.
 * Wide iGaming crest with bevelled border and elements breaking out of the frame.
 */
export function PokerDiceLogo({
  width = '100%',
  height = 'auto',
  className,
  style,
  ariaLabel = 'Poker Dice',
  decorative = false,
  interactiveDice = true,
}: PokerDiceLogoProps) {
  const uid = useId().replace(/:/g, '');
  const goldId = `${uid}-gold`;
  const wordGoldId = `${uid}-word-gold`;
  const crimsonId = `${uid}-crimson`;
  const leftDieRef = useRef<PokerDiceHandle | null>(null);
  const rightDieRef = useRef<PokerDiceHandle | null>(null);

  const dieConfigs = [
    {
      key: 'left',
      ref: leftDieRef,
      label: 'Roll left Poker die',
      positionStyle: { left: '0%' } as CSSProperties,
      initialRotation: { rx: -22, ry: 38, rz: -14 },
      autoSpinSpeed: { rx: -30, ry: -46, rz: -18 },
    },
    {
      key: 'right',
      ref: rightDieRef,
      label: 'Roll right Poker die',
      positionStyle: { right: '0%' } as CSSProperties,
      initialRotation: { rx: 22, ry: -38, rz: 14 },
      autoSpinSpeed: { rx: 32, ry: 48, rz: 18 },
    },
  ];

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        width,
        height: height === 'auto' ? undefined : height,
        aspectRatio: '720 / 122',
        overflow: 'visible',
        ...style,
      }}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <svg
        viewBox="0 -10 720 122"
        width="100%"
        height="100%"
        style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }}
        aria-hidden="true"
      >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="30%" stopColor="#F59E0B" />
          <stop offset="60%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>

        <linearGradient id={wordGoldId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        <linearGradient id={crimsonId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
      </defs>

      {/* "POKER" Wordmark centred at x = 360 */}
      <g transform="translate(360, -8) scale(1.18, 1.38) translate(-282.82, -18)">
        <path d={POKER_WORDMARK_PATH} fill="#000000" fillOpacity="0.68" transform="translate(0, 2.5)" />
        <path
          d={POKER_WORDMARK_PATH}
          fill={`url(#${wordGoldId})`}
          fillRule="nonzero"
          stroke="#050811"
          strokeWidth="4.5"
          strokeLinejoin="round"
          paintOrder="stroke fill"
        />
      </g>

      {/* Crimson "DICE" Banner Ribbon centred under POKER at x = 360 */}
      <g transform="translate(0, 4)">
        <rect
          x="254"
          y="67"
          width="212"
          height="40"
          rx="10"
          fill="#000000"
          fillOpacity="0.45"
          transform="translate(0, 2)"
        />
        <rect
          x="254"
          y="66"
          width="212"
          height="40"
          rx="10"
          fill={`url(#${crimsonId})`}
          stroke={`url(#${goldId})`}
          strokeWidth="1.8"
        />
        <g transform="translate(360, 86) scale(1.24, 1.4) translate(-280.64, -84)">
          <path d={DICE_WORDMARK_PATH} fill="#000000" fillOpacity="0.45" transform="translate(0, 1.4)" />
          <path d={DICE_WORDMARK_PATH} fill="#FFFFFF" fillRule="nonzero" />
        </g>
      </g>
      </svg>

      {/* Balanced Left and Right 3D Poker Dice with opposing auto-spin and optional click-to-roll */}
      {dieConfigs.map((die) => {
        const dieWrapperStyle: CSSProperties = {
          position: 'absolute',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '21%',
          aspectRatio: '1 / 1',
          padding: 0,
          margin: 0,
          border: 'none',
          background: 'transparent',
          cursor: interactiveDice ? 'pointer' : 'inherit',
          pointerEvents: interactiveDice ? 'auto' : 'none',
          ...die.positionStyle,
        };

        const dieContent = (
          <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
            <PokerDice
              ref={die.ref}
              width="100%"
              height="100%"
              autoSpin={true}
              autoSpinSpeed={die.autoSpinSpeed}
              interactive={false}
              showControls={false}
              initialRotation={die.initialRotation}
            />
          </div>
        );

        return interactiveDice ? (
          <button
            key={die.key}
            type="button"
            aria-label={die.label}
            onClick={() => die.ref.current?.roll()}
            style={dieWrapperStyle}
          >
            {dieContent}
          </button>
        ) : (
          <div key={die.key} style={dieWrapperStyle} aria-hidden="true">
            {dieContent}
          </div>
        );
      })}
    </div>
  );
}

export default PokerDiceLogo;
