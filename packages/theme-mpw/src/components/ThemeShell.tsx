import type { ThemeShellProps } from '../types';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

export function ThemeShell({ config, children, className }: ThemeShellProps) {
  return (
    <div className={className ? `mpw-shell ${className}` : 'mpw-shell'}>
      <a className="mpw-skip-link" href="#main-content">
        Skip to main content
      </a>
      <SiteHeader config={config} />
      <main id="main-content" className="mpw-main">
        {children}
      </main>
      <SiteFooter config={config} />
    </div>
  );
}
