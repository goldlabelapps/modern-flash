import type { ReactNode } from 'react';

export interface NavItem {
  label: string;
  href: string;
  current?: boolean;
}

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

export interface ThemeSiteConfig {
  siteName: string;
  homeHref?: string;
  brandLogo?: ReactNode;
  navItems: NavItem[];
  cta?: {
    label: string;
    href: string;
  };
  searchHref?: string;
  footerColumns: FooterColumn[];
  footerTagline?: string;
  conformanceHref?: string;
  conformanceLabel?: ReactNode;
}

export interface ThemeShellProps {
  config: ThemeSiteConfig;
  children: ReactNode;
  className?: string;
}

export interface ButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'outline-dark' | 'outline-light' | 'ghost';
  className?: string;
  ariaLabel?: string;
}

export interface BadgeProps {
  children: ReactNode;
  href?: string;
  variant?: 'default' | 'emerald' | 'neutral';
  className?: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export interface HeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  primaryAction?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  showcase?: ReactNode;
  className?: string;
}

export interface SectionBandProps {
  variant?: 'white' | 'light' | 'dark' | 'slate';
  narrow?: boolean;
  eyebrow?: string;
  title?: string;
  lead?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}

export interface FeaturePillar {
  title: string;
  description: string;
}

export interface FeaturePillarsProps {
  pillars: FeaturePillar[];
  className?: string;
}

export interface CardProps {
  title: string;
  href: string;
  excerpt?: string;
  badge?: string;
  meta?: string;
  imageSrc?: string;
  imageAlt?: string;
  footerLabel?: string;
  className?: string;
}

export interface CardGridProps {
  columns?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}

export interface CtaBandProps {
  title: string;
  href: string;
  subtitle?: string;
  className?: string;
}

export interface ArticleField {
  label: string;
  value: string;
}

export interface ArticleLayoutProps {
  breadcrumbs?: BreadcrumbItem[];
  badge?: string;
  meta?: string;
  title: string;
  excerpt?: string;
  featuredImage?: {
    src: string;
    alt: string;
  };
  featuredMedia?: ReactNode;
  children?: ReactNode;
  fields?: ArticleField[];
  backLink?: { label: string; href: string };
  className?: string;
}
