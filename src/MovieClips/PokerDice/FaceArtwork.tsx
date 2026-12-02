import { Rank, Suit } from '../PlayingCards/graphics';
import type { CardSuit } from '../PlayingCards/types';
import type { CubeFaceId, DiceFaceValue } from './types';

interface FaceArtworkProps {
  faceId: CubeFaceId;
  value: DiceFaceValue;
  lightIntensity: number;
  pipColor?: string;
}

const PIP_LAYOUTS: Record<1 | 2 | 3 | 4 | 5 | 6, ReadonlyArray<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [27, 27],
    [73, 27],
    [50, 50],
    [27, 73],
    [73, 73],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

const CENTRE_LETTER_PATHS: Record<'K' | 'Q' | 'J', string> = {
  // Vector outlines extracted from Georgia Bold, normalised to the 100x100 face coordinate space
  K: 'M77.05,73.00 L58.83,73.00 Q54.72,66.68 51.41,62.43 Q48.10,58.19 42.95,51.77 L41.26,51.77 L41.26,66.22 Q41.26,67.39 41.68,68.20 Q42.11,69.01 43.37,69.56 Q43.95,69.82 45.11,70.08 Q46.26,70.34 47.39,70.47 L47.39,73.00 L22.95,73.00 L22.95,70.47 Q23.82,70.41 25.43,70.28 Q27.03,70.15 27.68,69.89 Q28.85,69.43 29.30,68.62 Q29.76,67.81 29.76,66.58 L29.76,33.97 Q29.76,32.84 29.37,32.06 Q28.98,31.28 27.68,30.66 Q26.68,30.21 25.25,29.92 Q23.82,29.63 22.95,29.53 L22.95,27.00 L48.20,27.00 L48.20,29.53 Q47.20,29.63 45.79,29.80 Q44.38,29.98 43.37,30.31 Q42.11,30.73 41.68,31.64 Q41.26,32.54 41.26,33.65 L41.26,49.14 L42.63,49.14 Q45.15,46.84 48.53,43.60 Q51.90,40.36 53.74,38.28 Q56.34,35.40 57.55,33.71 Q58.77,32.02 58.77,30.79 Q58.77,30.24 57.60,29.95 Q56.43,29.66 54.04,29.53 L54.04,27.00 L74.04,27.00 L74.04,29.53 Q70.41,29.92 67.94,30.84 Q65.48,31.77 63.05,33.94 Q59.58,37.05 57.33,39.33 Q55.07,41.62 51.54,45.19 Q54.65,48.98 59.03,54.47 Q63.40,59.97 67.75,65.19 Q68.85,66.52 70.28,67.73 Q71.70,68.95 73.42,69.69 Q74.23,70.05 75.27,70.24 Q76.31,70.44 77.05,70.47 L77.05,73.00 Z',
  Q: 'M67.52,32.12 Q70.93,35.23 72.92,39.64 Q74.91,44.05 74.91,49.69 Q74.91,57.70 70.91,63.76 Q66.91,69.82 59.58,72.48 Q59.68,76.34 61.91,79.16 Q64.15,81.98 67.20,81.98 Q69.08,81.98 70.49,81.75 Q71.90,81.53 73.03,81.23 L73.03,84.09 Q71.18,84.86 67.55,85.66 Q63.92,86.45 59.94,86.45 Q54.49,86.45 50.97,83.20 Q47.46,79.94 47.03,74.10 Q42.43,73.65 38.48,71.83 Q34.52,70.02 31.51,66.94 Q28.56,63.89 26.82,59.71 Q25.09,55.53 25.09,50.50 Q25.09,44.86 27.02,40.27 Q28.95,35.69 32.32,32.41 Q35.66,29.20 40.24,27.47 Q44.83,25.74 50.02,25.74 Q55.17,25.74 59.69,27.42 Q64.21,29.11 67.52,32.12 Z M59.19,65.03 Q60.65,62.08 61.30,58.35 Q61.95,54.62 61.95,49.92 Q61.95,45.93 61.38,42.16 Q60.81,38.38 59.45,35.43 Q58.06,32.48 55.75,30.70 Q53.45,28.91 50.02,28.91 Q44.15,28.91 41.10,34.47 Q38.05,40.03 38.05,50.18 Q38.05,54.49 38.72,58.32 Q39.38,62.14 40.81,64.99 Q42.27,67.88 44.51,69.48 Q46.74,71.09 50.02,71.09 Q53.23,71.09 55.53,69.47 Q57.83,67.85 59.19,65.03 Z',
  J: 'M68.62,29.53 Q67.33,29.69 66.42,29.85 Q65.51,30.01 64.38,30.31 Q63.05,30.66 62.68,31.57 Q62.30,32.48 62.30,33.65 L62.30,59.00 Q62.30,62.50 60.89,65.41 Q59.48,68.33 57.02,70.31 Q54.52,72.25 51.44,73.24 Q48.36,74.23 44.86,74.23 Q38.80,74.23 35.09,71.31 Q31.38,68.40 31.38,63.31 Q31.38,60.29 33.08,58.32 Q34.78,56.34 37.76,56.34 Q40.58,56.34 42.25,57.99 Q43.92,59.64 43.92,62.08 Q43.92,64.15 42.48,65.92 Q41.04,67.68 39.19,69.17 L39.19,69.60 Q39.48,70.24 40.45,70.70 Q41.43,71.15 42.43,71.15 Q46.32,71.15 48.54,68.36 Q50.76,65.58 50.76,59.94 L50.76,33.97 Q50.76,32.80 50.41,32.02 Q50.05,31.25 48.69,30.66 Q47.71,30.24 46.34,29.95 Q44.96,29.66 44.05,29.53 L44.05,27.00 L68.62,27.00 L68.62,29.53 Z',
};

type PokerRank = 'A' | 'K' | 'Q' | 'J' | '10' | '9';

const POKER_FACE_META: Record<
  PokerRank,
  { accent: string; suit: CardSuit }
> = {
  A: { accent: '#111827', suit: 'S' },
  K: { accent: '#D9252A', suit: 'H' },
  Q: { accent: '#1A2E6C', suit: 'D' },
  J: { accent: '#111827', suit: 'C' },
  '10': { accent: '#111827', suit: 'S' },
  '9': { accent: '#D9252A', suit: 'H' },
};

const CARD_PIP_POSITIONS: Record<
  '9' | '10',
  ReadonlyArray<{ x: number; y: number; invert?: boolean }>
> = {
  '9': [
    { x: 32, y: 17 },
    { x: 56, y: 17 },
    { x: 32, y: 34 },
    { x: 56, y: 34 },
    { x: 44, y: 44 },
    { x: 32, y: 54, invert: true },
    { x: 56, y: 54, invert: true },
    { x: 32, y: 71, invert: true },
    { x: 56, y: 71, invert: true },
  ],
  '10': [
    { x: 31, y: 16 },
    { x: 57, y: 16 },
    { x: 44, y: 25 },
    { x: 31, y: 34 },
    { x: 57, y: 34 },
    { x: 31, y: 54, invert: true },
    { x: 57, y: 54, invert: true },
    { x: 44, y: 63, invert: true },
    { x: 31, y: 72, invert: true },
    { x: 57, y: 72, invert: true },
  ],
};

function SuitGlyph({
  suit,
  color,
  x,
  y,
  size,
  invert = false,
}: {
  suit: CardSuit;
  color: string;
  x: number;
  y: number;
  size: number;
  invert?: boolean;
}) {
  // The Spade path in PlayingCards/graphics/Suit.tsx points downwards; flip it upright.
  const shouldFlip = (suit === 'S') !== invert;
  const cx = x + size / 2;
  const cy = y + size / 2;

  return (
    <g transform={shouldFlip ? `rotate(180 ${cx} ${cy})` : undefined}>
      <Suit
        card={{ rank: 'A', suit, color }}
        x={x}
        y={y}
        width={size}
        height={size}
      />
    </g>
  );
}

/**
 * Renders the vector artwork for a single cube face inside a 100x100 local
 * coordinate system. The 3D engine projects this group onto the cube surface.
 */
export function FaceArtwork({
  faceId,
  value,
  lightIntensity,
  pipColor,
}: FaceArtworkProps) {
  // Custom face configuration object
  if (typeof value === 'object' && value !== null) {
    if (value.render) {
      return <>{value.render({ faceId, lightIntensity, pipColor: value.pipColor ?? pipColor })}</>;
    }

    const ink = value.color ?? pipColor ?? '#0F172A';
    return (
      <g>
        <rect
          x="8"
          y="8"
          width="84"
          height="84"
          rx="10"
          fill="none"
          stroke={ink}
          strokeOpacity="0.18"
          strokeWidth="2"
        />
        {value.label && (
          <text
            x="50"
            y={value.sublabel ? '54' : '61'}
            textAnchor="middle"
            fill={ink}
            fontSize={value.label.length > 3 ? '24' : '38'}
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {value.label}
          </text>
        )}
        {value.sublabel && (
          <text
            x="50"
            y="78"
            textAnchor="middle"
            fill={ink}
            fillOpacity="0.72"
            fontSize="12"
            fontWeight="700"
            letterSpacing="1.2"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {value.sublabel}
          </text>
        )}
      </g>
    );
  }

  // Numeric standard die pips (1 to 6)
  if (typeof value === 'number') {
    const coords = PIP_LAYOUTS[value];
    const isAce = value === 1;
    const fill = pipColor ?? (isAce ? '#DC2626' : '#0F172A');
    const radius = isAce ? 13.5 : 8.5;

    return (
      <g>
        {coords.map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={radius} fill={fill} />
            <circle
              cx={cx - radius * 0.25}
              cy={cy - radius * 0.25}
              r={radius * 0.26}
              fill="#FFFFFF"
              fillOpacity="0.28"
            />
          </g>
        ))}
      </g>
    );
  }

  // Classic Poker Dice ranks (A, K, Q, J, 10, 9) using PlayingCards vector graphics
  const meta = POKER_FACE_META[value];
  const ink = pipColor ?? meta.accent;
  const cardData = { rank: value, suit: meta.suit, color: ink };

  return (
    <g>
      {/* Top-left rank & suit corner index */}
      <Rank card={cardData} x={10.5} y={10.5} width={10.5} height={16.5} />
      <SuitGlyph suit={meta.suit} color={ink} x={10.75} y={28.5} size={10} />

      {/* Bottom-right mirrored rank & suit corner index */}
      <g transform="rotate(180 50 50)">
        <Rank card={cardData} x={10.5} y={10.5} width={10.5} height={16.5} />
        <SuitGlyph suit={meta.suit} color={ink} x={10.75} y={28.5} size={10} />
      </g>

      {/* Centre artwork */}
      {value === 'A' && (
        <SuitGlyph suit={meta.suit} color={ink} x={24} y={24} size={52} />
      )}

      {(value === 'K' || value === 'Q' || value === 'J') && (
        <g transform="translate(50 50) scale(0.78) translate(-50 -50)">
          <path
            d={CENTRE_LETTER_PATHS[value]}
            fill={ink}
            fillRule="nonzero"
          />
        </g>
      )}

      {(value === '9' || value === '10') && (
        <g>
          {CARD_PIP_POSITIONS[value].map((pip, idx) => (
            <SuitGlyph
              key={idx}
              suit={meta.suit}
              color={ink}
              x={pip.x}
              y={pip.y}
              size={12}
              invert={pip.invert}
            />
          ))}
        </g>
      )}
    </g>
  );
}
