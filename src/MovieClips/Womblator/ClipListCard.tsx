import type { FC } from 'react';
import { VintageButton } from '../../themes';
import type { WomblatorClip, WomblatorMode } from './types';

export interface ClipListCardProps {
  clip: WomblatorClip;
  mode?: WomblatorMode;
  selected?: boolean;
  onSelect: (clip: WomblatorClip) => void;
}

/**
 * Thumbnail-free clickable clip card for the clips list.
 */
export const ClipListCard: FC<ClipListCardProps> = ({
  clip,
  selected = false,
  onSelect,
}) => {
  return (
    <VintageButton
      variant={selected ? 'primary' : 'secondary'}
      size="md"
      selected={selected}
      ariaLabel={`Select ${clip.title}`}
      onClick={() => onSelect(clip)}
      style={{
        width: '100%',
        justifyContent: 'flex-start',
        textAlign: 'left',
        padding: '12px 14px',
      }}
    >
      <span
        style={{
          display: 'block',
          fontSize: 14,
          fontWeight: 700,
          lineHeight: 1.3,
        }}
      >
        {clip.title}
      </span>
    </VintageButton>
  );
};

export default ClipListCard;
