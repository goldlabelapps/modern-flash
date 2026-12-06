import React, { useEffect, useState, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import {
  BlueskyIcon,
  BlueskyShareButton,
  FacebookIcon,
  FacebookShareButton,
  GabIcon,
  GabShareButton,
  HatenaIcon,
  HatenaShareButton,
  InstapaperIcon,
  InstapaperShareButton,
  LineIcon,
  LineShareButton,
  LinkedinIcon,
  LinkedinShareButton,
  LivejournalIcon,
  LivejournalShareButton,
  MailruIcon,
  MailruShareButton,
  OKIcon,
  OKShareButton,
  PinterestIcon,
  PinterestShareButton,
  PocketIcon,
  PocketShareButton,
  RedditIcon,
  RedditShareButton,
  TelegramIcon,
  TelegramShareButton,
  ThreadsIcon,
  ThreadsShareButton,
  TumblrIcon,
  TumblrShareButton,
  TwitterShareButton,
  ViberIcon,
  ViberShareButton,
  VKIcon,
  VKShareButton,
  WeiboIcon,
  WeiboShareButton,
  WhatsappIcon,
  WhatsappShareButton,
  WorkplaceIcon,
  WorkplaceShareButton,
  XIcon,
} from 'react-share';

export interface ShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  url?: string;
  title?: string;
  description?: string;
  image?: string;
}

const DEFAULT_TITLE = 'Modern Flash';
const DEFAULT_DESCRIPTION =
  'Interactive vector graphics, physics, and retro audio built with Modern Flash.';
const DEFAULT_IMAGE = '/modern-flash-og.png';
const FALLBACK_SITE_URL = 'https://modern-flash.pro';

const emptySubscribe = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
};

const getUrlSnapshot = () =>
  typeof window !== 'undefined' ? window.location.href : FALLBACK_SITE_URL;

const getUrlServerSnapshot = () => FALLBACK_SITE_URL;

interface SocialNetworkConfig {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Button: React.ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Icon: React.ComponentType<any>;
  getProps: (
    url: string,
    title: string,
    desc: string,
    image: string,
  ) => Record<string, unknown>;
}

const SOCIAL_NETWORKS: SocialNetworkConfig[] = [
  {
    name: 'WhatsApp',
    Button: WhatsappShareButton,
    Icon: WhatsappIcon,
    getProps: (url, title) => ({ url, title, separator: ' - ' }),
  },
  {
    name: 'Facebook',
    Button: FacebookShareButton,
    Icon: FacebookIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Twitter',
    Button: TwitterShareButton,
    Icon: XIcon,
    getProps: (url, title, desc) => ({ url, title: `${title} - ${desc}` }),
  },
  {
    name: 'LinkedIn',
    Button: LinkedinShareButton,
    Icon: LinkedinIcon,
    getProps: (url, title, desc) => ({ url, title, summary: desc }),
  },
  {
    name: 'Reddit',
    Button: RedditShareButton,
    Icon: RedditIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Telegram',
    Button: TelegramShareButton,
    Icon: TelegramIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Bluesky',
    Button: BlueskyShareButton,
    Icon: BlueskyIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Threads',
    Button: ThreadsShareButton,
    Icon: ThreadsIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Pinterest',
    Button: PinterestShareButton,
    Icon: PinterestIcon,
    getProps: (url, title, _desc, image) => ({ url, media: image, description: title }),
  },
  {
    name: 'Pocket',
    Button: PocketShareButton,
    Icon: PocketIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Tumblr',
    Button: TumblrShareButton,
    Icon: TumblrIcon,
    getProps: (url, title, desc) => ({ url, title, caption: desc }),
  },
  {
    name: 'Line',
    Button: LineShareButton,
    Icon: LineIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Viber',
    Button: ViberShareButton,
    Icon: ViberIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'VK',
    Button: VKShareButton,
    Icon: VKIcon,
    getProps: (url, title, desc, image) => ({ url, title, description: desc, image }),
  },
  {
    name: 'Weibo',
    Button: WeiboShareButton,
    Icon: WeiboIcon,
    getProps: (url, title, _desc, image) => ({ url, title, image }),
  },
  {
    name: 'Workplace',
    Button: WorkplaceShareButton,
    Icon: WorkplaceIcon,
    getProps: (url, title) => ({ url, quote: title }),
  },
  {
    name: 'Hatena',
    Button: HatenaShareButton,
    Icon: HatenaIcon,
    getProps: (url, title) => ({ url, title }),
  },
  {
    name: 'Instapaper',
    Button: InstapaperShareButton,
    Icon: InstapaperIcon,
    getProps: (url, title, desc) => ({ url, title, description: desc }),
  },
  {
    name: 'LiveJournal',
    Button: LivejournalShareButton,
    Icon: LivejournalIcon,
    getProps: (url, title, desc) => ({ url, title, description: desc }),
  },
  {
    name: 'Mail.ru',
    Button: MailruShareButton,
    Icon: MailruIcon,
    getProps: (url, title, desc, image) => ({ url, title, description: desc, imageUrl: image }),
  },
  {
    name: 'OK',
    Button: OKShareButton,
    Icon: OKIcon,
    getProps: (url, title, desc, image) => ({ url, title, description: desc, image }),
  },
  {
    name: 'Gab',
    Button: GabShareButton,
    Icon: GabIcon,
    getProps: (url, title) => ({ url, title }),
  },
];

const PRIMARY_NETWORKS = SOCIAL_NETWORKS.slice(0, 4);
const EXTENDED_NETWORKS = SOCIAL_NETWORKS.slice(4);

function resolveAbsoluteUrl(pathOrUrl: string, currentUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  try {
    const base = new URL(currentUrl);
    return new URL(pathOrUrl, base.origin).toString();
  } catch {
    return pathOrUrl;
  }
}

function copyTextToClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      resolve();
    } catch (err) {
      reject(err);
    }
  });
}

export function ShareDialog({
  isOpen,
  onClose,
  url,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const [showMoreNetworks, setShowMoreNetworks] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const browserUrl = useSyncExternalStore(emptySubscribe, getUrlSnapshot, getUrlServerSnapshot);

  const currentUrl = url || browserUrl || FALLBACK_SITE_URL;
  const domOgImage =
    typeof document !== 'undefined'
      ? document.querySelector('meta[property="og:image"]')?.getAttribute('content') || undefined
      : undefined;
  const resolvedImage = image || domOgImage || DEFAULT_IMAGE;
  const absoluteImage = resolveAbsoluteUrl(resolvedImage, currentUrl);

  const hostname = (() => {
    try {
      return new URL(currentUrl).hostname.replace(/^www\./, '');
    } catch {
      return 'modern-flash.pro';
    }
  })();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const handleCopy = async () => {
    try {
      await copyTextToClipboard(currentUrl);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const renderNetworkButton = ({ name, Button, Icon, getProps }: SocialNetworkConfig) => {
    const buttonProps = getProps(currentUrl, title, description, absoluteImage);
    return (
      <Button
        key={name}
        {...buttonProps}
        className="pd-share-network-btn"
        onClick={() => onClose()}
      >
        <div
          title={`Share to ${name}`}
          aria-label={`Share to ${name}`}
          className="pd-share-network-row"
        >
          <Icon size={20} round style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '13px', fontWeight: 700 }}>{name}</span>
        </div>
      </Button>
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share options"
      className="pd-share-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <style>{`
        .pd-share-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(2, 6, 23, 0.78);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .pd-share-panel {
          width: 100%;
          max-width: 720px;
          max-height: min(88dvh, 720px);
          background: #0f172a;
          color: #f8fafc;
          border: 1px solid rgba(148, 163, 184, 0.25);
          border-radius: 20px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .pd-share-body {
          padding: 20px;
          overflow-y: auto;
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        @media (min-width: 680px) {
          .pd-share-body {
            grid-template-columns: 1fr 1fr;
            gap: 24px;
            align-items: start;
          }
          .pd-share-col-right {
            padding-left: 20px;
            border-left: 1px solid rgba(148, 163, 184, 0.2);
          }
        }
        .pd-share-close-btn {
          min-width: 44px;
          min-height: 44px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.25);
          background: rgba(30, 41, 59, 0.9);
          color: #e2e8f0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .pd-share-close-btn:hover {
          background: rgba(51, 65, 85, 0.95);
          color: #ffffff;
        }
        .pd-share-close-btn:focus-visible,
        .pd-share-copy-btn:focus-visible,
        .pd-share-more-btn:focus-visible,
        .pd-share-network-btn:focus-visible {
          outline: 2px solid #17A1AC;
          outline-offset: 2px;
        }
        .pd-share-copy-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          min-height: 44px;
          padding: 8px 10px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(30, 41, 59, 0.65);
          color: inherit;
          text-align: left;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .pd-share-copy-btn:hover {
          background: rgba(30, 41, 59, 0.95);
          border-color: rgba(23, 161, 172, 0.55);
        }
        .pd-share-network-btn {
          display: flex !important;
          width: 100% !important;
          padding: 0 !important;
          border: none !important;
          background: transparent !important;
          border-radius: 12px;
        }
        .pd-share-network-row {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 12px;
          width: 100%;
          min-height: 44px;
          padding: 8px 14px;
          border-radius: 12px;
          background: rgba(30, 41, 59, 0.72);
          border: 1px solid rgba(148, 163, 184, 0.2);
          color: #f8fafc;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .pd-share-network-row:hover {
          background: rgba(51, 65, 85, 0.88);
          border-color: rgba(23, 161, 172, 0.5);
        }
        .pd-share-more-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          min-height: 44px;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(30, 41, 59, 0.9);
          color: #cbd5e1;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .pd-share-more-btn:hover {
          background: rgba(51, 65, 85, 0.95);
          color: #ffffff;
        }
      `}</style>

      <div className="pd-share-panel">
        {/* Header */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
            background: 'rgba(15, 23, 42, 0.95)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </div>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
              Share
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="pd-share-close-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        {/* Body */}
        <div className="pd-share-body">
          {/* Column 1: OG Card Preview & Copy Link */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
            <figure
              style={{
                margin: 0,
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                background: 'rgba(2, 6, 23, 0.65)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '1.91 / 1',
                  overflow: 'hidden',
                  background: '#064e3b',
                }}
              >
                <img
                  src={resolvedImage}
                  alt={title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '3px 8px',
                    borderRadius: '999px',
                    background: 'rgba(2, 6, 23, 0.78)',
                    color: '#ffffff',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>Preview</span>
                </div>
              </div>
              <figcaption
                style={{
                  padding: '12px 14px',
                  borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                  background: 'rgba(15, 23, 42, 0.9)',
                }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: '#94a3b8',
                    display: 'block',
                  }}
                >
                  {hostname}
                </span>
                <p style={{ margin: '3px 0 0', fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                  {title}
                </p>
                {description && (
                  <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#cbd5e1', lineHeight: 1.4 }}>
                    {description}
                  </p>
                )}
              </figcaption>
            </figure>

            <button
              type="button"
              onClick={handleCopy}
              className="pd-share-copy-btn"
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  background: copied ? '#15868F' : 'rgba(15, 23, 42, 0.85)',
                  color: '#ffffff',
                }}
              >
                {copied ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                    {copied ? 'Link Copied!' : 'Copy Link'}
                  </span>
                  {copied && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        color: '#5eead4',
                        background: 'rgba(21, 134, 143, 0.25)',
                        padding: '2px 6px',
                        borderRadius: '6px',
                        border: '1px solid rgba(21, 134, 143, 0.45)',
                      }}
                    >
                      Copied
                    </span>
                  )}
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    color: '#94a3b8',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginTop: '2px',
                  }}
                >
                  {currentUrl}
                </span>
              </div>
            </button>
          </div>

          {/* Column 2: Social Share Buttons */}
          <div className="pd-share-col-right" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {PRIMARY_NETWORKS.map(renderNetworkButton)}

            <button
              type="button"
              onClick={() => setShowMoreNetworks((prev) => !prev)}
              aria-expanded={showMoreNetworks}
              className="pd-share-more-btn"
            >
              <span>{showMoreNetworks ? 'Fewer platforms' : 'More platforms'}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{
                  transform: showMoreNetworks ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {showMoreNetworks && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {EXTENDED_NETWORKS.map(renderNetworkButton)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
