import React from 'react';
import {
  BoatIcon,
  CarIcon,
  MotorbikeIcon,
  RoutePinIcon,
  SkierIcon,
  TrainIcon,
  WalkIcon,
} from './RouteIcons';
import type { GpxRouteData, RouteType } from './types';

const ROUTE_TYPE_ICONS: Record<RouteType, React.FC<{ size?: number | string; style?: React.CSSProperties }>> = {
  train: TrainIcon,
  motorbike: MotorbikeIcon,
  walk: WalkIcon,
  car: CarIcon,
  ski: SkierIcon,
  boat: BoatIcon,
  venue: RoutePinIcon,
};

export interface HeaderProps {
  route: GpxRouteData;
  style?: React.CSSProperties;
}

function getOrdinalSuffix(day: number): string {
  const j = day % 10;
  const k = day % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}

export function formatUKDate(dateInput: string | Date | undefined): string | null {
  if (!dateInput) return null;
  const date = new Date(dateInput);
  if (isNaN(date.getTime()) || date.getTime() === 0) return null;

  const day = date.getDate();
  const suffix = getOrdinalSuffix(day);
  const month = date.toLocaleDateString('en-GB', { month: 'short' });
  const year = date.getFullYear();

  return `${day}${suffix} ${month} ${year}`;
}

export function calculateTotalTimeFormatted(points: GpxRouteData['points']): string | null {
  if (!points || points.length < 2) return null;

  const validTimes = points
    .map((p) => (p.time ? new Date(p.time).getTime() : NaN))
    .filter((t) => !isNaN(t));

  if (validTimes.length < 2) return null;

  const startTime = validTimes[0];
  const endTime = validTimes[validTimes.length - 1];
  const diffMs = endTime - startTime;

  if (diffMs <= 0) return null;

  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes} mins`;
  }
  return `${minutes} mins`;
}

export function Header({ route, style }: HeaderProps) {
  const IconComponent = (route.routeType && ROUTE_TYPE_ICONS[route.routeType]) || RoutePinIcon;

  const countryCode = route.countryCode?.toLowerCase();
  const flagUrl =
    route.flag || (countryCode ? `https://gpxroute.pro/svg/flags/${countryCode}.svg` : null);

  const firstPointTime = route.points && route.points.length > 0 ? route.points[0].time : undefined;
  const recordedDateFormatted = formatUKDate(firstPointTime);
  const totalTimeFormatted = calculateTotalTimeFormatted(route.points);

  return (
    <div
      style={{
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        ...style,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '12px',
          padding: '6px 14px',
          borderRadius: '9999px',
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          fontSize: '12px',
          fontWeight: 600,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          boxShadow: '0 8px 20px rgba(16, 185, 129, 0.08)',
          color: '#e2e8f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconComponent size={14} style={{ color: '#34d399', flexShrink: 0 }} />
          {flagUrl && (
            <img
              src={flagUrl}
              alt={countryCode ? `${countryCode.toUpperCase()} flag` : 'Country flag'}
              width={16}
              height={16}
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '9999px',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          )}
        </div>

        {recordedDateFormatted && (
          <span style={{ color: '#e2e8f0' }}>{recordedDateFormatted}</span>
        )}

        {route.distanceKm !== undefined && route.distanceKm > 0 && (
          <span style={{ fontWeight: 600, color: '#34d399' }}>{route.distanceKm} km</span>
        )}

        {totalTimeFormatted && (
          <span style={{ fontWeight: 600, color: '#38bdf8' }}>{totalTimeFormatted}</span>
        )}
      </div>
    </div>
  );
}

export default Header;
