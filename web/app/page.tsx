export default function HomePage() {
  return (
    <main
      style={{
        width: '100vw',
        height: '100dvh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        background: '#0a0a0a',
        color: '#f5f5f5',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>Modern Flash</h1>
        <p style={{ margin: '0.5rem 0 0', color: '#a3a3a3', fontSize: '0.95rem' }}>
          Clean Next.js workspace ready on port 3830.
        </p>
      </div>
    </main>
  );
}
