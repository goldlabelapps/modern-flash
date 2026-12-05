import type { FC } from 'react';
import { VintageButton } from '../../themes';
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
        width: '100%',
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
            <VintageButton
              key={womble}
              variant={isSelected ? 'primary' : 'secondary'}
              size="sm"
              selected={isSelected}
              label={womble}
              onClick={() => onWombleChange(isSelected ? '' : womble)}
            />
          );
        })}
      </div>

      <VintageButton
        variant="secondary"
        size="sm"
        disabled={!hasFilters}
        label="Clear"
        onClick={onClear}
      />

      <span
        style={{
          fontFamily: 'Georgia, "Times New Roman", Times, serif',
          fontSize: 13,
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
