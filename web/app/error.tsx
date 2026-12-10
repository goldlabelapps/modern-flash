'use client';

import { Button, SectionBand } from '@modern-techstack/theme-mpw';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <SectionBand
      narrow
      eyebrow="Error"
      title="Something went wrong"
      lead="An unexpected error occurred while rendering this page."
    >
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Button onClick={reset} variant="primary">
          Try again
        </Button>
        <Button href="/" variant="outline-dark">
          Back to Home
        </Button>
      </div>
    </SectionBand>
  );
}
