import type { SectionBandProps } from '../types';

export function SectionBand({
  variant = 'white',
  narrow = false,
  eyebrow,
  title,
  lead,
  headerAction,
  children,
  className,
  id,
}: SectionBandProps) {
  const variantClass = variant === 'white' ? '' : `mpw-section--${variant}`;
  const sectionClass = ['mpw-section', variantClass, className].filter(Boolean).join(' ');
  const containerClass = narrow ? 'mpw-container--narrow' : 'mpw-container';
  const hasHeader = Boolean(eyebrow || title || lead || headerAction);

  return (
    <section id={id} className={sectionClass}>
      <div className={containerClass}>
        {hasHeader && (
          <div className="mpw-section-header">
            <div>
              {eyebrow && <span className="mpw-section-eyebrow">{eyebrow}</span>}
              {title && <h2 className="mpw-section-title">{title}</h2>}
              {lead && <p className="mpw-section-lead">{lead}</p>}
            </div>
            {headerAction && <div>{headerAction}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
