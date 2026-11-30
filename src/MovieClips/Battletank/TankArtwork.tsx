import React from 'react';
import type { TankState } from './types';
import { GROUND_Y } from './ProjectilePhysics';

interface TankArtworkProps {
  tank: TankState;
  isActive: boolean;
  isAiming: boolean;
  damageFlash?: boolean;
}

export const TankArtwork: React.FC<TankArtworkProps> = ({
  tank,
  isActive,
  isAiming,
  damageFlash = false,
}) => {
  const isP1 = tank.id === 'p1';
  const facingMultiplier = isP1 ? 1 : -1;

  // Visual palettes
  const primaryColor = isP1 ? '#0284c7' : '#dc2626';
  const secondaryColor = isP1 ? '#38bdf8' : '#f87171';
  const darkPlateColor = isP1 ? '#0c4a6e' : '#7f1d1d';
  const bodyBaseColor = isP1 ? '#075985' : '#991b1b';
  const trackColor = '#1e293b';
  const cogColor = '#475569';

  // Tank dimensions and placement
  const x = tank.x;
  const y = GROUND_Y;
  const isDestroyed = tank.points <= 0;

  // Barrel rotation angle (in degrees)
  // Clamp barrel angle to sensible elevation (e.g. 10 to 80 deg elevation)
  const barrelAngle = tank.barrelAngle;

  return (
    <g
      id={`tank-${tank.id}`}
      transform={`translate(${x}, ${y})`}
      style={{
        transition: 'transform 0.05s ease-out',
        filter: damageFlash
          ? 'drop-shadow(0px 0px 14px #ef4444) brightness(2)'
          : isActive
          ? `drop-shadow(0px 0px 8px ${secondaryColor})`
          : 'none',
      }}
    >
      {/* Active Player Reticle / Turn Indicator Ring */}
      {isActive && !isDestroyed && (
        <g transform="translate(0, -56)">
          <polygon
            points="0,-4 -6,-14 6,-14"
            fill={secondaryColor}
            className="animate-bounce"
          />
          <text
            x="0"
            y="-18"
            textAnchor="middle"
            fill={secondaryColor}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            letterSpacing="0.05em"
          >
            {isAiming ? 'AIM & FIRE' : 'ACTIVE'}
          </text>
        </g>
      )}

      {/* Health Bar / 3 Points Badges */}
      <g transform="translate(-24, -50)">
        {[0, 1, 2].map((idx) => {
          const hasPoint = idx < tank.points;
          return (
            <rect
              key={idx}
              x={idx * 17}
              y="0"
              width="14"
              height="6"
              rx="1.5"
              fill={hasPoint ? secondaryColor : '#334155'}
              stroke="#0f172a"
              strokeWidth="1"
              opacity={hasPoint ? 1 : 0.4}
            />
          );
        })}
      </g>

      {/* Main Tank Geometry (Mirrored for Player 2 via scaleX) */}
      <g transform={`scale(${facingMultiplier}, 1)`}>
        {/* Continuous Caterpillar Treads Background */}
        <rect
          x="-34"
          y="-14"
          width="68"
          height="14"
          rx="6"
          fill={isDestroyed ? '#1c1917' : trackColor}
          stroke="#0f172a"
          strokeWidth="2"
        />

        {/* Tread Cogs / Wheels */}
        {[-24, -8, 8, 24].map((wheelX, i) => (
          <g key={i} transform={`translate(${wheelX}, -7)`}>
            <circle
              r="5"
              fill={isDestroyed ? '#292524' : cogColor}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <circle r="2" fill="#0f172a" />
            {tank.isDriving && (
              <line
                x1="-4"
                y1="0"
                x2="4"
                y2="0"
                stroke="#0f172a"
                strokeWidth="1"
                transform={`rotate(${tank.driveDirection * 45})`}
              />
            )}
          </g>
        ))}

        {/* Tread Tread Spikes / Grips */}
        <path
          d="M -30 -14 L 30 -14 M -30 0 L 30 0"
          stroke="#0f172a"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* Lower Chassis / Mudguard */}
        <polygon
          points="-30,-12 30,-12 24,-20 -24,-20"
          fill={isDestroyed ? '#292524' : darkPlateColor}
          stroke="#0f172a"
          strokeWidth="1.5"
        />

        {/* Main Armoured Hull Body */}
        <polygon
          points="-26,-18 20,-18 16,-30 -22,-30"
          fill={isDestroyed ? '#44403c' : bodyBaseColor}
          stroke="#0f172a"
          strokeWidth="2"
        />

        {/* Sloped Glacis Plate Highlight */}
        <polygon
          points="-20,-20 16,-20 14,-28 -18,-28"
          fill={isDestroyed ? '#292524' : primaryColor}
          opacity="0.85"
        />

        {/* Cannon Assembly (Turret + Elevating Barrel) */}
        {/* Pivot is at turret centre: (-3, -32) */}
        <g transform="translate(-3, -32)">
          {/* Elevating Cannon Barrel */}
          <g
            transform={`rotate(${-barrelAngle})`}
            style={{
              transformOrigin: '0 0',
              transition: isAiming ? 'none' : 'transform 0.15s ease-out',
            }}
          >
            {/* Barrel Tube with Recoil */}
            <rect
              x={-tank.recoil}
              y="-4"
              width="36"
              height="8"
              rx="1.5"
              fill={isDestroyed ? '#292524' : darkPlateColor}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Rifled Muzzle Brake */}
            <rect
              x={32 - tank.recoil}
              y="-6"
              width="7"
              height="12"
              rx="2"
              fill={isDestroyed ? '#1c1917' : secondaryColor}
              stroke="#0f172a"
              strokeWidth="1"
            />
          </g>

          {/* Armoured Turret Dome (placed over barrel pivot) */}
          <ellipse
            cx="0"
            cy="0"
            rx="14"
            ry="9"
            fill={isDestroyed ? '#292524' : primaryColor}
            stroke="#0f172a"
            strokeWidth="2"
          />

          {/* Commander Cupola / Hatch */}
          <ellipse
            cx="-2"
            cy="-5"
            rx="6"
            ry="3.5"
            fill={isDestroyed ? '#1c1917' : secondaryColor}
            stroke="#0f172a"
            strokeWidth="1"
          />

          {/* Tactical Antenna */}
          <line
            x1="-8"
            y1="-2"
            x2="-12"
            y2="-16"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <circle
            cx="-12"
            cy="-17"
            r="2"
            fill={isActive ? '#38bdf8' : '#64748b'}
          />
        </g>

        {/* Exhaust Pipes with Movement Smoke Particle Emitters */}
        <rect
          x="-28"
          y="-25"
          width="5"
          height="7"
          rx="1"
          fill="#334155"
          stroke="#0f172a"
          strokeWidth="1"
        />

        {/* Smoke Plumes when Driving */}
        {tank.isDriving && (
          <g transform="translate(-32, -22)" opacity="0.7">
            <circle cx="-4" cy="-2" r="3" fill="#94a3b8" />
            <circle cx="-10" cy="-6" r="4.5" fill="#cbd5e1" opacity="0.6" />
            <circle cx="-16" cy="-10" r="6" fill="#e2e8f0" opacity="0.3" />
          </g>
        )}

        {/* Destruction Fire / Smoke Plumes */}
        {isDestroyed && (
          <g transform="translate(0, -30)" opacity="0.9">
            <ellipse cx="-4" cy="-8" rx="8" ry="14" fill="#f97316" />
            <ellipse cx="2" cy="-12" rx="7" ry="12" fill="#ef4444" />
            <ellipse cx="-1" cy="-18" rx="5" ry="9" fill="#facc15" />
            <circle cx="-3" cy="-26" r="7" fill="#44403c" opacity="0.6" />
            <circle cx="2" cy="-34" r="9" fill="#292524" opacity="0.4" />
          </g>
        )}
      </g>
    </g>
  );
};
