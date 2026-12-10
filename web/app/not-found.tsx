import { Button, SectionBand } from '@modern-techstack/theme-mpw';

export default function NotFound() {
  return (
    <SectionBand
      narrow
      eyebrow="404"
      title="Page not found"
      lead="The requested route does not exist or is not published."
    >
      <Button href="/" variant="primary">
        Back to Home
      </Button>
    </SectionBand>
  );
}
