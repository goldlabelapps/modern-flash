'use client';

import {
  Suspense,
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { ThemeShell } from '@modern-techstack/theme-mpw';
import { useAuth } from '@/components/AuthProvider';
import { NavigationCursor } from '@/components/NavigationCursor';
import { siteConfig } from '@/lib/theme-config';

const EditRouteContext = createContext<Dispatch<SetStateAction<string | null>> | null>(null);

/**
 * Provides the ThemeShell with a dynamic header CTA that replaces the right-hand
 * Admin button with an Edit button when an authenticated admin views a route.
 */
export function WebThemeShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [editRouteId, setEditRouteId] = useState<string | null>(null);

  const config = useMemo(() => {
    if (!loading && user && editRouteId) {
      return {
        ...siteConfig,
        cta: {
          label: 'Edit',
          href: `/admin?id=${encodeURIComponent(editRouteId)}`,
        },
      };
    }
    return siteConfig;
  }, [editRouteId, loading, user]);

  return (
    <EditRouteContext.Provider value={setEditRouteId}>
      <Suspense fallback={null}>
        <NavigationCursor />
      </Suspense>
      <ThemeShell config={config}>{children}</ThemeShell>
    </EditRouteContext.Provider>
  );
}

/**
 * Returns the setter used by route pages to register their route ID for the header Edit button.
 */
export function useSetEditRouteId() {
  return useContext(EditRouteContext);
}
