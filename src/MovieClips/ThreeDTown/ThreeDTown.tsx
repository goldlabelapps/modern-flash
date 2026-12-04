import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ThreeDTownLogo } from './ThreeDTownLogo';
import { CesiumTownStage } from './CesiumTownStage';
import {
  PRESET_TOWNS,
  fetchTownSuggestions,
  lookupTownByPlaceId,
  lookupTownByQuery,
  resolveCesiumIonToken,
  resolveGoogleApiKey,
} from './townLookup';
import type { ThreeDTownProps, TownLocation, TownSuggestion } from './types';

/**
 * ThreeDTown Flash MovieClip
 *
 * 1. Opens on the 3D Town emblem and fast Google town/village search screen
 *    before Cesium is loaded.
 * 2. Once a town is chosen, loads CesiumJS + Google Photorealistic 3D Tiles
 *    and flies the camera in for full 3D exploration.
 */
export const ThreeDTown: React.FC<ThreeDTownProps> = ({
  width = '100%',
  height = '100%',
  initialTown,
  googleApiKey,
  cesiumIonToken,
  cesiumBaseUrl = '/cesium/',
  autoPlay = true,
  speed = 1,
  onComplete,
  className,
  style,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);

  const resolvedGoogleKey = useMemo(() => resolveGoogleApiKey(googleApiKey), [googleApiKey]);
  const resolvedCesiumToken = useMemo(() => resolveCesiumIonToken(cesiumIonToken), [cesiumIonToken]);

  const [query, setQuery] = useState(initialTown || '');
  const [suggestions, setSuggestions] = useState<TownSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedTown, setSelectedTown] = useState<TownLocation | null>(null);

  // GSAP entrance for the search splash when active
  useEffect(() => {
    const splashEl = splashRef.current;
    if (!splashEl || selectedTown) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion || !autoPlay) {
        gsap.set(splashEl, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        splashEl,
        { opacity: 0, y: 16, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.5)' },
      );
      tl.timeScale(speed);
    }, stageRef);

    return () => {
      ctx.revert();
    };
  }, [selectedTown, autoPlay, speed]);

  // Resolve initialTown automatically if explicitly passed as a prop
  useEffect(() => {
    if (!initialTown?.trim()) return;
    let cancelled = false;

    lookupTownByQuery(initialTown, resolvedGoogleKey)
      .then((loc) => {
        if (!cancelled) setSelectedTown(loc);
      })
      .catch((err) => {
        if (!cancelled) setErrorMsg(err instanceof Error ? err.message : 'Town lookup failed.');
      });

    return () => {
      cancelled = true;
    };
  }, [initialTown, resolvedGoogleKey]);

  // Debounced Google Places Autocomplete lookup
  useEffect(() => {
    if (selectedTown) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const next = await fetchTownSuggestions(trimmed, resolvedGoogleKey, controller.signal);
      if (!controller.signal.aborted) {
        setSuggestions(next);
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, resolvedGoogleKey, selectedTown]);

  const handleSelectSuggestion = async (suggestion: TownSuggestion) => {
    setErrorMsg(null);
    setQuery(suggestion.fullText);
    setSuggestions([]);

    if (typeof suggestion.lat === 'number' && typeof suggestion.lng === 'number') {
      setSelectedTown({
        name: suggestion.primaryText,
        label: suggestion.fullText,
        lat: suggestion.lat,
        lng: suggestion.lng,
        altitude: 850,
      });
      return;
    }

    if (!resolvedGoogleKey) return;
    setIsSearching(true);

    try {
      const byId = await lookupTownByPlaceId(
        suggestion.placeId,
        suggestion.fullText,
        resolvedGoogleKey,
      );
      if (byId) {
        setSelectedTown(byId);
        return;
      }
      const byQuery = await lookupTownByQuery(suggestion.fullText, resolvedGoogleKey);
      setSelectedTown(byQuery);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not find that town.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuggestions([]);
    setIsSearching(true);

    try {
      const location = await lookupTownByQuery(query, resolvedGoogleKey);
      setSelectedTown(location);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not find that town.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPreset = (town: TownLocation) => {
    setErrorMsg(null);
    setSuggestions([]);
    setQuery(town.label);
    setSelectedTown(town);
  };

  return (
    <div
      ref={stageRef}
      data-testid="3d-town-movie-clip"
      className={className}
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        ...style,
      }}
    >
      {!selectedTown ? (
        <div
          ref={splashRef}
          style={{
            width: 'min(540px, calc(100% - 32px))',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            padding: '24px 16px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ width: 'min(460px, 86vw)' }}>
            <ThreeDTownLogo width="100%" />
          </div>

          <form
            onSubmit={handleSearchSubmit}
            style={{
              width: '100%',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <label
              htmlFor="three-d-town-search"
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#94a3b8',
              }}
            >
              Choose a town or village to explore in 3D
            </label>

            <div style={{ display: 'flex', gap: 10, width: '100%' }}>
              <input
                id="three-d-town-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="e.g. Whitby, Hallstatt, Portmeirion..."
                autoComplete="off"
                style={{
                  flex: 1,
                  minHeight: 46,
                  padding: '0 14px',
                  borderRadius: 8,
                  border: '2px solid #2A2A2A',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  fontSize: 15,
                  outline: 'none',
                  boxShadow: '3px 3px 0px 0px #2A2A2A',
                }}
              />

              <button
                type="submit"
                disabled={isSearching}
                style={{
                  minHeight: 46,
                  padding: '0 18px',
                  borderRadius: 8,
                  border: '2px solid #2A2A2A',
                  boxShadow: '3px 3px 0px 0px #2A2A2A',
                  backgroundColor: '#15868F',
                  color: '#FFFFFF',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: isSearching ? 'wait' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {isSearching ? 'Locating...' : 'Explore 3D'}
              </button>
            </div>

            {suggestions.length > 0 && (
              <ul
                role="listbox"
                aria-label="Town suggestions"
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 6,
                  padding: 6,
                  listStyle: 'none',
                  backgroundColor: '#0d1527',
                  border: '2px solid #2A2A2A',
                  borderRadius: 10,
                  boxShadow: '4px 4px 0px 0px #2A2A2A',
                  zIndex: 30,
                  maxHeight: 240,
                  overflowY: 'auto',
                }}
              >
                {suggestions.map((item) => (
                  <li key={item.placeId}>
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      style={{
                        width: '100%',
                        minHeight: 44,
                        padding: '8px 12px',
                        border: 'none',
                        borderRadius: 6,
                        background: 'transparent',
                        color: '#f8fafc',
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 700 }}>{item.primaryText}</span>
                      {item.secondaryText && (
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>{item.secondaryText}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {errorMsg && (
              <div
                role="alert"
                style={{
                  fontSize: 13,
                  color: '#fca5a5',
                  backgroundColor: 'rgba(127, 29, 29, 0.35)',
                  border: '1px solid #ef4444',
                  borderRadius: 8,
                  padding: '8px 12px',
                }}
              >
                {errorMsg}
              </div>
            )}
          </form>

          {/* Instant Preset Towns */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            {PRESET_TOWNS.map((town) => (
              <button
                key={town.name}
                type="button"
                onClick={() => handleSelectPreset(town)}
                style={{
                  minHeight: 44,
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: '1px solid #334155',
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  color: '#cbd5e1',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {town.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <CesiumTownStage
            town={selectedTown}
            googleApiKey={resolvedGoogleKey}
            cesiumIonToken={resolvedCesiumToken}
            cesiumBaseUrl={cesiumBaseUrl}
            onReady={onComplete}
          />

          {/* Compact Top-Left Town HUD */}
          <div
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              zIndex: 20,
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                backgroundColor: 'rgba(13, 21, 39, 0.88)',
                border: '2px solid #2A2A2A',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                color: '#f8fafc',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {selectedTown.label}
            </div>

            <button
              type="button"
              onClick={() => setSelectedTown(null)}
              style={{
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 8,
                border: '2px solid #2A2A2A',
                boxShadow: '3px 3px 0px 0px #2A2A2A',
                backgroundColor: '#15868F',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Change Town
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeDTown;
