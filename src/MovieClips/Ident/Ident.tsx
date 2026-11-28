import { LightningBolt } from '../LightningBolt';
import type { IdentProps } from './types';

/**
 * Modern Flash Ident MovieClip.
 *
 * Minimal brand ident displaying the finished lockup:
 * the Modern Flash lightning bolt and the "Modern Flash" wordmark.
 */
export function Ident({
  width = '100%',
  height = '100%',
  headline = 'Modern Flash',
  className,
  style,
}: IdentProps) {
  return (
    <section
      aria-label="Modern Flash Ident"
      data-movieclip="ident"
      className={`flash-ident ${className ?? ''}`.trim()}
      style={{
        position: 'relative',
        width,
        height,
        minHeight: '220px',
        containerType: 'size',
        overflow: 'hidden',
        backgroundColor: '#000000',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 6cqmin, 56px)',
        boxSizing: 'border-box',
        userSelect: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 'clamp(14px, 4.5cqh, 36px)',
        }}
      >
        <LightningBolt
          color="#FCFF20"
          frontColor="#FFFFFF"
          backColor="#1E293B"
          strokeColor="#000000"
          aria-hidden="true"
          style={{
            display: 'block',
            height: 'clamp(88px, 38cqh, 240px)',
            width: 'auto',
          }}
        />

        <h1
          style={{
            margin: 0,
            fontSize: 'clamp(26px, 10cqh, 76px)',
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
            whiteSpace: 'nowrap',
          }}
        >
          {headline}
        </h1>
      </div>
    </section>
  );
}

export default Ident;
