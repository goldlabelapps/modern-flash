import Link from 'next/link';
import type { BadgeProps } from '../types';

export function Badge({ children, href, variant = 'default', className }: BadgeProps) {
  const variantClass = variant === 'default' ? '' : `mpw-badge--${variant}`;
  const classes = ['mpw-badge', variantClass, className].filter(Boolean).join(' ');

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return <span className={classes}>{children}</span>;
}
