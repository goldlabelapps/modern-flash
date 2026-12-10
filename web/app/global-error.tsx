'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-GB">
      <body style={{ fontFamily: 'sans-serif', padding: '3rem', margin: 0, background: '#ffffff', color: '#1e1e1e' }}>
        <main id="main-content" style={{ maxWidth: 640, margin: '0 auto' }}>
          <h1>Application error</h1>
          <p>An unexpected error occurred. Please retry.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 44,
              padding: '0.75rem 1.5rem',
              background: '#3858e9',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
