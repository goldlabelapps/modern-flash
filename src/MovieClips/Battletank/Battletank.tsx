import React from 'react';
import { BattletankGame } from './BattletankGame';
import type { BattletankProps } from './types';

export const Battletank: React.FC<BattletankProps> = ({
  style,
  className,
  onComplete,
  onHomeFocusChange,
}) => {
  return (
    <div
      data-testid="battletank-movie-clip"
      className={`battletank-movie-clip ${className || ''}`}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      <BattletankGame
        onComplete={onComplete}
        onHomeFocusChange={onHomeFocusChange}
      />
    </div>
  );
};

export default Battletank;
