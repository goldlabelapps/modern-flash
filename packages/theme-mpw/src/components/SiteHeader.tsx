'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ThemeSiteConfig } from '../types';
import { BrandMark } from './BrandMark';

export function SiteHeader({ config }: { config: ThemeSiteConfig }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const homeHref = config.homeHref ?? '/';
  const brandLogo = config.brandLogo ?? <BrandMark size={30} />;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 860) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const isCurrent = (href: string, explicit?: boolean) => {
    if (explicit !== undefined) return explicit;
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="mpw-site-header" role="banner">
      <div className="mpw-header-inner">
        <div className="mpw-header-left">
          <div className="mpw-brand-wrap">
            <Link className="mpw-brand-link" href={homeHref}>
              {brandLogo}
              <span>{config.siteName}</span>
            </Link>
          </div>

          <nav className="mpw-primary-nav" aria-label="Primary Navigation">
            <ul className="mpw-nav-list">
              {config.navItems.map((item) => {
                const active = isCurrent(item.href, item.current);
                return (
                  <li key={item.href}>
                    <Link
                      className="mpw-nav-link"
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="mpw-header-right">
          {config.searchHref && (
            <Link className="mpw-nav-search" href={config.searchHref} aria-label="Search">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </Link>
          )}

          {config.cta && (
            <Link className="mpw-nav-cta" href={config.cta.href}>
              {config.cta.label}
            </Link>
          )}

          <button
            type="button"
            className="mpw-mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mpw-mobile-nav-drawer"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <nav
        id="mpw-mobile-nav-drawer"
        className="mpw-mobile-nav-drawer"
        aria-label="Mobile Navigation"
        hidden={!menuOpen}
      >
        <ul className="mpw-mobile-nav-list">
          {config.navItems.map((item) => {
            const active = isCurrent(item.href, item.current);
            return (
              <li key={item.href}>
                <Link
                  className="mpw-mobile-nav-link"
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          {config.cta && (
            <li className="mpw-mobile-nav-cta-item">
              <Link className="mpw-mobile-nav-cta" href={config.cta.href}>
                {config.cta.label}
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
