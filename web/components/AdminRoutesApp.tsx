'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useAuth } from '@/components/AuthProvider';
import type { RouteDoc, RouteStatus } from '@/lib/route-types';

type CustomFieldType = 'string' | 'number' | 'boolean' | 'json';

interface CustomFieldRow {
  key: string;
  type: CustomFieldType;
  value: string;
}

function isRenderableImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

function toCustomFieldRows(extraFields: Record<string, unknown>): CustomFieldRow[] {
  return Object.entries(extraFields).map(([key, raw]) => {
    if (typeof raw === 'number') {
      return { key, type: 'number', value: String(raw) };
    }
    if (typeof raw === 'boolean') {
      return { key, type: 'boolean', value: raw ? 'true' : 'false' };
    }
    if (typeof raw === 'string') {
      return { key, type: 'string', value: raw };
    }
    return { key, type: 'json', value: JSON.stringify(raw, null, 2) };
  });
}

function parseCustomFieldRows(rows: CustomFieldRow[]): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const row of rows) {
    const key = row.key.trim();
    if (!key) {
      continue;
    }
    if (row.type === 'number') {
      const parsed = Number(row.value);
      if (Number.isNaN(parsed)) {
        throw new Error(`Custom field "${key}" must be a valid number.`);
      }
      result[key] = parsed;
    } else if (row.type === 'boolean') {
      result[key] = row.value === 'true';
    } else if (row.type === 'json') {
      try {
        result[key] = JSON.parse(row.value || 'null');
      } catch {
        throw new Error(`Custom field "${key}" contains invalid JSON.`);
      }
    } else {
      result[key] = row.value;
    }
  }
  return result;
}

export function AdminRoutesApp() {
  const { user, loading, authError, signInWithGoogle, signOut, fetchWithAuth } = useAuth();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('id');
  const appliedQueryIdRef = useRef<string | null>(null);

  const [routes, setRoutes] = useState<RouteDoc[]>([]);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadSummary, setUploadSummary] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState<RouteStatus>('draft');
  const [order, setOrder] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [featuredImageDark, setFeaturedImageDark] = useState('');
  const [featuredImageAlt, setFeaturedImageAlt] = useState('');
  const [body, setBody] = useState('');
  const [customFields, setCustomFields] = useState<CustomFieldRow[]>([]);

  const resetForm = useCallback(() => {
    setSelectedId(null);
    setTitle('');
    setSlug('');
    setStatus('draft');
    setOrder('');
    setExcerpt('');
    setFeaturedImage('');
    setFeaturedImageDark('');
    setFeaturedImageAlt('');
    setUploadSummary(null);
    setBody('');
    setCustomFields([]);
  }, []);

  const populateForm = useCallback((route: RouteDoc) => {
    setSelectedId(route.id);
    setTitle(route.title);
    setSlug(route.slug);
    setStatus(route.status);
    setOrder(typeof route.order === 'number' ? String(route.order) : '');
    setExcerpt(route.excerpt);
    setFeaturedImage(route.featuredImage);
    setFeaturedImageDark(route.featuredImageDark);
    setFeaturedImageAlt(route.featuredImageAlt);
    setUploadSummary(null);
    setBody(route.body);
    setCustomFields(toCustomFieldRows(route.extraFields));
  }, []);

  const loadRoutes = useCallback(async () => {
    setFetching(true);
    setErrorMessage(null);
    try {
      const res = await fetchWithAuth('/api/admin/routes');
      const data = (await res.json()) as { ok: boolean; routes?: RouteDoc[]; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? 'Failed to load routes');
      }
      setRoutes(data.routes ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load routes');
    } finally {
      setFetching(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    if (user) {
      void loadRoutes();
    } else {
      appliedQueryIdRef.current = null;
      setRoutes([]);
      resetForm();
    }
  }, [user, loadRoutes, resetForm]);

  useEffect(() => {
    if (!requestedId || routes.length === 0) {
      return;
    }
    if (appliedQueryIdRef.current === requestedId) {
      return;
    }
    const target = routes.find((route) => route.id === requestedId);
    if (target) {
      appliedQueryIdRef.current = requestedId;
      populateForm(target);
    }
  }, [requestedId, routes, populateForm]);

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    theme: 'light' | 'dark' = 'light',
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setUploadingImage(true);
    setErrorMessage(null);
    setUploadSummary(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('routeSlug', slug);
      formData.append('alt', featuredImageAlt);
      formData.append('theme', theme);

      const res = await fetchWithAuth('/api/admin/images', {
        method: 'POST',
        body: formData,
      });

      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        image?: {
          id: string;
          variants: {
            main: { url: string; width: number; height: number; size: number };
            thumb: { url: string; width: number; height: number; size: number };
          };
        };
      };

      if (!res.ok || !data.ok || !data.image) {
        throw new Error(data.error ?? 'Failed to upload image');
      }

      const { main, thumb } = data.image.variants;
      if (theme === 'dark') {
        setFeaturedImageDark(main.url);
      } else {
        setFeaturedImage(main.url);
      }
      setUploadSummary(
        `Uploaded ${theme} WebP: main ${main.width}×${main.height} (${Math.round(main.size / 1024)} KB), thumb ${thumb.width}×${thumb.height} (${Math.round(thumb.size / 1024)} KB).`,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const extraFields = parseCustomFieldRows(customFields);
      const trimmedOrder = order.trim();
      let parsedOrder: number | null = null;
      if (trimmedOrder !== '') {
        const numericOrder = Number(trimmedOrder);
        if (!Number.isFinite(numericOrder)) {
          throw new Error('Order must be a valid number.');
        }
        parsedOrder = numericOrder;
      }
      const payload = {
        title,
        slug,
        status,
        order: parsedOrder,
        excerpt,
        featuredImage,
        featuredImageDark,
        featuredImageAlt,
        body,
        extraFields,
      };

      const url = selectedId ? `/api/admin/routes/${encodeURIComponent(selectedId)}` : '/api/admin/routes';
      const method = selectedId ? 'PUT' : 'POST';

      const res = await fetchWithAuth(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; route?: RouteDoc; error?: string };
      if (!res.ok || !data.ok || !data.route) {
        throw new Error(data.error ?? 'Failed to save route');
      }

      await loadRoutes();
      populateForm(data.route);
      setStatusMessage(`Saved "/${data.route.slug}" (${data.route.status}).`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save route');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) {
      return;
    }
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetchWithAuth(`/api/admin/routes/${encodeURIComponent(selectedId)}`, {
        method: 'DELETE',
      });
      const text = await res.text();
      let data: { ok?: boolean; error?: string } = {};
      if (text) {
        try {
          data = JSON.parse(text) as { ok?: boolean; error?: string };
        } catch {
          data = {};
        }
      }
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? `Failed to delete route (HTTP ${res.status})`);
      }

      resetForm();
      await loadRoutes();
      setStatusMessage('Route deleted.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete route');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main style={containerStyle}>
        <p>Checking authentication...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main style={containerStyle}>
        <div style={{ maxWidth: 420, margin: '4rem auto', padding: '1.5rem', border: '1px solid #333', borderRadius: 8 }}>
          <h1 style={{ marginTop: 0, fontSize: '1.25rem' }}>CMS Admin</h1>
          <p style={{ color: '#a3a3a3', fontSize: '0.9rem' }}>
            Google Sign-In only. Access is restricted to authorised administrators.
          </p>
          {authError && (
            <p style={{ color: '#f87171', fontSize: '0.9rem' }} role="alert">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void signInWithGoogle().catch(() => undefined)}
            style={primaryButtonStyle}
          >
            Sign in with Google
          </button>
        </div>
      </main>
    );
  }

  const liveHref = slug.trim() ? `/${slug.trim().replace(/^\/+|\/+$/g, '')}` : '/';

  return (
    <main style={containerStyle}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '1rem',
          marginBottom: '1.5rem',
          borderBottom: '1px solid #262626',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Routes CMS</h1>
          <span style={{ color: '#a3a3a3', fontSize: '0.85rem' }}>Signed in as {user.email}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Link href="/" style={linkButtonStyle}>
            View Site
          </Link>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            style={secondaryButtonStyle}
          >
            + New Route
          </button>
          <button type="button" onClick={() => void signOut()} style={secondaryButtonStyle}>
            Sign out
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) 1fr', gap: '1.5rem', alignItems: 'start' }}>
        <section style={{ border: '1px solid #262626', borderRadius: 8, padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ margin: 0, fontSize: '1rem' }}>Routes ({routes.length})</h2>
            <button type="button" onClick={() => void loadRoutes()} style={smallButtonStyle} disabled={fetching}>
              {fetching ? '...' : 'Refresh'}
            </button>
          </div>
          {routes.length === 0 ? (
            <p style={{ color: '#a3a3a3', fontSize: '0.9rem', margin: 0 }}>No routes yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.5rem' }}>
              {routes.map((route) => {
                const isSelected = route.id === selectedId;
                return (
                  <li key={route.id}>
                    <button
                      type="button"
                      onClick={() => {
                        populateForm(route);
                        setStatusMessage(null);
                        setErrorMessage(null);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.65rem',
                        borderRadius: 6,
                        border: isSelected ? '1px solid #f5f5f5' : '1px solid #262626',
                        background: isSelected ? '#1a1a1a' : '#0f0f0f',
                        color: '#f5f5f5',
                        cursor: 'pointer',
                        display: 'flex',
                        gap: '0.65rem',
                        alignItems: 'center',
                      }}
                    >
                      {isRenderableImageSrc(route.featuredImage) && (
                        <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0, overflow: 'hidden', borderRadius: 4 }}>
                          <Image
                            src={route.featuredImage}
                            alt={route.featuredImageAlt || route.title}
                            fill
                            sizes="40px"
                            style={{ objectFit: 'cover' }}
                          />
                        </div>
                      )}
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {route.title || '(Untitled)'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#a3a3a3' }}>
                          /{route.slug} · {route.status}
                          {typeof route.order === 'number' ? ` · order ${route.order}` : ''}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <form onSubmit={handleSave} style={{ border: '1px solid #262626', borderRadius: 8, padding: '1.25rem', display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>{selectedId ? 'Edit Route' : 'Create Route'}</h2>
            {selectedId && status === 'published' && (
              <Link href={liveHref} style={{ color: '#93c5fd', fontSize: '0.85rem' }}>
                Open {liveHref} ↗
              </Link>
            )}
          </div>

          {errorMessage && (
            <div role="alert" style={{ padding: '0.65rem', background: '#450a0a', border: '1px solid #991b1b', borderRadius: 6, color: '#fecaca', fontSize: '0.9rem' }}>
              {errorMessage}
            </div>
          )}
          {statusMessage && (
            <div style={{ padding: '0.65rem', background: '#052e16', border: '1px solid #166534', borderRadius: 6, color: '#bbf7d0', fontSize: '0.9rem' }}>
              {statusMessage}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 140px 100px', gap: '0.75rem' }}>
            <label style={labelStyle}>
              <span>Title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Hello World"
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              <span>Slug (empty for /)</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="posts/hello-world"
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              <span>Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value === 'published' ? 'published' : 'draft')}
                style={inputStyle}
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
              </select>
            </label>
            <label style={labelStyle}>
              <span>Order</span>
              <input
                type="number"
                step="any"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                placeholder="0"
                style={inputStyle}
              />
            </label>
          </div>

          <label style={labelStyle}>
            <span>Excerpt</span>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short summary..."
              style={inputStyle}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <label style={labelStyle}>
              <span>Featured Image URL (Light / Share Default)</span>
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="https://... or upload below"
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              <span>Featured Image URL (Dark Mode)</span>
              <input
                type="text"
                value={featuredImageDark}
                onChange={(e) => setFeaturedImageDark(e.target.value)}
                placeholder="https://... or upload below"
                style={inputStyle}
              />
            </label>
          </div>

          <label style={labelStyle}>
            <span>Featured Image Alt</span>
            <input
              type="text"
              value={featuredImageAlt}
              onChange={(e) => setFeaturedImageAlt(e.target.value)}
              placeholder="Description of featured image"
              style={inputStyle}
            />
          </label>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <label style={{ ...secondaryButtonStyle, display: 'inline-block', fontSize: '0.85rem' }}>
              {uploadingImage ? 'Optimising & uploading...' : 'Upload Light Featured Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                disabled={uploadingImage}
                onChange={(e) => void handleImageUpload(e, 'light')}
                style={{ display: 'none' }}
              />
            </label>
            <label style={{ ...secondaryButtonStyle, display: 'inline-block', fontSize: '0.85rem' }}>
              {uploadingImage ? 'Optimising & uploading...' : 'Upload Dark Featured Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                disabled={uploadingImage}
                onChange={(e) => void handleImageUpload(e, 'dark')}
                style={{ display: 'none' }}
              />
            </label>
            {uploadSummary && <span style={{ fontSize: '0.8rem', color: '#a3a3a3' }}>{uploadSummary}</span>}
          </div>

          {(isRenderableImageSrc(featuredImage) || isRenderableImageSrc(featuredImageDark)) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
              {isRenderableImageSrc(featuredImage) && (
                <div style={{ position: 'relative', width: '100%', height: 200, borderRadius: 6, overflow: 'hidden', border: '1px solid #d9d9d9', backgroundColor: '#f6f6f6' }}>
                  <Image
                    src={featuredImage}
                    alt={featuredImageAlt || title || 'Light featured image preview'}
                    fill
                    sizes="360px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
              )}
              {isRenderableImageSrc(featuredImageDark) && (
                <div style={{ position: 'relative', width: '100%', height: 200, borderRadius: 6, overflow: 'hidden', border: '1px solid #262626', backgroundColor: '#111318' }}>
                  <Image
                    src={featuredImageDark}
                    alt={featuredImageAlt || title || 'Dark featured image preview'}
                    fill
                    sizes="360px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
              )}
            </div>
          )}

          <label style={labelStyle}>
            <span>Body</span>
            <textarea
              rows={10}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Route content..."
              style={{ ...inputStyle, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.85rem' }}
            />
          </label>

          <fieldset style={{ border: '1px solid #262626', borderRadius: 6, padding: '0.85rem', margin: 0 }}>
            <legend style={{ padding: '0 0.4rem', fontSize: '0.85rem', color: '#a3a3a3' }}>
              Custom Firestore Fields
            </legend>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {customFields.map((row, index) => (
                <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 110px 1.5fr auto', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    aria-label={`Custom field ${index + 1} name`}
                    placeholder="fieldName"
                    value={row.key}
                    onChange={(e) =>
                      setCustomFields((prev) =>
                        prev.map((item, i) => (i === index ? { ...item, key: e.target.value } : item)),
                      )
                    }
                    style={inputStyle}
                  />
                  <select
                    aria-label={`Custom field ${index + 1} type`}
                    value={row.type}
                    onChange={(e) => {
                      const nextType = e.target.value as CustomFieldType;
                      setCustomFields((prev) =>
                        prev.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                type: nextType,
                                value: nextType === 'boolean' && item.value !== 'true' ? 'false' : item.value,
                              }
                            : item,
                        ),
                      );
                    }}
                    style={inputStyle}
                  >
                    <option value="string">string</option>
                    <option value="number">number</option>
                    <option value="boolean">boolean</option>
                    <option value="json">json</option>
                  </select>
                  {row.type === 'boolean' ? (
                    <select
                      aria-label={`Custom field ${index + 1} boolean value`}
                      value={row.value}
                      onChange={(e) =>
                        setCustomFields((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, value: e.target.value } : item)),
                        )
                      }
                      style={inputStyle}
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      aria-label={`Custom field ${index + 1} value`}
                      placeholder={row.type === 'json' ? '{"key":"value"}' : 'value'}
                      value={row.value}
                      onChange={(e) =>
                        setCustomFields((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, value: e.target.value } : item)),
                        )
                      }
                      style={inputStyle}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setCustomFields((prev) => prev.filter((_, i) => i !== index))}
                    style={smallButtonStyle}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div>
                <button
                  type="button"
                  onClick={() => setCustomFields((prev) => [...prev, { key: '', type: 'string', value: '' }])}
                  style={smallButtonStyle}
                >
                  + Add Field
                </button>
              </div>
            </div>
          </fieldset>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <button type="submit" disabled={saving} style={primaryButtonStyle}>
              {saving ? 'Saving...' : selectedId ? 'Update Route' : 'Create Route'}
            </button>
            {selectedId && (
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={saving}
                style={{ ...secondaryButtonStyle, borderColor: '#7f1d1d', color: '#fca5a5' }}
              >
                Delete Route
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

const containerStyle: React.CSSProperties = {
  width: '100vw',
  height: '100dvh',
  overflowY: 'auto',
  boxSizing: 'border-box',
  padding: '1.5rem 2rem',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  background: '#0a0a0a',
  color: '#f5f5f5',
};

const labelStyle: React.CSSProperties = {
  display: 'grid',
  gap: '0.35rem',
  fontSize: '0.85rem',
  color: '#d4d4d4',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '0.5rem 0.65rem',
  borderRadius: 6,
  border: '1px solid #333',
  background: '#141414',
  color: '#f5f5f5',
  fontSize: '0.9rem',
};

const primaryButtonStyle: React.CSSProperties = {
  padding: '0.55rem 1rem',
  borderRadius: 6,
  border: '1px solid #f5f5f5',
  background: '#f5f5f5',
  color: '#0a0a0a',
  fontWeight: 600,
  cursor: 'pointer',
};

const secondaryButtonStyle: React.CSSProperties = {
  padding: '0.5rem 0.85rem',
  borderRadius: 6,
  border: '1px solid #333',
  background: '#141414',
  color: '#f5f5f5',
  cursor: 'pointer',
};

const smallButtonStyle: React.CSSProperties = {
  minWidth: 44,
  minHeight: 44,
  padding: '0.5rem 0.75rem',
  borderRadius: 5,
  border: '1px solid #333',
  background: '#141414',
  color: '#d4d4d4',
  fontSize: '0.85rem',
  cursor: 'pointer',
};

const linkButtonStyle: React.CSSProperties = {
  padding: '0.5rem 0.85rem',
  borderRadius: 6,
  border: '1px solid #333',
  background: '#141414',
  color: '#f5f5f5',
  textDecoration: 'none',
  fontSize: '0.9rem',
};
