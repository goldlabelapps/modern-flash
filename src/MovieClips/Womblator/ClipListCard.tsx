import type { FC } from 'react';
import { VintageButton } from '../../themes';
import { resolveThumbnailUrl } from './ClipCard';
import type { WomblatorClip, WomblatorMode } from './types';

export interface ClipListCardProps {
  clip: WomblatorClip;
  clipNumber?: number;
  mode?: WomblatorMode;
  selected?: boolean;
  onSelect: (clip: WomblatorClip) => void;
}

/**
 * Clickable clip card with thumbnail and numbered title for the clips list.
 */
export const ClipListCard: FC<ClipListCardProps> = ({
  clip,
  clipNumber,
  selected = false,
  onSelect,
}) => {
  const displayTitle =
    clipNumber !== undefined ? `${clipNumber}. ${clip.title}` : clip.title;
  const thumbnailUrl = resolveThumbnailUrl(clip.thumbnail);
  return (
    <VintageButton
      variant={selected ? 'primary' : 'secondary'}
      size="md"
      selected={selected}
      ariaLabel={`Select ${displayTitle}`}
      onClick={() => onSelect(clip)}
      style={{
        width: '100%',
        justifyContent: 'flex-start',
        textAlign: 'left',
        padding: '8px 12px',
        gap: 12,
      }}
    >
      <img
        src={thumbnailUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        style={{
          width: 56,
          height: 42,
          objectFit: 'cover',
          borderRadius: 6,
          border: '1.5px solid #2a1b10',
          flexShrink: 0,
          display: 'block',
        }}
      />
      <span
        style={{
          display: 'block',
          fontSize: 14,
          fontWeight: 700,
          lineHeight: 1.3,
        }}
      >
        {displayTitle}
      </span>
    </VintageButton>
  );
};

export default ClipListCard;
