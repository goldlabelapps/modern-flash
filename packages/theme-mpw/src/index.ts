import { mpwTokens } from './tokens';

export { mpwTokens, type MpwTokens } from './tokens';
export type {
  ArticleField,
  ArticleLayoutProps,
  BadgeProps,
  BreadcrumbItem,
  BreadcrumbsProps,
  ButtonProps,
  CardGridProps,
  CardProps,
  CtaBandProps,
  FeaturePillar,
  FeaturePillarsProps,
  FooterColumn,
  FooterLink,
  HeroProps,
  NavItem,
  SectionBandProps,
  ThemeShellProps,
  ThemeSiteConfig,
} from './types';

export { ArticleLayout } from './components/ArticleLayout';
export { Badge } from './components/Badge';
export { BrandMark } from './components/BrandMark';
export { Breadcrumbs } from './components/Breadcrumbs';
export { Button } from './components/Button';
export { Card, CardGrid } from './components/Card';
export { CtaBand } from './components/CtaBand';
export { FeaturePillars } from './components/FeaturePillars';
export { Hero } from './components/Hero';
export { SectionBand } from './components/SectionBand';
export { SiteFooter } from './components/SiteFooter';
export { SiteHeader } from './components/SiteHeader';
export { ThemeShell } from './components/ThemeShell';

export const mpwTheme = {
  id: mpwTokens.id,
  name: mpwTokens.name,
  version: mpwTokens.version,
  tokens: mpwTokens,
} as const;
