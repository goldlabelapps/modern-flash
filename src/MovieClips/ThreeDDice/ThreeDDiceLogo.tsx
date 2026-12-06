import type { CSSProperties, FC } from 'react';
import { DieStage } from './DieStage';

export interface ThreeDDiceLogoProps {
  width?: number | string;
  height?: number | string;
  decorative?: boolean;
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const ThreeDDiceLogo: FC<ThreeDDiceLogoProps> = ({
  width = '100%',
  height = 'auto',
  decorative = false,
  animated = true,
  className = '',
  style,
}) => {
  return (
    <div
      className={`flash-threed-dice-logo ${className}`.trim()}
      aria-hidden={decorative || undefined}
      style={{
        width,
        height,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        padding: '4px 8px',
        boxSizing: 'border-box',
        pointerEvents: 'none',
        userSelect: 'none',
        ...style,
      }}
    >
      <div
        style={{
          width: '62px',
          height: '62px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DieStage
          mode="dark"
          autoSpin={animated}
          isRolling={false}
          speed={0.85}
          size="68px"
          interactive={false}
          decorative={decorative}
        />
      </div>

      <span
        style={{
          fontSize: 'clamp(1.2rem, 2.8vw, 1.55rem)',
          fontWeight: 900,
          letterSpacing: '0.04em',
          color: '#FFFFFF',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
        }}
      >
        THREE <span style={{ color: '#2DD4BF' }}>DEE</span>
      </span>
    </div>
  );
};

export default ThreeDDiceLogo;
