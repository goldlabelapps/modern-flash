import type { FC } from 'react';
import type { WomblatorMode } from './types';

export interface ClipFinderProps {
  wombles: string[];
  selectedWomble: string;
  matchCount: number;
  mode?: WomblatorMode;
  onWombleChange: (womble: string) => void;
  onClear: () => void;
}

/**
 * Compact Womble filter bar for discovering clips in 'notplaying' mode.
 */
export const ClipFinder: FC<ClipFinderProps> = ({
  wombles,
  selectedWomble,
  matchCount,
  mode = 'light',
  onWombleChange,
  onClear,
}) => {
  const isDark = mode === 'dark';
  const surface = isDark ? '#0f172a' : '#ffffff';
  const border = isDark ? '#334155' : '#2A2A2A';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#475569';
  const hasFilters = Boolean(selectedWomble);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        width: 'min(800px, 92vw)',
      }}
    >
      <div
        role="group"
        aria-label="Filter by Womble"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          width: '100%',
        }}
      >
        {wombles.map((womble) => {
          const isSelected = selectedWomble === womble;
          return (
            <button
              key={womble}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onWombleChange(isSelected ? '' : womble)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 9999,
                border: `2px solid ${isSelected ? '#15868F' : border}`,
                background: isSelected ? '#15868F' : surface,
                color: isSelected ? '#ffffff' : text,
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {womble}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!hasFilters}
        onClick={onClear}
        style={{
          minHeight: 44,
          padding: '0 14px',
          borderRadius: 10,
          border: `2px solid ${border}`,
          background: surface,
          color: text,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: 13,
          fontWeight: 700,
          cursor: hasFilters ? 'pointer' : 'not-allowed',
          opacity: hasFilters ? 1 : 0.45,
        }}
      >
        Clear
      </button>

      <span
        style={{
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: 12,
          fontWeight: 600,
          color: muted,
        }}
      >
        {matchCount} {matchCount === 1 ? 'clip' : 'clips'}
      </span>
    </div>
  );
};

export default ClipFinder;
