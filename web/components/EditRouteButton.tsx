'use client';

import { useEffect } from 'react';
import { useSetEditRouteId } from '@/components/WebThemeShell';

/**
 * Registers the active route ID so the site header displays an Edit button
 * in place of the right-hand Admin button when an administrator is signed in.
 */
export function EditRouteButton({ routeId }: { routeId: string }) {
  const setEditRouteId = useSetEditRouteId();

  useEffect(() => {
    if (!setEditRouteId) return;
    setEditRouteId(routeId);
    return () => setEditRouteId(null);
  }, [routeId, setEditRouteId]);

  return null;
}
