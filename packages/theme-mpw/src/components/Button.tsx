import Link from 'next/link';
import type { ButtonProps } from '../types';

export function Button({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  className,
  ariaLabel,
}: ButtonProps) {
  const classes = ['mpw-btn', `mpw-btn--${variant}`, className].filter(Boolean).join(' ');

  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
