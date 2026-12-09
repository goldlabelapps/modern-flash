import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FC,
} from 'react';
import { gsap } from 'gsap';
import FingerprintJS from '@fingerprintjs/fingerprintjs';
import { Button as AppleButton } from '../../themes/apple/Button';
import { appleTheme } from '../../themes/apple/theme';
import { ShareBtn } from '../../components/ShareBtn';
import {
  playSproingActivate,
  playSproingHover,
  playSproingPress,
  playSproingRest,
  prefersReducedMotion,
} from '../../themes/apple/sproing';
import {
  configToCards,
  DEFAULT_INFO_DICE_CONFIG,
  type InfoDiceCardItem,
} from './characters';
import { DieStage, type DieStageHandle } from './DieStage';
import { FaceArtwork } from '../PokerDice/FaceArtwork';
import { EditableText, PencilIcon } from './EditableText';
import { FaceAvatarEditor } from './FaceAvatarEditor';
import type { InfoDiceConfig, InfoDiceMode, InfoDiceProps, InfoDiceState } from './types';

function resolveHostMode(): InfoDiceMode {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'dark';
  }
  const docEl = document.documentElement;
  const dataTheme = docEl.getAttribute('data-theme');
  if (dataTheme === 'light' || dataTheme === 'dark') {
    return dataTheme;
  }
  if (docEl.classList.contains('dark')) {
    return 'dark';
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

const DiceIcon: FC = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <circle cx="8.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
  </svg>
);

const RestartIcon: FC = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
);

const CloseIcon: FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const InfoDice: FC<InfoDiceProps> = ({
  width = '100%',
  height = '100%',
  mode,
  theme,
  initialState = 'unrolled',
  speed = 1,
  config,
  isLoading = false,
  onConfigSave,
  onFaceIconUpload,
  onRestart,
  fingerprint,
  onStateChange,
  onCardSelect,
  onComplete,
  shareRightOffset,
  className = '',
  style,
}) => {
  const [localConfig, setLocalConfig] = useState<InfoDiceConfig | null>(null);
  const activeConfig = config ?? localConfig ?? DEFAULT_INFO_DICE_CONFIG;
  const cards = useMemo(() => configToCards(activeConfig), [activeConfig]);
  const [detectedMode, setDetectedMode] = useState<InfoDiceMode>(resolveHostMode);
  const resolvedMode: InfoDiceMode = mode ?? theme ?? detectedMode;
  const isDark = resolvedMode === 'dark';

  const [stageState, setStageState] = useState<InfoDiceState>(initialState);
  const [openCardIndex, setOpenCardIndex] = useState<number | null>(null);
  const [editingField, setEditingField] = useState<
    'title' | 'subtitle' | 'body' | 'chipLabel' | 'appName' | null
  >(null);

  useEffect(() => {
    setEditingField(null);
    setPendingFaceFile(null);
  }, [openCardIndex]);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [isRollAnimating, setIsRollAnimating] = useState(false);
  const [isUploadingFace, setIsUploadingFace] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [pendingFaceFile, setPendingFaceFile] = useState<File | null>(null);
  const faceUploadInputRef = useRef<HTMLInputElement | null>(null);
  const [localFingerprint, setLocalFingerprint] = useState<string | null>(
    fingerprint === undefined ? 'resolving...' : null
  );
  const [localReady, setLocalReady] = useState<boolean>(
    fingerprint !== undefined
  );

  useEffect(() => {
    if (fingerprint !== undefined) {
      setLocalReady(true);
      return;
    }
    let cancelled = false;
    setLocalReady(false);

    async function initLocal() {
      try {
        const agent = await FingerprintJS.load();
        const result = await agent.get();
        if (cancelled) return;
        const id = result.visitorId;
        setLocalFingerprint(id);
        if (config === undefined) {
          try {
            const res = await fetch(`/api/infodice?id=${encodeURIComponent(id)}`);
            if (res.ok && !cancelled) {
              const data = (await res.json()) as { config?: InfoDiceConfig };
              if (!cancelled && data.config) {
                setLocalConfig(data.config);
              }
            }
          } catch {
            // Ignore when hosted without an /api/infodice backend
          }
        }
      } catch {
        if (!cancelled) {
          setLocalFingerprint('unavailable');
        }
      } finally {
        if (!cancelled) {
          setLocalReady(true);
        }
      }
    }

    void initLocal();

    return () => {
      cancelled = true;
    };
  }, [fingerprint, config]);

  const isReady = localReady && !isLoading;

  const resolvedFingerprint =
    fingerprint !== undefined ? fingerprint : localFingerprint;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const actionBtnRef = useRef<HTMLButtonElement | null>(null);
  const rollAgainRef = useRef<HTMLButtonElement | null>(null);
  const openModalRef = useRef<HTMLElement | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);
  const isClosingCardRef = useRef(false);
  const dieContainerRef = useRef<HTMLDivElement | null>(null);
  const dieRef = useRef<DieStageHandle | null>(null);
  const wrapTlRef = useRef<gsap.core.Timeline | null>(null);
  const pendingRollAfterWrapRef = useRef(false);

  // Sync host theme changes when mode/theme is not explicitly controlled
  useEffect(() => {
    if (mode || theme || typeof window === 'undefined') return;

    const updateMode = () => setDetectedMode(resolveHostMode());
    const observer = new MutationObserver(updateMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    const mql = window.matchMedia?.('(prefers-color-scheme: light)');
    mql?.addEventListener?.('change', updateMode);

    return () => {
      observer.disconnect();
      mql?.removeEventListener?.('change', updateMode);
    };
  }, [mode, theme]);

  // Notify parent on state transitions
  useEffect(() => {
    onStateChange?.(stageState);
  }, [stageState, onStateChange]);

  // Clean up GSAP timelines on unmount
  useEffect(() => {
    return () => {
      wrapTlRef.current?.kill();
      closeTweenRef.current?.kill();
    };
  }, []);

  // Animate open card entrance
  useEffect(() => {
    if (openCardIndex === null || !openModalRef.current) return;
    const el = openModalRef.current;
    closeTweenRef.current?.kill();
    isClosingCardRef.current = false;
    gsap.killTweensOf(el);

    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1, scale: 1, y: 0 });
      return;
    }

    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.94, y: 8 },
      { opacity: 1, scale: 1, y: 0, duration: 0.28 / Math.max(0.25, speed), ease: 'back.out(1.3)' },
    );
  }, [openCardIndex, speed]);

  // Animate grid entrance when returning to unrolled (never animate button opacity directly so hover sproing cannot kill a card at opacity 0)
  useEffect(() => {
    if (stageState !== 'unrolled') return;
    const gridEl = gridRef.current;
    const els = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);
    if (els.length === 0) return;

    gsap.killTweensOf(els);
    gsap.set(els, {
      opacity: 1,
      x: 0,
      y: 0,
      z: 0,
      scale: 1,
      rotation: 0,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      borderRadius: '14px',
    });

    if (prefersReducedMotion()) {
      if (gridEl) gsap.set(gridEl, { opacity: 1 });
      return;
    }

    if (gridEl) {
      gsap.fromTo(
        gridEl,
        { opacity: 0 },
        { opacity: 1, duration: 0.25 / Math.max(0.25, speed), ease: 'power2.out' },
      );
    }

    gsap.fromTo(
      els,
      { scale: 0.88, y: 14 },
      {
        scale: 1,
        y: 0,
        duration: 0.36 / Math.max(0.25, speed),
        ease: 'back.out(1.25)',
        stagger: 0.035,
        clearProps: 'transform',
      },
    );
  }, [stageState, speed]);

  const handleOpenCard = useCallback(
    (card: InfoDiceCardItem, idx: number) => {
      setFocusedIndex(idx);
      setOpenCardIndex(idx);
      onCardSelect?.(card.id);
    },
    [onCardSelect],
  );

  const handleCloseCard = useCallback(() => {
    if (isClosingCardRef.current) return;
    const el = openModalRef.current;

    if (!el || prefersReducedMotion()) {
      closeTweenRef.current?.kill();
      isClosingCardRef.current = false;
      setOpenCardIndex(null);
      return;
    }

    isClosingCardRef.current = true;
    gsap.killTweensOf(el);
    closeTweenRef.current = gsap.to(el, {
      opacity: 0,
      scale: 0.92,
      y: 10,
      duration: 0.2 / Math.max(0.25, speed),
      ease: 'power2.in',
      onComplete: () => {
        isClosingCardRef.current = false;
        closeTweenRef.current = null;
        setOpenCardIndex(null);
      },
    });
  }, [speed]);

  // Close the open card when clicking/tapping outside it
  useEffect(() => {
    if (stageState !== 'unrolled' || openCardIndex === null || typeof document === 'undefined') {
      return;
    }

    const handlePointerDownOutside = (event: PointerEvent) => {
      const modalEl = openModalRef.current;
      if (!modalEl) return;
      if (!modalEl.contains(event.target as Node)) {
        handleCloseCard();
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [stageState, openCardIndex, handleCloseCard]);

  // Transition from 'unrolled' -> 'wrapping' -> 'die'
  const startWrapToDie = useCallback(() => {
    if (stageState === 'wrapping' || stageState === 'die' || stageState === 'rolling') {
      return;
    }

    setOpenCardIndex(null);
    setIsRollAnimating(false);

    const gridEl = gridRef.current;
    const cardEls = cardRefs.current.filter((el): el is HTMLButtonElement => el !== null);

    if (!gridEl || cardEls.length === 0 || prefersReducedMotion()) {
      pendingRollAfterWrapRef.current = true;
      setIsRollAnimating(true);
      setStageState('rolling');
      return;
    }

    setStageState('wrapping');
    wrapTlRef.current?.kill();

    const mainEl = gridEl.parentElement ?? gridEl;
    const mainRect = mainEl.getBoundingClientRect();
    const dur = 0.62 / Math.max(0.25, speed);

    // Match the projected 3D die face footprint (~62% of the die SVG viewport)
    // and its exact centre inside <main> (offset above the 58px + 12px result slot and -10px SVG cy)
    const dieViewportSize =
      typeof window !== 'undefined'
        ? Math.min(340, window.innerWidth * 0.72, window.innerHeight * 0.56)
        : 280;
    const targetCubeFaceSize = dieViewportSize * 0.62;
    const centerX = mainRect.left + mainRect.width / 2;
    const centerY =
      mainRect.top + mainRect.height / 2 - 32 - (10 / 320) * dieViewportSize;

    // 6 dampened 3D cube-face fold targets (front, right, back, left, top, bottom)
    // with 2D screen offsets matching the isometric cube faces
    const halfCube = targetCubeFaceSize * 0.48;
    const faceFolds: ReadonlyArray<{
      ox: number;
      oy: number;
      rx: number;
      ry: number;
      rz: number;
      z: number;
      opacity: number;
    }> = [
      { ox: -halfCube * 0.42, oy: halfCube * 0.22, rx: -18, ry: 28, rz: 0, z: halfCube, opacity: 1 },
      { ox: halfCube * 0.82, oy: halfCube * 0.14, rx: -18, ry: 72, rz: 0, z: halfCube * 0.25, opacity: 0.88 },
      { ox: halfCube * 0.42, oy: -halfCube * 0.22, rx: 18, ry: -48, rz: 0, z: -halfCube * 0.6, opacity: 0.42 },
      { ox: -halfCube * 0.82, oy: -halfCube * 0.14, rx: -18, ry: -58, rz: 0, z: halfCube * 0.25, opacity: 0.88 },
      { ox: 0, oy: -halfCube * 0.85, rx: 58, ry: 0, rz: 24, z: halfCube * 0.3, opacity: 0.9 },
      { ox: 0, oy: halfCube * 0.85, rx: -58, ry: 0, rz: -24, z: -halfCube * 0.3, opacity: 0.55 },
    ];

    const tl = gsap.timeline({
      onComplete: () => {
        pendingRollAfterWrapRef.current = true;
        setIsRollAnimating(true);
        setStageState('rolling');
      },
    });

    cardEls.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      const elCenterX = rect.left + rect.width / 2;
      const elCenterY = rect.top + rect.height / 2;
      const fold = faceFolds[idx % faceFolds.length];
      const dx = centerX + fold.ox - elCenterX;
      const dy = centerY + fold.oy - elCenterY;
      const targetScale =
        rect.width > 0
          ? Math.max(0.95, Math.min(1.35, targetCubeFaceSize / rect.width))
          : 1.05;

      // Single calm, dampened 3D fold directly into cube orientation
      tl.to(
        el,
        {
          transformPerspective: 900,
          x: dx,
          y: dy,
          z: fold.z,
          scale: targetScale,
          rotationX: fold.rx,
          rotationY: fold.ry,
          rotationZ: fold.rz,
          borderRadius: '18px',
          opacity: fold.opacity,
          duration: dur,
          ease: 'power3.in',
        },
        idx * 0.025,
      );
    });

    // Ease-in handoff at full cube scale into the 3D SVG die
    tl.to(
      cardEls,
      {
        opacity: 0,
        duration: dur * 0.32,
        ease: 'power2.in',
      },
      dur * 0.88,
    );

    wrapTlRef.current = tl;
  }, [stageState, speed, onComplete]);

  // Trigger roll automatically once DieStage mounts after wrapping
  useEffect(() => {
    if (stageState !== 'rolling' || !pendingRollAfterWrapRef.current) return;

    const rafId = requestAnimationFrame(() => {
      if (pendingRollAfterWrapRef.current && dieRef.current) {
        pendingRollAfterWrapRef.current = false;
        dieRef.current.roll();
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [stageState]);

  // Ensure "Roll again" button is always visible when mounted
  useEffect(() => {
    if ((stageState !== 'die' && stageState !== 'rolling') || !rollAgainRef.current) return;
    gsap.killTweensOf(rollAgainRef.current);
    gsap.set(rollAgainRef.current, { opacity: 1, scale: 1, y: 0, clearProps: 'transform,opacity' });
  }, [stageState, isRollAnimating]);

  // Open the front die face's info panel
  const handleOpenFromDie = useCallback(() => {
    if (isRollAnimating) return;
    const selectedCard = dieRef.current?.getFrontCard() ?? cards[0];
    const idx = cards.findIndex((c) => c.id === selectedCard.id);
    const resolvedIdx = idx >= 0 ? idx : 0;

    wrapTlRef.current?.kill();
    setIsRollAnimating(false);
    setFocusedIndex(resolvedIdx);
    setStageState('unrolled');
    setOpenCardIndex(resolvedIdx);
    onCardSelect?.(selectedCard.id);
  }, [cards, isRollAnimating, onCardSelect]);

  // Switch back to unrolled grid
  const switchToUnrolled = useCallback(() => {
    wrapTlRef.current?.kill();
    setIsRollAnimating(false);
    setOpenCardIndex(null);
    setFocusedIndex(0);
    setStageState('unrolled');
  }, []);

  const triggerRoll = useCallback(() => {
    if (stageState !== 'die' && stageState !== 'rolling') return;
    setStageState('rolling');
    setIsRollAnimating(true);
    dieRef.current?.roll();
  }, [stageState]);

  const handleRollComplete = useCallback(() => {
    setIsRollAnimating(false);
  }, []);

  const handleSaveField = useCallback(
    async (
      field: 'title' | 'subtitle' | 'body' | 'chipLabel' | 'appName',
      nextValue: string,
    ): Promise<boolean> => {
      if (openCardIndex === null) return false;
      const nextConfig: InfoDiceConfig =
        field === 'appName'
          ? { ...activeConfig, appName: nextValue }
          : {
              ...activeConfig,
              faces: activeConfig.faces.map((face, idx) =>
                idx === openCardIndex ? { ...face, [field]: nextValue } : face,
              ),
            };

      if (onConfigSave) {
        const ok = await onConfigSave(nextConfig);
        if (ok && config === undefined) {
          setLocalConfig(nextConfig);
        }
        return ok;
      }

      if (
        !resolvedFingerprint ||
        resolvedFingerprint === 'resolving...' ||
        resolvedFingerprint === 'unavailable'
      ) {
        setLocalConfig(nextConfig);
        return true;
      }

      try {
        const res = await fetch('/api/infodice', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: resolvedFingerprint, config: nextConfig }),
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { config?: InfoDiceConfig };
        setLocalConfig(data.config ?? nextConfig);
        return true;
      } catch {
        return false;
      }
    },
    [activeConfig, config, onConfigSave, openCardIndex, resolvedFingerprint],
  );

  const handleFaceFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file || openCardIndex === null) return;
      setPendingFaceFile(file);
    },
    [openCardIndex],
  );

  const handleUploadCroppedFace = useCallback(
    async (croppedPngFile: File) => {
      if (openCardIndex === null) return;
      const faceNum = (openCardIndex + 1) as 1 | 2 | 3 | 4 | 5 | 6;
      setIsUploadingFace(true);
      try {
        if (onFaceIconUpload) {
          const iconUrl = await onFaceIconUpload(faceNum, croppedPngFile);
          if (iconUrl && config === undefined) {
            setLocalConfig({
              ...activeConfig,
              faces: activeConfig.faces.map((face, idx) =>
                idx === openCardIndex ? { ...face, icon: iconUrl } : face,
              ),
            });
          }
          setPendingFaceFile(null);
          return;
        }

        if (
          !resolvedFingerprint ||
          resolvedFingerprint === 'resolving...' ||
          resolvedFingerprint === 'unavailable'
        ) {
          return;
        }

        const formData = new FormData();
        formData.append('id', resolvedFingerprint);
        formData.append('face', String(faceNum));
        formData.append('file', croppedPngFile);

        const res = await fetch('/api/infodice/upload', {
          method: 'POST',
          body: formData,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          iconUrl?: string;
          config?: InfoDiceConfig;
        };
        if (data.config) {
          setLocalConfig(data.config);
        } else if (data.iconUrl) {
          setLocalConfig({
            ...activeConfig,
            faces: activeConfig.faces.map((face, idx) =>
              idx === openCardIndex ? { ...face, icon: data.iconUrl } : face,
            ),
          });
        }
        setPendingFaceFile(null);
      } finally {
        setIsUploadingFace(false);
      }
    },
    [activeConfig, config, onFaceIconUpload, openCardIndex, resolvedFingerprint],
  );

  const handleRestart = useCallback(async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    try {
      if (onRestart) {
        await onRestart();
      } else if (
        resolvedFingerprint &&
        resolvedFingerprint !== 'resolving...' &&
        resolvedFingerprint !== 'unavailable'
      ) {
        await fetch(
          `/api/infodice?id=${encodeURIComponent(resolvedFingerprint)}`,
          { method: 'DELETE' },
        ).catch(() => undefined);
      }
      setLocalConfig(null);
      setOpenCardIndex(null);
      setEditingField(null);
      setPendingFaceFile(null);
      setShowRestartConfirm(false);
      onComplete?.();
    } finally {
      setIsRestarting(false);
    }
  }, [isRestarting, onComplete, onRestart, resolvedFingerprint]);

  // Global keyboard shortcuts (Arrows, Enter, Escape)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const cols =
        typeof window !== 'undefined' && window.innerWidth >= 640 ? 3 : 2;
      const totalCards = cards.length;
      const totalItems = totalCards + 1; // 0..5 = cards, 6 = Roll/Select AppleButton

      const focusItem = (idx: number) => {
        setFocusedIndex(idx);
        if (idx < totalCards) {
          cardRefs.current[idx]?.focus();
        } else {
          actionBtnRef.current?.focus();
        }
      };

      if (event.key === 'Escape') {
        if (showRestartConfirm) {
          event.preventDefault();
          if (!isRestarting) setShowRestartConfirm(false);
        } else if (stageState === 'unrolled' && openCardIndex !== null) {
          event.preventDefault();
          handleCloseCard();
        } else if (stageState === 'rolling') {
          event.preventDefault();
          setIsRollAnimating(false);
          setStageState('die');
        } else if (stageState === 'die') {
          event.preventDefault();
          switchToUnrolled();
        }
        return;
      }

      if (event.key === 'Enter') {
        // Avoid hijacking Enter when focus is explicitly on a stage control button (e.g. AppleButton)
        const isActionBtn =
          document.activeElement?.closest('[data-role="stage-controls"]') !== null;
        if (isActionBtn) return;

        if (stageState === 'die' || stageState === 'rolling') {
          event.preventDefault();
          triggerRoll();
          return;
        }

        if (stageState === 'unrolled') {
          event.preventDefault();
          if (openCardIndex !== null) {
            handleCloseCard();
          } else {
            const cardIdx = focusedIndex < totalCards ? focusedIndex : 0;
            const card = cards[cardIdx] ?? cards[0];
            handleOpenCard(card, cardIdx);
          }
        }
        return;
      }

      if (stageState === 'unrolled' && openCardIndex === null) {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
          nextIndex = (focusedIndex + 1) % totalItems;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (focusedIndex - 1 + totalItems) % totalItems;
        } else if (event.key === 'ArrowDown') {
          if (focusedIndex < totalCards) {
            nextIndex =
              focusedIndex + cols < totalCards
                ? focusedIndex + cols
                : totalCards;
          } else {
            nextIndex = 0;
          }
        } else if (event.key === 'ArrowUp') {
          if (focusedIndex >= totalCards) {
            nextIndex = totalCards - 1;
          } else if (focusedIndex - cols >= 0) {
            nextIndex = focusedIndex - cols;
          } else {
            nextIndex = totalCards;
          }
        }

        if (nextIndex !== null) {
          event.preventDefault();
          focusItem(nextIndex);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    cards,
    focusedIndex,
    handleCloseCard,
    handleOpenCard,
    isRestarting,
    openCardIndex,
    showRestartConfirm,
    stageState,
    switchToUnrolled,
    triggerRoll,
  ]);

  const bgColour = activeConfig.backgroundColor ?? appleTheme.palette.primary;
  const textColour = '#F8FAFC';

  if (!isReady) {
    return (
      <div
        ref={stageRef}
        className={className}
        aria-busy="true"
        aria-label="InfoDice Interactive Stage"
        style={{
          position: 'relative',
          width,
          height,
          overflow: 'hidden',
          backgroundColor: bgColour,
          ...style,
        }}
      />
    );
  }

  return (
    <div
      ref={stageRef}
      className={`flash-info-dice ${className}`.trim()}
      role="region"
      aria-label="InfoDice Interactive Stage"
      style={{
        width,
        height,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'clamp(14px, 2.5vh, 24px)',
        backgroundColor: bgColour,
        color: textColour,
        overflow: 'hidden',
        padding: 'clamp(12px, 2.5vh, 24px) 16px',
        boxSizing: 'border-box',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        WebkitTouchCallout: 'none',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
        ...style,
      }}
    >
      <style>{`
        .flash-info-dice,
        .flash-info-dice * {
          -webkit-tap-highlight-color: transparent;
          -webkit-touch-callout: none;
        }
        .flash-info-dice-grid-wrap {
          position: relative;
          width: 100%;
          max-width: min(460px, 86vw);
        }
        .flash-info-dice-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }
        @media (min-width: 640px) {
          .flash-info-dice-grid-wrap {
            max-width: min(600px, 68dvh);
          }
          .flash-info-dice-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 14px;
          }
        }
        .flash-info-dice-card:focus-visible {
          outline: 3px solid #15868F;
          outline-offset: 3px;
        }
      `}</style>
      {/* Share Button: Bottom-right */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(12px, 2vh, 20px)',
          right: shareRightOffset ?? 'clamp(12px, 2vw, 24px)',
          zIndex: 36,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <ShareBtn
          size="fat"
          tone="light"
          title="InfoDice"
          description="Interactive 3D InfoDice and unrolled card grid on Modern Flash."
          image="/info-dice-og.png"
        />
      </div>

      {/* Main Stage Area */}
      <main
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          minHeight: 0,
        }}
      >
        {/* Unrolled Grid / Card Stage */}
        {(stageState === 'unrolled' || stageState === 'wrapping') && (
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            <div className="flash-info-dice-grid-wrap">
            <nav
              ref={gridRef}
              aria-label="Six Dice Faces"
              className="flash-info-dice-grid"
            >

            {cards.map((card, idx) => {
              const isFocused = focusedIndex === idx;
              const cardBg = '#FFFFFF';

              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  className="flash-info-dice-card"
                  aria-label={`${card.question} (${card.title}): ${card.subheader}`}
                  onMouseEnter={(e) => {
                    setFocusedIndex(idx);
                    playSproingHover(e.currentTarget);
                  }}
                  onMouseLeave={(e) => playSproingRest(e.currentTarget)}
                  onPointerDown={(e) => playSproingPress(e.currentTarget)}
                  onFocus={() => setFocusedIndex(idx)}
                  onClick={(e) => {
                    playSproingActivate(e.currentTarget);
                    handleOpenCard(card, idx);
                  }}
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    minHeight: '44px',
                    padding: card.image ? 0 : '10%',
                    borderRadius: '14px',
                    overflow: card.image ? 'hidden' : undefined,
                    border: card.image
                      ? isFocused
                        ? '2px solid #15868F'
                        : 'none'
                      : stageState === 'wrapping'
                        ? '2px solid #FFFFFF'
                        : isFocused
                          ? '2px solid #15868F'
                          : `2px solid ${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.16)'}`,
                    backgroundColor: card.image ? 'transparent' : cardBg,
                    boxShadow: isFocused
                      ? '0 0 0 2px rgba(21, 134, 143, 0.35)'
                      : '0 8px 20px rgba(0, 0, 0, 0.22)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    willChange: 'transform',
                  }}
                >
                  {card.image ? (
                    <img
                      src={card.image}
                      alt={card.title}
                      draggable={false}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        pointerEvents: 'none',
                      }}
                    />
                  ) : (
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      style={{
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'none',
                      }}
                    >
                      <FaceArtwork
                        faceId="front"
                        value={(idx + 1) as 1 | 2 | 3 | 4 | 5 | 6}
                        lightIntensity={1}
                      />
                    </svg>
                  )}
                </button>
              );
            })}
            </nav>

            {stageState === 'unrolled' && openCardIndex !== null && (() => {
              const selectedCard = cards[openCardIndex] ?? cards[0];
              const pipValue = (openCardIndex + 1) as 1 | 2 | 3 | 4 | 5 | 6;
              return (
                <article
                  ref={openModalRef}
                  aria-label={selectedCard.question}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 15,
                    borderRadius: '14px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    border: '2px solid rgba(15, 23, 42, 0.14)',
                    boxShadow: '0 14px 34px rgba(0, 0, 0, 0.28)',
                    padding: 'clamp(16px, 3vw, 28px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: '12px',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                  }}
                >
                  <input
                    ref={faceUploadInputRef}
                    type="file"
                    accept="image/*,.svg"
                    aria-label={`Upload image file for face ${pipValue}`}
                    onChange={handleFaceFileChange}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    disabled={isUploadingFace}
                    aria-label={`Upload image for face ${pipValue}`}
                    title={isUploadingFace ? 'Uploading...' : 'Upload face image'}
                    onMouseEnter={(e) => playSproingHover(e.currentTarget)}
                    onMouseLeave={(e) => playSproingRest(e.currentTarget)}
                    onPointerDown={(e) => playSproingPress(e.currentTarget)}
                    onClick={(e) => {
                      e.stopPropagation();
                      playSproingActivate(e.currentTarget);
                      faceUploadInputRef.current?.click();
                    }}
                    style={{
                      position: 'relative',
                      width: '92px',
                      height: '92px',
                      padding: selectedCard.image ? 0 : '8px',
                      borderRadius: '16px',
                      backgroundColor: selectedCard.image ? 'transparent' : '#F8FAFC',
                      border: '1.5px solid rgba(15, 23, 42, 0.16)',
                      boxShadow: '0 4px 10px rgba(15, 23, 42, 0.1)',
                      boxSizing: 'border-box',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 'clamp(-20px, -2.5vh, -10px)',
                      marginBottom: 'clamp(6px, 1.5vh, 12px)',
                      cursor: isUploadingFace ? 'wait' : 'pointer',
                      opacity: isUploadingFace ? 0.65 : 1,
                      willChange: 'transform',
                    }}
                  >
                    {selectedCard.image ? (
                      <img
                        src={selectedCard.image}
                        alt={selectedCard.title}
                        draggable={false}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '14px',
                          pointerEvents: 'none',
                        }}
                      />
                    ) : (
                      <svg
                        viewBox="0 0 100 100"
                        aria-hidden="true"
                        style={{
                          width: '100%',
                          height: '100%',
                          pointerEvents: 'none',
                        }}
                      >
                        <FaceArtwork
                          faceId="front"
                          value={pipValue}
                          lightIntensity={1}
                        />
                      </svg>
                    )}
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        bottom: '-6px',
                        right: '-6px',
                        width: '26px',
                        height: '26px',
                        borderRadius: '9999px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        border: '1.5px solid rgba(15, 23, 42, 0.18)',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.18)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                      }}
                    >
                      <PencilIcon />
                    </span>
                  </button>

                  <div
                    data-role="stage-controls"
                    style={{
                      position: 'absolute',
                      top: '14px',
                      right: '14px',
                    }}
                  >
                    <button
                      type="button"
                      className="flash-info-dice-card"
                      aria-label="Close card"
                      onMouseEnter={(e) => playSproingHover(e.currentTarget)}
                      onMouseLeave={(e) => playSproingRest(e.currentTarget)}
                      onPointerDown={(e) => playSproingPress(e.currentTarget)}
                      onClick={(e) => {
                        playSproingActivate(e.currentTarget);
                        handleCloseCard();
                      }}
                      style={{
                        width: '44px',
                        height: '44px',
                        padding: 0,
                        border: 'none',
                        background: 'transparent',
                        color: '#475569',
                        borderRadius: '9999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        willChange: 'transform',
                      }}
                    >
                      <CloseIcon />
                    </button>
                  </div>

                  <div style={{ maxWidth: '460px', width: '100%' }}>
                    <EditableText
                      value={selectedCard.question}
                      label="title"
                      isEditing={editingField === 'title'}
                      onStartEdit={() => setEditingField('title')}
                      onCancel={() => setEditingField(null)}
                      onSave={(next) => handleSaveField('title', next)}
                      maxLength={120}
                      containerStyle={{ width: '100%' }}
                      renderDisplay={(val) => (
                        <h2
                          style={{
                            margin: 0,
                            fontSize: 'clamp(18px, 2.6vw, 22px)',
                            fontWeight: 700,
                            letterSpacing: '-0.02em',
                            color: '#0F172A',
                          }}
                        >
                          {val}
                        </h2>
                      )}
                    />
                    <EditableText
                      value={selectedCard.subheader}
                      label="subtitle"
                      isEditing={editingField === 'subtitle'}
                      onStartEdit={() => setEditingField('subtitle')}
                      onCancel={() => setEditingField(null)}
                      onSave={(next) => handleSaveField('subtitle', next)}
                      maxLength={200}
                      containerStyle={{ width: '100%', marginTop: '8px' }}
                      renderDisplay={(val) => (
                        <p
                          style={{
                            margin: 0,
                            fontSize: 'clamp(13px, 1.8vw, 14.5px)',
                            fontWeight: 600,
                            lineHeight: 1.4,
                            color: '#1E293B',
                          }}
                        >
                          {val}
                        </p>
                      )}
                    />
                    <EditableText
                      value={selectedCard.body}
                      label="body"
                      isEditing={editingField === 'body'}
                      onStartEdit={() => setEditingField('body')}
                      onCancel={() => setEditingField(null)}
                      onSave={(next) => handleSaveField('body', next)}
                      multiline
                      maxLength={2000}
                      containerStyle={{ width: '100%', marginTop: '8px' }}
                      renderDisplay={(val) => (
                        <p
                          style={{
                            margin: 0,
                            fontSize: 'clamp(12px, 1.6vw, 13.5px)',
                            lineHeight: 1.5,
                            color: '#475569',
                          }}
                        >
                          {val}
                        </p>
                      )}
                    />
                  </div>

                  <div
                    style={{
                      display: 'inline-flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      backgroundColor: '#F1F5F9',
                      color: '#475569',
                      maxWidth: '100%',
                    }}
                  >
                    <EditableText
                      value={selectedCard.wLabel}
                      label="chip label"
                      isEditing={editingField === 'chipLabel'}
                      onStartEdit={() => setEditingField('chipLabel')}
                      onCancel={() => setEditingField(null)}
                      onSave={(next) => handleSaveField('chipLabel', next)}
                      maxLength={40}
                      renderDisplay={(val) => <span>{val}</span>}
                    />
                    <span aria-hidden="true">·</span>
                    <EditableText
                      value={selectedCard.product}
                      label="app name"
                      isEditing={editingField === 'appName'}
                      onStartEdit={() => setEditingField('appName')}
                      onCancel={() => setEditingField(null)}
                      onSave={(next) => handleSaveField('appName', next)}
                      maxLength={64}
                      allowEmpty={false}
                      renderDisplay={(val) => <span>{val}</span>}
                    />
                  </div>

                  {pendingFaceFile && (
                    <FaceAvatarEditor
                      file={pendingFaceFile}
                      faceNumber={pipValue}
                      isUploading={isUploadingFace}
                      onCancel={() => setPendingFaceFile(null)}
                      onConfirm={handleUploadCroppedFace}
                    />
                  )}
                </article>
              );
            })()}
            </div>
          </div>
        )}

        {/* 3D Die Stage */}
        {(stageState === 'die' || stageState === 'rolling') && (
          <div
            ref={dieContainerRef}
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            <DieStage
              ref={dieRef}
              mode={resolvedMode}
              autoSpin={stageState === 'die'}
              isRolling={isRollAnimating}
              speed={speed}
              cards={cards}
              onDieClick={handleOpenFromDie}
              onRollComplete={handleRollComplete}
            />
          </div>
        )}

        {/* Shared Roll / Roll again slot so both sit at the exact same Y */}
        <div
          data-role="stage-controls"
          style={{
            height: '52px',
            marginTop: 'clamp(12px, 2vh, 20px)',
            marginBottom: 'clamp(12px, 2vh, 20px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            flexShrink: 0,
          }}
        >
          {stageState === 'unrolled' && (
            <>
              <AppleButton
                variant="primary"
                size="md"
                label=""
                ariaLabel="Delete saved InfoDice and return to game menu"
                leadingIcon={<RestartIcon />}
                disabled={isRestarting}
                style={{ paddingLeft: '14px', paddingRight: '14px', gap: 0 }}
                onClick={() => setShowRestartConfirm(true)}
              />
              <AppleButton
                ref={actionBtnRef}
                variant="primary"
                size="md"
                label="Roll"
                ariaLabel="Wrap into 3D Die and roll"
                leadingIcon={<DiceIcon />}
                onClick={startWrapToDie}
              />
            </>
          )}
          {(stageState === 'die' || stageState === 'rolling') && (
            <>
              <AppleButton
                variant="primary"
                size="md"
                label=""
                ariaLabel="Delete saved InfoDice and return to game menu"
                leadingIcon={<RestartIcon />}
                disabled={isRestarting}
                style={{ paddingLeft: '14px', paddingRight: '14px', gap: 0 }}
                onClick={() => setShowRestartConfirm(true)}
              />
              <AppleButton
                ref={rollAgainRef}
                variant="primary"
                size="md"
                label="Roll again"
                ariaLabel="Roll the die again"
                leadingIcon={<DiceIcon />}
                disabled={isRollAnimating}
                onClick={triggerRoll}
              />
            </>
          )}
        </div>
      </main>

      {showRestartConfirm && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="infodice-restart-title"
          aria-describedby="infodice-restart-desc"
          onClick={() => {
            if (!isRestarting) setShowRestartConfirm(false);
          }}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 50,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '340px',
              borderRadius: '16px',
              backgroundColor: '#FFFFFF',
              color: '#0F172A',
              border: '1.5px solid rgba(15, 23, 42, 0.14)',
              boxShadow: '0 20px 44px rgba(0, 0, 0, 0.32)',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                margin: '0 auto',
                borderRadius: '9999px',
                backgroundColor: '#FEF2F2',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RestartIcon />
            </div>
            <h3
              id="infodice-restart-title"
              style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: 700,
                color: '#0F172A',
              }}
            >
              Delete customisation?
            </h3>
            <p
              id="infodice-restart-desc"
              style={{
                margin: 0,
                fontSize: '13px',
                lineHeight: 1.45,
                color: '#475569',
              }}
            >
              This will delete your saved text and custom dice face images and
              return to the game menu.
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '4px',
              }}
            >
              <button
                type="button"
                disabled={isRestarting}
                onClick={() => setShowRestartConfirm(false)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid rgba(15, 23, 42, 0.16)',
                  backgroundColor: '#F8FAFC',
                  color: '#334155',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: isRestarting ? 'not-allowed' : 'pointer',
                }}
              >
                No
              </button>
              <button
                type="button"
                disabled={isRestarting}
                onClick={() => void handleRestart()}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isRestarting ? '#FCA5A5' : '#DC2626',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: isRestarting ? 'wait' : 'pointer',
                }}
              >
                {isRestarting ? 'Deleting...' : 'Yes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfoDice;
