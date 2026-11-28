import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { appleTheme, Button as AppleButton } from '../../themes/apple';
import { playSound } from '../../Sound';
import { PokerDice } from './PokerDice';
import {
  evaluatePokerDiceHand,
  POKER_FACE_BY_ID,
  type PokerHandResult,
} from './handEvaluator';
import type { CubeFaceId, PokerDiceHandle } from './types';

export interface PokerDiceGameProps {
  /** Return to the rules splash screen. */
  onShowRules: () => void;
  /** Exit Poker Dice completely (e.g. Home button). */
  onExit?: () => void;
  /** Notifies parent when the top HomeBtn should appear keyboard-focused. */
  onHomeFocusChange?: (focused: boolean) => void;
}

const DICE_COUNT = 5;
const MAX_ROLLS = 3;

const INITIAL_FACES: CubeFaceId[] = ['front', 'right', 'top', 'left', 'bottom'];

/**
 * Playable Five-Die Poker Dice Game Board
 *
 * Uses five real 3D vector PokerDice MovieClips driven by GSAP timelines.
 * Players get up to three rolls per round, locking any dice between rolls to
 * assemble the highest-ranking poker hand.
 */
export function PokerDiceGame({
  onShowRules,
  onExit,
  onHomeFocusChange,
}: PokerDiceGameProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const isLeavingRef = useRef(false);
  const diceRefs = useRef<Array<PokerDiceHandle | null>>([null, null, null, null, null]);
  const slotRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null, null, null]);
  const pendingTimersRef = useRef<number[]>([]);

  const [faces, setFaces] = useState<CubeFaceId[]>(INITIAL_FACES);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [rollCount, setRollCount] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [roundComplete, setRoundComplete] = useState(false);
  const [roundNumber, setRoundNumber] = useState(1);
  const [totalScore, setTotalScore] = useState(0);
  const [bestHand, setBestHand] = useState<PokerHandResult | null>(null);

  const facesRef = useRef<CubeFaceId[]>(faces);
  facesRef.current = faces;

  const clearPendingTimers = useCallback(() => {
    pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
    pendingTimersRef.current = [];
  }, []);

  // Ensure HomeBtn is not stuck highlighted on mount
  useEffect(() => {
    onHomeFocusChange?.(false);
    return () => {
      clearPendingTimers();
    };
  }, [clearPendingTimers, onHomeFocusChange]);

  // GSAP board entrance
  useEffect(() => {
    if (!boardRef.current) {
      return;
    }
    const tween = gsap.fromTo(
      boardRef.current,
      { opacity: 0, scale: 0.94, y: 12 },
      { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' },
    );
    return () => {
      tween.kill();
    };
  }, []);

  const currentHand: PokerHandResult | null = useMemo(() => {
    if (rollCount === 0) {
      return null;
    }
    const pokerFaces = faces.map((id) => POKER_FACE_BY_ID[id]);
    return evaluatePokerDiceHand(pokerFaces);
  }, [faces, rollCount]);

  // Pop-in animation whenever the evaluated hand settles
  useEffect(() => {
    if (!isRolling && currentHand && bannerRef.current) {
      gsap.fromTo(
        bannerRef.current,
        { scale: 0.92, opacity: 0.4 },
        { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.6)', clearProps: 'transform' },
      );
    }
  }, [isRolling, currentHand?.label, roundComplete]);

  const finishRound = useCallback(
    (finalFaces: CubeFaceId[]) => {
      const result = evaluatePokerDiceHand(finalFaces.map((id) => POKER_FACE_BY_ID[id]));
      setRoundComplete(true);
      setTotalScore((prev) => prev + result.points);
      setBestHand((prev) => {
        if (!prev || result.points > prev.points) {
          return result;
        }
        return prev;
      });
      if (result.tier >= 4) {
        playSound('pickups/coin-01', { volume: 0.4 });
      }
    },
    [],
  );

  const executeRoll = useCallback(
    (nextHeld: boolean[], nextRollNumber: number) => {
      clearPendingTimers();
      setIsRolling(true);
      playSound('ui/hover-01', { volume: 0.25 });

      const nextFaces: CubeFaceId[] = [...facesRef.current];
      let maxFinishMs = 0;
      let rolledAny = false;

      for (let i = 0; i < DICE_COUNT; i += 1) {
        if (nextHeld[i]) {
          continue;
        }
        rolledAny = true;
        const delayMs = i * 55;
        const durationSec = 0.85 + (i % 3) * 0.1;
        const finishMs = delayMs + durationSec * 1000;
        if (finishMs > maxFinishMs) {
          maxFinishMs = finishMs;
        }

        const timerId = window.setTimeout(() => {
          const handle = diceRefs.current[i];
          if (handle) {
            const landedFace = handle.roll({ duration: durationSec, spins: 2 });
            nextFaces[i] = landedFace;
          }
        }, delayMs);
        pendingTimersRef.current.push(timerId);
      }

      if (!rolledAny) {
        setIsRolling(false);
        finishRound(nextFaces);
        return;
      }

      const settleTimer = window.setTimeout(() => {
        setFaces([...nextFaces]);
        setRollCount(nextRollNumber);
        setIsRolling(false);
        if (nextRollNumber >= MAX_ROLLS) {
          finishRound(nextFaces);
        }
      }, maxFinishMs + 60);

      pendingTimersRef.current.push(settleTimer);
    },
    [clearPendingTimers, finishRound],
  );

  // Deal initial roll automatically when entering the table
  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      executeRoll([false, false, false, false, false], 1);
    }, 180);
    return () => window.clearTimeout(startTimer);
  }, [executeRoll]);

  const handleToggleHold = useCallback(
    (index: number) => {
      if (isRolling || roundComplete || rollCount === 0 || rollCount >= MAX_ROLLS) {
        return;
      }

      setHeld((prev) => {
        const next = [...prev];
        next[index] = !next[index];

        const slot = slotRefs.current[index];
        if (slot) {
          gsap.fromTo(
            slot,
            { scale: next[index] ? 0.94 : 1.04 },
            { scale: 1, duration: 0.24, ease: 'back.out(2)' },
          );
        }
        playSound('ui/hover-01', { volume: 0.2 });
        return next;
      });
    },
    [isRolling, rollCount, roundComplete],
  );

  const handleRollAction = useCallback(() => {
    if (isRolling) {
      return;
    }

    if (roundComplete) {
      // Start a fresh round
      const resetHeld = [false, false, false, false, false];
      setHeld(resetHeld);
      setRoundComplete(false);
      setRollCount(0);
      setRoundNumber((prev) => prev + 1);
      executeRoll(resetHeld, 1);
      return;
    }

    const allHeld = held.every(Boolean);
    if (allHeld) {
      finishRound(facesRef.current);
      return;
    }

    executeRoll(held, rollCount + 1);
  }, [executeRoll, finishRound, held, isRolling, rollCount, roundComplete]);

  const handleStand = useCallback(() => {
    if (isRolling || roundComplete || rollCount === 0) {
      return;
    }
    finishRound(facesRef.current);
  }, [finishRound, isRolling, rollCount, roundComplete]);

  const handleReturnToRules = useCallback(() => {
    if (isLeavingRef.current) {
      return;
    }
    isLeavingRef.current = true;
    clearPendingTimers();

    if (!boardRef.current) {
      onShowRules();
      return;
    }

    gsap.to(boardRef.current, {
      opacity: 0,
      scale: 0.94,
      y: 12,
      duration: 0.35,
      ease: 'power3.in',
      onComplete: onShowRules,
    });
  }, [clearPendingTimers, onShowRules]);

  // Keyboard shortcuts: 1-5 toggle hold, Space/Enter rolls or starts next round, Escape -> Rules
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '5') {
        event.preventDefault();
        handleToggleHold(Number(event.key) - 1);
        return;
      }

      switch (event.key) {
        case ' ':
        case 'Enter':
          event.preventDefault();
          handleRollAction();
          break;
        case 'Escape':
          event.preventDefault();
          handleReturnToRules();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleReturnToRules, handleRollAction, handleToggleHold, onExit]);

  const rollsRemaining = Math.max(0, MAX_ROLLS - rollCount);
  const allHeld = held.every(Boolean);
  const canHold = !isRolling && !roundComplete && rollCount > 0 && rollCount < MAX_ROLLS;

  const primaryLabel = roundComplete
    ? 'Play Again'
    : allHeld
      ? 'Score Hand'
      : isRolling
        ? 'Rolling...'
        : `Roll (${rollsRemaining} left)`;

  const matchingSet = useMemo(
    () => new Set(currentHand?.matchingIndices ?? []),
    [currentHand],
  );

  return (
    <div
      ref={boardRef}
      role="region"
      aria-label="Poker Dice Game Table"
      style={{
        flex: 1,
        width: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px clamp(12px, 3vw, 28px) 32px',
        boxSizing: 'border-box',
        fontFamily: appleTheme.typography.fontFamily,
        color: '#FFFFFF',
        gap: '12px',
      }}
    >
      {/* Compact Top HUD Strip */}
      <div
        style={{
          width: 'min(740px, 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          padding: '10px 16px',
          borderRadius: appleTheme.radii.pill,
          border: '1px solid rgba(255, 255, 255, 0.16)',
          background: 'rgba(24, 24, 28, 0.72)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: appleTheme.typography.weights.bold,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.65)',
            }}
          >
            Round {roundNumber}
          </span>
          <div
            aria-label={`Roll ${rollCount} of ${MAX_ROLLS}`}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background:
                    step <= rollCount
                      ? appleTheme.palette.primary
                      : 'rgba(255, 255, 255, 0.2)',
                  boxShadow:
                    step <= rollCount ? '0 0 8px rgba(252, 255, 32, 0.55)' : 'none',
                }}
              />
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontFamily: appleTheme.typography.monoFontFamily,
            fontSize: '12px',
          }}
        >
          <span>
            <span style={{ color: 'rgba(255, 255, 255, 0.55)' }}>SCORE </span>
            <strong style={{ color: appleTheme.palette.primary }}>{totalScore}</strong>
          </span>
          {bestHand && (
            <span style={{ color: 'rgba(255, 255, 255, 0.78)' }}>
              BEST: {bestHand.label}
            </span>
          )}
        </div>
      </div>

      {/* Central Five-Die Tray + Live Hand Readout */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          width: 'min(820px, 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(8px, 1.8vw, 16px)',
          }}
        >
          {Array.from({ length: DICE_COUNT }).map((_, index) => {
            const isHeld = held[index];
            const faceValue = POKER_FACE_BY_ID[faces[index]];
            const isPartOfHand = !isRolling && currentHand !== null && matchingSet.has(index);

            return (
              <button
                key={index}
                ref={(el) => {
                  slotRefs.current[index] = el;
                }}
                type="button"
                disabled={!canHold}
                onClick={() => handleToggleHold(index)}
                aria-pressed={isHeld}
                aria-label={`Die ${index + 1}, showing ${faceValue}${isHeld ? ', held' : ''}`}
                style={{
                  position: 'relative',
                  width: 'clamp(88px, 16vw, 142px)',
                  padding: '8px 6px 10px',
                  borderRadius: appleTheme.radii.lg,
                  border: isHeld
                    ? `2px solid ${appleTheme.palette.primary}`
                    : isPartOfHand && roundComplete
                      ? '1.5px solid rgba(252, 255, 32, 0.55)'
                      : '1.5px solid rgba(255, 255, 255, 0.14)',
                  background: isHeld
                    ? 'rgba(252, 255, 32, 0.1)'
                    : 'rgba(255, 255, 255, 0.04)',
                  boxShadow: isHeld ? '0 0 18px rgba(252, 255, 32, 0.18)' : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: canHold ? 'pointer' : 'default',
                  color: '#FFFFFF',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    width: 'clamp(74px, 13.5vw, 118px)',
                    height: 'clamp(74px, 13.5vw, 118px)',
                    pointerEvents: 'none',
                  }}
                >
                  <PokerDice
                    ref={(handle) => {
                      diceRefs.current[index] = handle;
                    }}
                    size="100%"
                    width="100%"
                    height="100%"
                    autoSpin={false}
                    interactive={false}
                    showControls={false}
                  />
                </div>

                <span
                  style={{
                    minWidth: '58px',
                    padding: '3px 10px',
                    borderRadius: appleTheme.radii.pill,
                    fontSize: '11px',
                    fontWeight: appleTheme.typography.weights.bold,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    background: isHeld
                      ? appleTheme.palette.primary
                      : 'rgba(255, 255, 255, 0.08)',
                    color: isHeld ? appleTheme.palette.textPrimary : 'rgba(255, 255, 255, 0.65)',
                  }}
                >
                  {isHeld ? 'Held' : canHold ? `Hold ${index + 1}` : String(faceValue)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Hand Evaluation Readout */}
        <div
          ref={bannerRef}
          aria-live="polite"
          style={{
            minHeight: '42px',
            padding: '8px 18px',
            borderRadius: appleTheme.radii.pill,
            border: roundComplete
              ? `1.5px solid ${appleTheme.palette.primary}`
              : '1px solid rgba(255, 255, 255, 0.14)',
            background: roundComplete
              ? 'rgba(252, 255, 32, 0.14)'
              : 'rgba(255, 255, 255, 0.05)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: 'clamp(13px, 2vw, 15px)',
            fontWeight: appleTheme.typography.weights.bold,
            letterSpacing: '-0.01em',
          }}
        >
          {isRolling ? (
            <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Rolling dice...</span>
          ) : currentHand ? (
            <>
              <span style={{ color: roundComplete ? appleTheme.palette.primary : '#FFFFFF' }}>
                {currentHand.label}
              </span>
              <span
                style={{
                  fontFamily: appleTheme.typography.monoFontFamily,
                  fontSize: '12px',
                  color: appleTheme.palette.primary,
                }}
              >
                +{currentHand.points} pts
              </span>
            </>
          ) : (
            <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Ready to roll</span>
          )}
        </div>

        {canHold && (
          <p
            style={{
              margin: 0,
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.55)',
              textAlign: 'center',
            }}
          >
            Click any die (or press 1–5) to hold it before rolling again.
          </p>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <AppleButton
          variant="outline"
          size="md"
          label="Rules"
          style={{
            background: 'transparent',
            border: '1.5px solid rgba(255, 255, 255, 0.28)',
            color: 'rgba(255, 255, 255, 0.78)',
            boxShadow: 'none',
          }}
          onClick={handleReturnToRules}
        />

        {canHold && (
          <AppleButton
            variant="outline"
            size="md"
            label="Stand"
            style={{
              background: 'transparent',
              border: '1.5px solid rgba(255, 255, 255, 0.35)',
              color: 'rgba(255, 255, 255, 0.9)',
              boxShadow: 'none',
            }}
            onClick={handleStand}
          />
        )}

        <AppleButton
          variant="primary"
          size="md"
          label={primaryLabel}
          disabled={isRolling}
          onClick={handleRollAction}
        />
      </div>
    </div>
  );
}

export default PokerDiceGame;
