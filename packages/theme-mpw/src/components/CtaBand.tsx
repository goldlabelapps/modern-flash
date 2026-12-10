import Link from 'next/link';
import type { CtaBandProps } from '../types';

export function CtaBand({ title, href, subtitle, className }: CtaBandProps) {
  return (
    <section className={className ? `mpw-cta-band ${className}` : 'mpw-cta-band'}>
      <div className="mpw-container">
        <Link href={href} className="mpw-cta-giant">
          <span>{title}</span>
          <span className="mpw-cta-giant-arrow" aria-hidden="true">
            →
          </span>
        </Link>
        {subtitle && <p className="mpw-cta-sub">{subtitle}</p>}
      </div>
    </section>
  );
}
