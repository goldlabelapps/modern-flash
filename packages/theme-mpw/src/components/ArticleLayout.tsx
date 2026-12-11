import Link from 'next/link';
import type { ArticleLayoutProps } from '../types';
import { Badge } from './Badge';
import { Breadcrumbs } from './Breadcrumbs';

export function ArticleLayout({
  breadcrumbs,
  badge,
  meta,
  title,
  excerpt,
  featuredImage,
  featuredMedia,
  children,
  fields,
  backLink,
  className,
}: ArticleLayoutProps) {
  return (
    <article className={className}>
      <header className="mpw-article-header">
        <div className="mpw-container--narrow">
          {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}

          {(badge || meta) && (
            <div className="mpw-article-meta-row">
              {badge && <Badge>{badge}</Badge>}
              {meta && <span>{meta}</span>}
            </div>
          )}

          <h1 className="mpw-article-title">{title}</h1>

          {excerpt && <p className="mpw-article-excerpt">{excerpt}</p>}
        </div>
      </header>

      <div className="mpw-article-body">
        <div className="mpw-container--narrow">
          {featuredMedia ? (
            <div className="mpw-article-featured-media">{featuredMedia}</div>
          ) : (
            featuredImage && (
              <div className="mpw-article-featured-media">
                <img
                  src={featuredImage.src}
                  alt={featuredImage.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )
          )}

          {children && <div className="mpw-prose">{children}</div>}

          {fields && fields.length > 0 && (
            <section className="mpw-article-fields">
              <h2 className="mpw-article-fields-title">Fields</h2>
              <dl className="mpw-article-fields-list">
                {fields.map((field) => (
                  <div key={field.label} style={{ display: 'contents' }}>
                    <dt>{field.label}</dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {backLink && (
            <div style={{ marginTop: '2.5rem' }}>
              <Link href={backLink.href} className="mpw-hero-link">
                ← {backLink.label}
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
