import type { FeaturePillarsProps } from '../types';

export function FeaturePillars({ pillars, className }: FeaturePillarsProps) {
  return (
    <div className={className ? `mpw-pillars ${className}` : 'mpw-pillars'}>
      {pillars.map((pillar) => (
        <div key={pillar.title}>
          <h3 className="mpw-pillar-title">{pillar.title}</h3>
          <p className="mpw-pillar-copy">{pillar.description}</p>
        </div>
      ))}
    </div>
  );
}
