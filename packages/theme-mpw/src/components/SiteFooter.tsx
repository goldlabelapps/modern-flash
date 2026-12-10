import Link from 'next/link';
import type { ThemeSiteConfig } from '../types';
import { BrandMark } from './BrandMark';

export function SiteFooter({ config }: { config: ThemeSiteConfig }) {
  const homeHref = config.homeHref ?? '/';
  const brandLogo = config.brandLogo ?? <BrandMark size={30} />;

  return (
    <footer className="mpw-site-footer" role="contentinfo">
      <div className="mpw-container">
        {config.footerColumns.length > 0 && (
          <div className="mpw-footer-grid">
            {config.footerColumns.map((col) => (
              <div key={col.heading}>
                <h2 className="mpw-footer-heading">{col.heading}</h2>
                <ul className="mpw-footer-links">
                  {col.links.map((link) => (
                    <li key={`${col.heading}-${link.href}-${link.label}`}>
                      {link.external ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer">
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href}>{link.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="mpw-footer-bottom">
          <Link className="mpw-brand-link" href={homeHref}>
            {brandLogo}
            <span>{config.siteName}</span>
          </Link>

          {config.footerTagline && (
            <span className="mpw-footer-tagline">{config.footerTagline}</span>
          )}

          {config.conformanceHref && (
            <Link href={config.conformanceHref} style={{ color: 'rgba(255, 255, 255, 0.78)', fontSize: '0.8125rem' }}>
              {config.conformanceLabel ?? 'Government Standard'}
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
