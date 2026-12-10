# Static Site Generation and On-Demand Revalidation

Modern Flash's Next.js web application (`web/`) resolves a classic web architecture tension: **we want static HTML speed with zero database queries per page view, yet all our route content lives in Cloud Firestore.**

Next.js 15 App Router solves this by combining **Static Site Generation (SSG)** at build time with **On-Demand Revalidation (`revalidatePath`)** when content changes in `/admin`.

---

## 1. The Core Problem: Database Content vs Static Speed

If a web server queries Firestore on every incoming page request:

- Every visitor waits for network round-trips to Firestore, authentication/TLS handshakes, and server-side React rendering.
- Traffic spikes multiply database reads and latency.
- A transient database slowdown slows down every page on the site.

Conversely, pure static site generators (that only build HTML once during CI/CD) require a full site rebuild every time an editor fixes a typo or publishes a new page.

Next.js bridges both worlds: pages are built and cached as static HTML, and only the specific paths that change are regenerated on demand.

---

## 2. How Static Generation Works at Build Time

When `next build` runs in `web/`:

1. **Discovery (`generateStaticParams`)**:
   In [web/app/[...slug]/page.tsx](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/app/%5B...slug%5D/page.tsx), `generateStaticParams()` calls `listRoutes({ status: 'published' })` from [web/lib/routes.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/lib/routes.ts). It queries Firestore's `routes` collection once and returns every published slug (for example, `flash` or `posts/hello-world`).
2. **Pre-rendering**:
   Next.js executes `DynamicRoutePage` and `generateMetadata` for each returned slug, plus `HomePage` in [web/app/page.tsx](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/app/page.tsx), and writes the resulting HTML and React Server Component (RSC) payloads to `.next/server/app/`.
3. **Zero-Database Serving**:
   Once `next start` (or the `output: 'standalone'` server configured in [web/next.config.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/next.config.ts)) is running, incoming requests for `/` or `/flash` are served directly from the cached static output. **Firestore is not queried at all during normal visitor traffic.**

---

## 3. Why Local Docker Refreshes Immediately (`next dev` vs Production)

In local development, [web/Dockerfile](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/Dockerfile) runs `pnpm --filter web dev` (`next dev --port 3830`).

- **`next dev` (Local Docker)**: Next.js intentionally bypasses the static route cache and re-runs Server Components on every request so code and data edits appear immediately on browser refresh.
- **`next build` + `next start` (Production)**: Next.js builds static HTML once and serves the cached output on every request until that path is invalidated.

---

## 4. On-Demand Regeneration Without a Full Rebuild

When an authenticated administrator (`milky.lacks.toes@gmail.com` via Google Sign-In) creates, updates, or deletes a route in `/admin`:

1. The browser calls `POST /api/admin/routes` ([web/app/api/admin/routes/route.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/app/api/admin/routes/route.ts)) or `PUT` / `DELETE` on `/api/admin/routes/[id]` ([web/app/api/admin/routes/[id]/route.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/app/api/admin/routes/%5Bid%5D/route.ts)).
2. The handler verifies the Firebase ID token via `requireAuth()` in [web/lib/auth-server.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/lib/auth-server.ts) and writes the updated document to Firestore.
3. Immediately after the Firestore write succeeds, the handler calls:
   - `revalidatePath('/')` to invalidate the homepage cache.
   - `revalidatePath('/' + route.slug)` (and the previous slug if the route was renamed) to invalidate that specific route's static cache.
4. **What happens next**:
   - **No full rebuild runs.** Unchanged routes remain untouched in cache.
   - On the very next request to `/` or `/<slug>`, Next.js sees the cache entry was invalidated, queries Firestore once to render fresh HTML and RSC data for that single route, and stores the new static output in cache.
   - Every subsequent visitor receives the newly cached static HTML with zero Firestore reads.

### Creating Brand-New Routes After Deployment

Because `dynamicParams` defaults to `true` on `web/app/[...slug]/page.tsx`, routes published *after* `next build` do not require a rebuild either:

1. Creating a published route `/new-page` in `/admin` calls `revalidatePath('/')` and `revalidatePath('/new-page')`.
2. On the first visit to `/new-page`, Next.js renders the page on demand from Firestore, caches it as static HTML, and serves it statically from that point onwards.
3. If a slug does not exist or its `status` is `draft`, `DynamicRoutePage` calls `notFound()`.

---

## 5. Important Operational Rules

1. **Edit via `/admin` to trigger revalidation**:
   If you edit a Firestore document directly in the Firebase Console, Next.js has no way of knowing the data changed, so production will keep serving the cached static HTML until you save the route in `/admin` or run a new build.
2. **Requires a running Next.js server (`output: 'standalone'`)**:
   On-demand revalidation works because production runs a Node.js Next.js server (`output: 'standalone'` in [web/next.config.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/next.config.ts)). Switching to `output: 'export'` (pure static files with no Node server) would disable `revalidatePath()` and require a full rebuild for every content change.
3. **Reserved Firestore Document IDs**:
   Home routes (`slug: ""`) map to document ID `@home` in [web/lib/routes.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/lib/routes.ts). Double-underscore IDs such as `__home__` are reserved by Firestore and rejected at read time.

---

## 6. Optimised Image Pipeline (`sharp` + Firebase Storage + `next/image`)

Static HTML speed is wasted if pages ship multi-megabyte unoptimised images. Uploaded featured images go through a two-stage optimisation pipeline:

1. **Upload-time conversion ([web/lib/images.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/lib/images.ts))**:
   - `POST /api/admin/images` accepts JPEG, PNG, WebP, GIF, or AVIF uploads (up to 20 MB).
   - `sharp` auto-orients EXIF metadata and converts the image into two WebP variants without upscaling:
     - `main.webp`: max `1600x1600` (`quality: 82`) for hero/featured views.
     - `thumb.webp`: max `480x480` (`quality: 78`) for admin lists and index cards.
   - Both files are uploaded to Firebase Storage under `cms-images/<id>/` with immutable `Cache-Control` headers, and their metadata is recorded in Firestore's `images` collection.
2. **Delivery-time optimisation (`next/image`)**:
   - [web/next.config.ts](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/next.config.ts) permits remote HTTPS and `localhost` image sources.
   - [web/components/RouteView.tsx](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/components/RouteView.tsx) and [web/app/page.tsx](file:///Users/milky/My%20Drive/GitHub/modern/modern-flash/web/app/page.tsx) render featured images with `next/image` (`fill`, `sizes`, and `priority`), serving responsive, browser-optimised image sizes automatically.
