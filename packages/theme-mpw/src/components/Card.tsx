import Link from 'next/link';
import type { CardGridProps, CardProps } from '../types';
import { Badge } from './Badge';

export function CardGrid({ columns = 3, children, className }: CardGridProps) {
  const gridClass = [`mpw-grid-${columns}`, className].filter(Boolean).join(' ');
  return <div className={gridClass}>{children}</div>;
}

export function Card({
  title,
  href,
  excerpt,
  badge,
  meta,
  imageSrc,
  imageAlt,
  footerLabel = 'Read',
  className,
}: CardProps) {
  return (
    <article className={className ? `mpw-card ${className}` : 'mpw-card'}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        {imageSrc && (
          <Link href={href} className="mpw-card-media" aria-hidden="true" tabIndex={-1}>
            <img
              src={imageSrc}
              alt={imageAlt ?? title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </Link>
        )}

        {(badge || meta) && (
          <div className="mpw-card-meta">
            {badge && <Badge>{badge}</Badge>}
            {meta && <span>{meta}</span>}
          </div>
        )}

        <h3 className="mpw-card-title">
          <Link href={href}>{title}</Link>
        </h3>

        {excerpt && <p className="mpw-card-excerpt">{excerpt}</p>}
      </div>

      <div className="mpw-card-footer">
        <span>{footerLabel}</span>
        <Link href={href} className="mpw-card-arrow" aria-label={`Open ${title}`}>
          →
        </Link>
      </div>
    </article>
  );
}
