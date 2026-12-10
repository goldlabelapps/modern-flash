import Link from 'next/link';
import type { HeroProps } from '../types';
import { Button } from './Button';

export function Hero({
  eyebrow,
  title,
  subtitle,
  primaryAction,
  secondaryAction,
  showcase,
  className,
}: HeroProps) {
  const gridClass = showcase ? 'mpw-hero-grid' : 'mpw-hero-grid mpw-hero-grid--single';

  return (
    <section className={className ? `mpw-hero ${className}` : 'mpw-hero'}>
      <div className="mpw-container">
        <div className={gridClass}>
          <div>
            {eyebrow && <span className="mpw-section-eyebrow">{eyebrow}</span>}
            <h1 className="mpw-hero-title">{title}</h1>
            {subtitle && <p className="mpw-hero-subtitle">{subtitle}</p>}
            {(primaryAction || secondaryAction) && (
              <div className="mpw-hero-actions">
                {primaryAction && (
                  <Button href={primaryAction.href} variant="primary">
                    {primaryAction.label}
                  </Button>
                )}
                {secondaryAction && (
                  <Link href={secondaryAction.href} className="mpw-hero-link">
                    {secondaryAction.label}
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {showcase && <div className="mpw-hero-showcase">{showcase}</div>}
        </div>
      </div>
    </section>
  );
}
