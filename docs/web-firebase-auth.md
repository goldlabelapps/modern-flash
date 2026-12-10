# Web Firebase Auth Architecture

## Choice: Stateless Bearer ID Tokens

Client-to-API authentication uses `Authorization: Bearer <idToken>` headers rather than HTTP-only session cookies.

### Rationale

1. **Direct alignment with the API boundary**: The client talks exclusively to Next.js Route Handlers (`web/app/api/**`), which forward validated operations to Firebase via `firebase-admin`.
2. **Automatic token refresh**: `AuthProvider` (`web/components/AuthProvider.tsx`) calls `user.getIdToken()`, which the Firebase client SDK refreshes automatically when expired.
3. **Zero session state**: No session-cookie minting endpoint, CSRF token plumbing, or cookie-revocation store is required while the protected surface is API-driven.
4. **Upgrade path**: If Server Components or Next.js Middleware later need server-rendered auth gates before hydration, an `/api/auth/session` route calling `adminAuth.createSessionCookie()` can be added alongside `requireAuth` (`web/lib/auth-server.ts`) without changing existing API consumers.

## Components

- **Client SDK**: `web/lib/firebase-client.ts` initialises `clientApp`, `clientAuth`, and `googleProvider`.
- **React Context**: `web/components/AuthProvider.tsx` exposes `user`, `loading`, `signInWithGoogle`, `signInWithEmail`, `signUpWithEmail`, `signOut`, `getIdToken`, and `fetchWithAuth`.
- **Server Verification**: `web/lib/auth-server.ts` exports `requireAuth(request)`, which verifies the Bearer token using `adminAuth.verifyIdToken()` and returns `{ ok: true, user }` or a `401` JSON response.
- **Protected Example Route**: `web/app/api/me/route.ts` (`GET /api/me`).
