import React from 'react';
import {
  STAGE_WIDTH,
  STAGE_HEIGHT,
  GROUND_Y,
  WALL_X,
  WALL_TOP_Y,
  WALL_HALF_WIDTH,
} from './ProjectilePhysics';

interface BattlefieldStageProps {
  craters: Array<{ x: number; y: number; radius: number }>;
}

export const BattlefieldStage: React.FC<BattlefieldStageProps> = ({ craters }) => {
  return (
    <g id="battlefield-stage">
      <defs>
        {/* Sky Background Gradient */}
        <linearGradient id="sky-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#030712" />
          <stop offset="60%" stopColor="#0b172d" />
          <stop offset="100%" stopColor="#111c38" />
        </linearGradient>

        {/* Level Ground Gradient */}
        <linearGradient id="ground-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="15%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        {/* Laser Dividing Beam Glow */}
        <linearGradient id="laser-glow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>

        {/* Barrier Hazard Pattern */}
        <pattern
          id="hazard-stripes"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="16" fill="#facc15" />
          <rect x="8" width="8" height="16" fill="#1e293b" />
        </pattern>
      </defs>

      {/* Sky Canvas */}
      <rect
        x="0"
        y="0"
        width={STAGE_WIDTH}
        height={GROUND_Y}
        fill="url(#sky-gradient)"
      />

      {/* Subtle Tactical Radar Grid in Sky */}
      <g opacity="0.15">
        {[100, 200, 300, 400].map((gridY) => (
          <line
            key={`grid-y-${gridY}`}
            x1="0"
            y1={gridY}
            x2={STAGE_WIDTH}
            y2={gridY}
            stroke="#38bdf8"
            strokeDasharray="4 8"
          />
        ))}
        {[150, 300, 700, 850].map((gridX) => (
          <line
            key={`grid-x-${gridX}`}
            x1={gridX}
            y1="0"
            x2={gridX}
            y2={GROUND_Y}
            stroke="#38bdf8"
            strokeDasharray="4 8"
          />
        ))}
      </g>

      {/* Distant Hills / Ridge Silhouette */}
      <path
        d="M 0 500 L 0 460 Q 150 430 300 460 T 600 450 T 850 435 Q 940 450 1000 460 L 1000 500 Z"
        fill="#091122"
        opacity="0.8"
      />
      <path
        d="M 0 500 L 0 475 Q 180 455 350 475 T 700 468 Q 880 460 1000 475 L 1000 500 Z"
        fill="#0c172e"
        opacity="0.9"
      />

      {/* Level Ground Surface Slab */}
      <rect
        x="0"
        y={GROUND_Y}
        width={STAGE_WIDTH}
        height={STAGE_HEIGHT - GROUND_Y}
        fill="url(#ground-gradient)"
      />

      {/* Level Ground Rim / Top Edge Line */}
      <line
        x1="0"
        y1={GROUND_Y}
        x2={STAGE_WIDTH}
        y2={GROUND_Y}
        stroke="#475569"
        strokeWidth="3"
      />
      <line
        x1="0"
        y1={GROUND_Y + 3}
        x2={STAGE_WIDTH}
        y2={GROUND_Y + 3}
        stroke="#334155"
        strokeWidth="1"
      />

      {/* Ground Grid Markings & Territory Labels */}
      <g opacity="0.4" fontSize="11" fontFamily="monospace" fontWeight="bold">
        {/* Player 1 Sector Label */}
        <text x="240" y={GROUND_Y + 34} fill="#38bdf8" textAnchor="middle">
          ◄ SECTOR ALPHA // PLAYER 1 TERRITORY
        </text>
        {/* Player 2 Sector Label */}
        <text x="760" y={GROUND_Y + 34} fill="#f87171" textAnchor="middle">
          SECTOR BRAVO // PLAYER 2 TERRITORY ►
        </text>
      </g>

      {/* Craters from Explosions */}
      {craters.map((crater, idx) => (
        <ellipse
          key={`crater-${idx}`}
          cx={crater.x}
          cy={GROUND_Y + 2}
          rx={crater.radius}
          ry={crater.radius * 0.35}
          fill="#020617"
          stroke="#334155"
          strokeWidth="1.5"
          opacity="0.85"
        />
      ))}

      {/* ======================================================== */}
      {/* Central Vertical Demarcation Barrier (Divided by two)   */}
      {/* ======================================================== */}
      {/* 1. Base Pillar Foundation */}
      <rect
        x={WALL_X - WALL_HALF_WIDTH - 4}
        y={WALL_TOP_Y}
        width={(WALL_HALF_WIDTH + 4) * 2}
        height={GROUND_Y - WALL_TOP_Y}
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="2"
      />

      {/* Hazard Stripes Section on Wall */}
      <rect
        x={WALL_X - WALL_HALF_WIDTH}
        y={WALL_TOP_Y + 20}
        width={WALL_HALF_WIDTH * 2}
        height={GROUND_Y - WALL_TOP_Y - 20}
        fill="url(#hazard-stripes)"
        stroke="#0f172a"
        strokeWidth="1.5"
      />

      {/* Pylon Top Cap & Laser Projector */}
      <polygon
        points={`${WALL_X - 16},${WALL_TOP_Y + 20} ${WALL_X + 16},${WALL_TOP_Y + 20} ${WALL_X + 10},${WALL_TOP_Y} ${WALL_X - 10},${WALL_TOP_Y}`}
        fill="#334155"
        stroke="#0f172a"
        strokeWidth="1.5"
      />
      <circle
        cx={WALL_X}
        cy={WALL_TOP_Y - 2}
        r="5"
        fill="#38bdf8"
        stroke="#0284c7"
        strokeWidth="1.5"
      />

      {/* Vertical Laser Demarcation Beam extending up into the sky */}
      <rect
        x={WALL_X - 3}
        y="0"
        width="6"
        height={WALL_TOP_Y}
        fill="url(#laser-glow)"
        opacity="0.9"
      />
      <line
        x1={WALL_X}
        y1="0"
        x2={WALL_X}
        y2={WALL_TOP_Y}
        stroke="#e0f2fe"
        strokeWidth="1.5"
        strokeDasharray="6 4"
        opacity="0.75"
      />

      {/* Center Dividing Line Marker Sign */}
      <g transform={`translate(${WALL_X}, ${WALL_TOP_Y - 22})`}>
        <rect
          x="-55"
          y="-14"
          width="110"
          height="18"
          rx="4"
          fill="#0f172a"
          stroke="#38bdf8"
          strokeWidth="1.5"
        />
        <text
          x="0"
          y="-2"
          textAnchor="middle"
          fill="#38bdf8"
          fontSize="8.5"
          fontFamily="monospace"
          fontWeight="bold"
          letterSpacing="0.08em"
        >
          DEMARCATION LINE
        </text>
      </g>
    </g>
  );
};
