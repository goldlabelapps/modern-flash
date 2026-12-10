'use client';

import { Button } from '@modern-techstack/theme-mpw';
import { useAuth } from '@/components/AuthProvider';

/**
 * Renders an Edit button linking to the Admin CMS for a specific route when
 * an administrator is signed in.
 */
export function EditRouteButton({ routeId }: { routeId: string }) {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return null;
  }

  return (
    <div style={{ backgroundColor: 'var(--mpw-color-light-grey-2)', paddingTop: '1rem' }}>
      <div className="mpw-container--narrow" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button href={`/admin?id=${encodeURIComponent(routeId)}`} variant="outline-dark">
          Edit
        </Button>
      </div>
    </div>
  );
}
