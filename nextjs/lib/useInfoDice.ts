'use client';

import { useState, useEffect, useCallback } from 'react';
import FingerprintJS from '@fingerprintjs/fingerprintjs';
import { DEFAULT_INFODICE_CONFIG, type InfoDiceConfig } from './infodice-shared';

export interface UseInfoDiceResult {
  visitorId: string | null;
  config: InfoDiceConfig;
  isLoading: boolean;
  error: string | null;
  saveConfig: (nextConfig: InfoDiceConfig) => Promise<boolean>;
  deleteConfig: () => Promise<boolean>;
  uploadFaceIcon: (face: 1 | 2 | 3 | 4 | 5 | 6, file: File) => Promise<string | null>;
}

/**
 * Resolves the browser's FingerprintJS visitorId, loads or seeds `infodice/{visitorId}`
 * via `/api/infodice`, and falls back to DEFAULT_INFODICE_CONFIG while loading or on error.
 */
export function useInfoDice(enabled = true): UseInfoDiceResult {
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [config, setConfig] = useState<InfoDiceConfig>(DEFAULT_INFODICE_CONFIG);
  const [isLoading, setIsLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function init() {
      try {
        const agent = await FingerprintJS.load();
        const result = await agent.get();
        if (cancelled) return;

        const id = result.visitorId;
        setVisitorId(id);

        const res = await fetch(`/api/infodice?id=${encodeURIComponent(id)}`);
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || `HTTP ${res.status}`);
        }

        const data = (await res.json()) as { id: string; config: InfoDiceConfig };
        if (!cancelled && data.config) {
          setConfig(data.config);
        }
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message || 'Failed to load InfoDice');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  const saveConfig = useCallback(
    async (nextConfig: InfoDiceConfig): Promise<boolean> => {
      if (!visitorId) return false;
      setError(null);
      try {
        const res = await fetch('/api/infodice', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: visitorId, config: nextConfig }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || `HTTP ${res.status}`);
        }
        const data = (await res.json()) as { config: InfoDiceConfig };
        setConfig(data.config);
        return true;
      } catch (err) {
        setError((err as Error).message || 'Failed to save InfoDice');
        return false;
      }
    },
    [visitorId]
  );

  const uploadFaceIcon = useCallback(
    async (face: 1 | 2 | 3 | 4 | 5 | 6, file: File): Promise<string | null> => {
      if (!visitorId) return null;
      setError(null);
      try {
        const formData = new FormData();
        formData.append('id', visitorId);
        formData.append('face', String(face));
        formData.append('file', file);

        const res = await fetch('/api/infodice/upload', {
          method: 'POST',
          body: formData,
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || `HTTP ${res.status}`);
        }
        const data = (await res.json()) as { iconUrl: string; config: InfoDiceConfig };
        setConfig(data.config);
        return data.iconUrl;
      } catch (err) {
        setError((err as Error).message || 'Failed to upload face icon');
        return null;
      }
    },
    [visitorId]
  );

  const deleteConfig = useCallback(async (): Promise<boolean> => {
    if (!visitorId) return false;
    setError(null);
    try {
      const res = await fetch(`/api/infodice?id=${encodeURIComponent(visitorId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${res.status}`);
      }
      setConfig(DEFAULT_INFODICE_CONFIG);
      return true;
    } catch (err) {
      setError((err as Error).message || 'Failed to delete InfoDice');
      return false;
    }
  }, [visitorId]);

  return {
    visitorId,
    config,
    isLoading,
    error,
    saveConfig,
    deleteConfig,
    uploadFaceIcon,
  };
}
