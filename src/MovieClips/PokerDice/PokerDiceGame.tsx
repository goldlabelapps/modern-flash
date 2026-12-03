import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { appleTheme, Button as AppleButton } from '../../themes/apple';
import { playSound } from '../../Sound';
import { ConfettiBurst } from './ConfettiBurst';
import { KnockoutBar } from './KnockoutBar';
import { PokerDice } from './PokerDice';
import { PokerDiceLogo } from './PokerDiceLogo';
import { PokerFeltBackground } from './PokerFeltBackground';
import { ShowdownBanner } from './ShowdownBanner';
import {
  comparePokerHands,
  evaluateComputerHold,
  evaluatePokerDiceHand,
  POKER_FACE_BY_ID,
  type PokerHandResult,
} from './handEvaluator';
import type { CubeFaceId, PokerDiceHandle } from './types';

export interface PokerDiceGameProps {
  /** Return to the rules splash screen if needed. */
  onShowRules?: () => void;
  /** Exit Poker Dice completely (e.g. Home button). */
  onExit?: () => void;
  /** Exit the game back to the splash screen and reset all game data. */
  onExitToSplash?: () => void;
  /** Notifies parent when the top HomeBtn should appear keyboard-focused. */
  onHomeFocusChange?: (focused: boolean) => void;
}

const DICE_COUNT = 5;
const MAX_ROLLS = 3;
const KNOCKOUT_THRESHOLD = 2;

const INITIAL_P1_FACES: CubeFaceId[] = ['front', 'right', 'top', 'left', 'bottom'];
const INITIAL_P2_FACES: CubeFaceId[] = ['top', 'left', 'front', 'bottom', 'right'];

type TurnStage =
  | 'p1-ready'
  | 'p1-rolling'
  | 'p2-roll1'
  | 'p1-decision'
  | 'p2-thinking'
  | 'p2-rolling'
  | 'showdown';

/**
 * Head-to-Head Alternating Turn Poker Dice Arena
 *
 * Alternating flow: Player takes a turn, then Computer, then Player until complete.
 * 10 3D dice across 2 vertical columns.
 * Zero explain text. Dynamic celebration and loser vector banners with full audio.
 */
export function PokerDiceGame({
  onShowRules,
  onExit,
  onExitToSplash,
  onHomeFocusChange,
}: PokerDiceGameProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const pendingTimersRef = useRef<number[]>([]);

  // 10 Dice handles (5 for P1, 5 for P2)
  const p1DiceRefs = useRef<Array<PokerDiceHandle | null>>([null, null, null, null, null]);
  const p2DiceRefs = useRef<Array<PokerDiceHandle | null>>([null, null, null, null, null]);
  const p1SlotRefs = useRef<Array<HTMLButtonElement | null>>([null, null, null, null, null]);
  const p2SlotRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null, null]);
  const rollBtnRef = useRef<HTMLDivElement | null>(null);

  // Turn state
  const [stage, setStage] = useState<TurnStage>('p1-ready');
  const [roundNumber, setRoundNumber] = useState(1);
  const [p1Wins, setP1Wins] = useState(0);
  const [p2Wins, setP2Wins] = useState(0);
  const [roundWinner, setRoundWinner] = useState<'p1' | 'p2' | 'tie' | null>(null);

  // Street Fighter Tug-of-War Momentum (-3 to +3)
  const [momentum, setMomentum] = useState(0);
  const [isKnockout, setIsKnockout] = useState(false);
  const [matchWinner, setMatchWinner] = useState<'p1' | 'p2' | null>(null);

  const momentumRef = useRef(momentum);
  momentumRef.current = momentum;

  // Player 1 state
  const [p1Faces, setP1Faces] = useState<CubeFaceId[]>(INITIAL_P1_FACES);
  const [p1Held, setP1Held] = useState<boolean[]>([false, false, false, false, false]);
  const [p1Rolls, setP1Rolls] = useState(0);
  const [p1Stood, setP1Stood] = useState(false);

  // Player 2 (Computer) state
  const [p2Faces, setP2Faces] = useState<CubeFaceId[]>(INITIAL_P2_FACES);
  const [p2Held, setP2Held] = useState<boolean[]>([false, false, false, false, false]);
  const [p2Rolls, setP2Rolls] = useState(0);
  const [p2Stood, setP2Stood] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'exit' | 'stand' | 'roll'>('roll');
  const [selectedDieIndex, setSelectedDieIndex] = useState<number | null>(null);
  const exitBtnRef = useRef<HTMLButtonElement | null>(null);
  const standBtnRef = useRef<HTMLButtonElement | null>(null);
  const rollButtonRef = useRef<HTMLButtonElement | null>(null);

  const p1FacesRef = useRef(p1Faces);
  p1FacesRef.current = p1Faces;

  const p2FacesRef = useRef(p2Faces);
  p2FacesRef.current = p2Faces;

  const p1RollsRef = useRef(p1Rolls);
  p1RollsRef.current = p1Rolls;

  const p2RollsRef = useRef(p2Rolls);
  p2RollsRef.current = p2Rolls;

  const p1StoodRef = useRef(p1Stood);
  p1StoodRef.current = p1Stood;

  const p2StoodRef = useRef(p2Stood);
  p2StoodRef.current = p2Stood;

  const clearPendingTimers = useCallback(() => {
    pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
    pendingTimersRef.current = [];
  }, []);

  useEffect(() => {
    onHomeFocusChange?.(false);
    return () => {
      clearPendingTimers();
    };
  }, [clearPendingTimers, onHomeFocusChange]);

  // Button throb animation when waiting for user interaction
  useEffect(() => {
    if (!rollBtnRef.current) return;

    if (stage === 'p1-ready' || stage === 'p1-decision') {
      const tween = gsap.to(rollBtnRef.current, {
        scale: 1.08,
        duration: 0.65,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      return () => {
        tween.kill();
        if (rollBtnRef.current) {
          gsap.set(rollBtnRef.current, { scale: 1 });
        }
      };
    }
  }, [stage]);

  // Evaluated hands
  const p1Hand: PokerHandResult | null = useMemo(() => {
    if (p1Rolls === 0) return null;
    return evaluatePokerDiceHand(p1Faces.map((id) => POKER_FACE_BY_ID[id]));
  }, [p1Faces, p1Rolls]);

  const p2Hand: PokerHandResult | null = useMemo(() => {
    if (p2Rolls === 0) return null;
    return evaluatePokerDiceHand(p2Faces.map((id) => POKER_FACE_BY_ID[id]));
  }, [p2Faces, p2Rolls]);

  /**
   * Core roll runner with tumble audio
   */
  const executeRoll = useCallback(
    (
      player: 'p1' | 'p2',
      heldMask: boolean[],
      rollNumber: number,
      onFinished: (landedFaces: CubeFaceId[]) => void,
    ) => {
      clearPendingTimers();
      playSound('ui/hover-01', { volume: 0.28 });

      const currentFaces = player === 'p1' ? [...p1FacesRef.current] : [...p2FacesRef.current];
      const targetRefs = player === 'p1' ? p1DiceRefs.current : p2DiceRefs.current;
      const nextFaces = [...currentFaces];

      let maxFinishMs = 0;
      let rolledAny = false;

      for (let i = 0; i < DICE_COUNT; i += 1) {
        if (heldMask[i]) {
          continue;
        }
        rolledAny = true;
        const delayMs = i * 40;
        const durationSec = 0.72 + (i % 3) * 0.08;
        const finishMs = delayMs + durationSec * 1000;
        if (finishMs > maxFinishMs) {
          maxFinishMs = finishMs;
        }

        const timerId = window.setTimeout(() => {
          const handle = targetRefs[i];
          if (handle) {
            // Once rolled, dice land squarely face up
            const landed = handle.roll({
              duration: durationSec,
              spins: 2,
              tilt: { rx: 0, ry: 0, rz: 0 },
            });
            nextFaces[i] = landed;
          }
        }, delayMs);
        pendingTimersRef.current.push(timerId);
      }

      if (!rolledAny) {
        onFinished(nextFaces);
        return;
      }

      const settleTimer = window.setTimeout(() => {
        if (player === 'p1') {
          p1RollsRef.current = rollNumber;
          setP1Faces([...nextFaces]);
          setP1Rolls(rollNumber);
        } else {
          p2RollsRef.current = rollNumber;
          setP2Faces([...nextFaces]);
          setP2Rolls(rollNumber);
        }
        onFinished(nextFaces);
      }, maxFinishMs + 50);

      pendingTimersRef.current.push(settleTimer);
    },
    [clearPendingTimers],
  );

  /**
   * Finalises the showdown: compares hands, updates tug-of-war momentum,
   * triggers audio fanfare and outcome graphics.
   */
  const resolveShowdown = useCallback(
    (finalP1: CubeFaceId[], finalP2: CubeFaceId[]) => {
      const eval1 = evaluatePokerDiceHand(finalP1.map((id) => POKER_FACE_BY_ID[id]));
      const eval2 = evaluatePokerDiceHand(finalP2.map((id) => POKER_FACE_BY_ID[id]));
      const diff = comparePokerHands(eval1, eval2);

      let winner: 'p1' | 'p2' | 'tie';
      const currentMom = momentumRef.current;

      if (diff > 0) {
        winner = 'p1';
        setP1Wins((w) => w + 1);
        const nextMom = Math.min(KNOCKOUT_THRESHOLD, currentMom + 1);
        setMomentum(nextMom);

        // Auto-select all dice contributing to Player 1's winning hand
        setP1Held((prev) => {
          const next = [...prev];
          eval1.matchingIndices.forEach((idx) => {
            next[idx] = true;
          });
          return next;
        });

        // Micro-bounce the winning dice for tactile celebration feedback
        eval1.matchingIndices.forEach((idx) => {
          const slot = p1SlotRefs.current[idx];
          if (slot) {
            gsap.fromTo(
              slot,
              { scale: 0.94 },
              { scale: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' },
            );
          }
        });

        if (nextMom >= KNOCKOUT_THRESHOLD) {
          // Knockout achieved by Player 1
          setIsKnockout(true);
          setMatchWinner('p1');
          playSound('explosions/arcade-01', { volume: 0.5 });
          window.setTimeout(() => {
            playSound('jingles/win', { volume: 0.5 });
            playSound('arcade/kerching-01', { volume: 0.45 });
          }, 350);
        } else {
          playSound('impact/punch-01', { volume: 0.4 });
          window.setTimeout(() => {
            playSound('pickups/coin-01', { volume: 0.4 });
          }, 200);
        }
      } else if (diff < 0) {
        winner = 'p2';
        setP2Wins((w) => w + 1);
        const nextMom = Math.max(-KNOCKOUT_THRESHOLD, currentMom - 1);
        setMomentum(nextMom);

        // Auto-select all dice contributing to Computer's winning hand
        setP2Held((prev) => {
          const next = [...prev];
          eval2.matchingIndices.forEach((idx) => {
            next[idx] = true;
          });
          return next;
        });

        // Micro-bounce Computer's winning dice
        eval2.matchingIndices.forEach((idx) => {
          const slot = p2SlotRefs.current[idx];
          if (slot) {
            gsap.fromTo(
              slot,
              { scale: 0.94 },
              { scale: 1, duration: 0.35, ease: 'back.out(2)', clearProps: 'transform' },
            );
          }
        });

        if (nextMom <= -KNOCKOUT_THRESHOLD) {
          // Knockout achieved by Computer
          setIsKnockout(true);
          setMatchWinner('p2');
          playSound('explosions/arcade-01', { volume: 0.5 });
          window.setTimeout(() => {
            playSound('jingles/gameover', { volume: 0.5 });
            playSound('impact/hurt-01', { volume: 0.4 });
          }, 350);
        } else {
          playSound('impact/punch-01', { volume: 0.4 });
          window.setTimeout(() => {
            playSound('ui/hover-01', { volume: 0.3 });
          }, 200);
        }
      } else {
        winner = 'tie';
        playSound('ui/confirm-01', { volume: 0.4 });
        setP1Held((prev) => {
          const next = [...prev];
          eval1.matchingIndices.forEach((idx) => {
            next[idx] = true;
          });
          return next;
        });
        setP2Held((prev) => {
          const next = [...prev];
          eval2.matchingIndices.forEach((idx) => {
            next[idx] = true;
          });
          return next;
        });
      }

      setRoundWinner(winner);
      setStage('showdown');
    },
    [],
  );

  /**
   * Executes Computer's turn in the alternating cycle.
   */
  const runComputerTurn = useCallback(() => {
    const currentP2Rolls = p2RollsRef.current;
    const playerDone = p1StoodRef.current || p1RollsRef.current >= MAX_ROLLS;
    const computerDone = p2StoodRef.current || currentP2Rolls >= MAX_ROLLS;

    if (computerDone) {
      if (playerDone) {
        resolveShowdown(p1FacesRef.current, p2FacesRef.current);
      } else {
        setStage('p1-decision');
      }
      return;
    }

    setStage('p2-thinking');
    playSound('arcade/beep-01', { volume: 0.2 });

    const thinkTimer = window.setTimeout(() => {
      const currentVals = p2FacesRef.current.map((id) => POKER_FACE_BY_ID[id]);
      const computerHolds = evaluateComputerHold(currentVals);
      setP2Held(computerHolds);

      // If computer locks all 5 (pat hand), it stands immediately
      if (computerHolds.every(Boolean)) {
        setP2Stood(true);
        p2StoodRef.current = true;
        playSound('ui/confirm-01', { volume: 0.3 });

        if (p1StoodRef.current || p1RollsRef.current >= MAX_ROLLS) {
          resolveShowdown(p1FacesRef.current, p2FacesRef.current);
        } else {
          setStage('p1-decision');
        }
        return;
      }

      // Roll unheld dice
      setStage('p2-rolling');
      executeRoll('p2', computerHolds, currentP2Rolls + 1, (newFaces) => {
        const nextP2RollCount = currentP2Rolls + 1;
        p2RollsRef.current = nextP2RollCount;
        const pDone = p1StoodRef.current || p1RollsRef.current >= MAX_ROLLS;
        const cDone =
          p2StoodRef.current || nextP2RollCount >= MAX_ROLLS || computerHolds.every(Boolean);

        if (pDone && cDone) {
          resolveShowdown(p1FacesRef.current, newFaces);
        } else if (pDone) {
          // Player is already finished, Computer finishes remaining rolls
          runComputerTurn();
        } else {
          // Alternates back to Player 1 for next decision!
          setStage('p1-decision');
        }
      });
    }, 650);

    pendingTimersRef.current.push(thinkTimer);
  }, [executeRoll, resolveShowdown]);

  /**
   * Alternating Turn Coordinator: Advances from Player 1 to Computer.
   */
  const passTurnToComputer = useCallback(() => {
    const playerDone = p1StoodRef.current || p1RollsRef.current >= MAX_ROLLS;
    const computerDone = p2StoodRef.current || p2RollsRef.current >= MAX_ROLLS;

    if (playerDone && computerDone) {
      resolveShowdown(p1FacesRef.current, p2FacesRef.current);
      return;
    }

    runComputerTurn();
  }, [resolveShowdown, runComputerTurn]);

  /**
   * Starts a brand new round with opening jingle and waits for user interaction.
   */
  const startNewRound = useCallback(() => {
    clearPendingTimers();
    setRoundWinner(null);
    setP1Held([false, false, false, false, false]);
    setP2Held([false, false, false, false, false]);
    setP1Rolls(0);
    setP2Rolls(0);
    p1RollsRef.current = 0;
    p2RollsRef.current = 0;
    setP1Stood(false);
    setP2Stood(false);
    p1StoodRef.current = false;
    p2StoodRef.current = false;

    // Game start sound fanfare
    playSound('jingles/start', { volume: 0.45 });

    // Set starting faces for all 10 dice
    const ALL_FACES: CubeFaceId[] = ['front', 'back', 'right', 'left', 'top', 'bottom'];
    const randomFace = () => ALL_FACES[Math.floor(Math.random() * ALL_FACES.length)];
    const newP1 = Array.from({ length: DICE_COUNT }, () => randomFace());
    const newP2 = Array.from({ length: DICE_COUNT }, () => randomFace());
    setP1Faces(newP1);
    setP2Faces(newP2);
    p1FacesRef.current = newP1;
    p2FacesRef.current = newP2;

    // Wait for player to click Roll
    setStage('p1-ready');
  }, [clearPendingTimers]);

  /**
   * Handles user clicking Roll to initiate the round.
   */
  const handleInitialDeal = useCallback(() => {
    if (stage !== 'p1-ready') return;

    setStage('p1-rolling');
    executeRoll('p1', [false, false, false, false, false], 1, () => {
      // Turn passes to Computer Roll 1
      setStage('p2-roll1');
      const dealTimer2 = window.setTimeout(() => {
        executeRoll('p2', [false, false, false, false, false], 1, () => {
          // Turn passes back to Player 1 for Decision (Roll 2)
          setStage('p1-decision');
        });
      }, 300);
      pendingTimersRef.current.push(dealTimer2);
    });
  }, [executeRoll, stage]);

  // Initial deal on mount & gentle table fade-in
  useEffect(() => {
    startNewRound();
    if (boardRef.current) {
      gsap.fromTo(
        boardRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: 'power2.out', clearProps: 'opacity' },
      );
    }
    return () => {
      clearPendingTimers();
    };
  }, [clearPendingTimers, startNewRound]);

  // Player 1 toggles hold on one of their dice
  const handleToggleHold = useCallback(
    (index: number) => {
      if (stage !== 'p1-decision') return;

      setP1Held((prev) => {
        const next = [...prev];
        next[index] = !next[index];

        const slot = p1SlotRefs.current[index];
        if (slot) {
          gsap.fromTo(
            slot,
            { scale: next[index] ? 0.94 : 1.05 },
            { scale: 1, duration: 0.2, ease: 'back.out(2)' },
          );
        }
        playSound(next[index] ? 'ui/toggle-on' : 'ui/toggle-off', { volume: 0.22 });
        return next;
      });
    },
    [stage],
  );

  // Player 1 roll action in alternating cycle
  const handlePlayer1Roll = useCallback(() => {
    if (stage !== 'p1-decision') return;

    if (p1Held.every(Boolean)) {
      setP1Stood(true);
      p1StoodRef.current = true;
      playSound('ui/confirm-01', { volume: 0.3 });
      passTurnToComputer();
      return;
    }

    const currentP1 = p1RollsRef.current;
    if (currentP1 >= MAX_ROLLS) {
      setP1Stood(true);
      p1StoodRef.current = true;
      passTurnToComputer();
      return;
    }

    setStage('p1-rolling');
    executeRoll('p1', p1Held, currentP1 + 1, () => {
      passTurnToComputer();
    });
  }, [executeRoll, p1Held, passTurnToComputer, stage]);

  // Player 1 stand action
  const handlePlayer1Stand = useCallback(() => {
    if (stage !== 'p1-decision') return;
    setP1Stood(true);
    p1StoodRef.current = true;
    playSound('ui/confirm-01', { volume: 0.35 });
    passTurnToComputer();
  }, [passTurnToComputer, stage]);

  // Stops the game completely and returns to splash without retaining data
  const handleExitGame = useCallback(() => {
    clearPendingTimers();
    playSound('ui/confirm-01', { volume: 0.3 });
    if (onExitToSplash) {
      onExitToSplash();
    } else if (onShowRules) {
      onShowRules();
    } else if (onExit) {
      onExit();
    }
  }, [clearPendingTimers, onExit, onExitToSplash, onShowRules]);

  // Default selected footer button to Roll whenever player turn becomes active
  useEffect(() => {
    if (stage === 'p1-ready' || stage === 'p1-decision') {
      setSelectedAction('roll');
      setSelectedDieIndex(null);
    }
  }, [stage]);

  // Sync DOM focus with selected die or footer button
  useEffect(() => {
    if (stage !== 'p1-ready' && stage !== 'p1-decision') return;
    if (stage === 'p1-decision' && selectedDieIndex !== null) {
      p1SlotRefs.current[selectedDieIndex]?.focus({ preventScroll: true });
      return;
    }
    if (selectedAction === 'exit') {
      exitBtnRef.current?.focus({ preventScroll: true });
    } else if (selectedAction === 'stand' && stage === 'p1-decision') {
      standBtnRef.current?.focus({ preventScroll: true });
    } else {
      rollButtonRef.current?.focus({ preventScroll: true });
    }
  }, [selectedAction, selectedDieIndex, stage]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '5') {
        event.preventDefault();
        handleToggleHold(Number(event.key) - 1);
        return;
      }

      switch (event.key) {
        case 'ArrowUp':
          if (stage === 'p1-ready') {
            event.preventDefault();
            setSelectedAction((prev) => (prev === 'roll' ? 'exit' : 'roll'));
          } else if (stage === 'p1-decision') {
            event.preventDefault();
            setSelectedDieIndex((prev) => {
              if (prev === null) return DICE_COUNT - 1;
              if (prev > 0) return prev - 1;
              return null;
            });
          }
          break;
        case 'ArrowDown':
          if (stage === 'p1-ready') {
            event.preventDefault();
            setSelectedAction((prev) => (prev === 'exit' ? 'roll' : 'exit'));
          } else if (stage === 'p1-decision') {
            event.preventDefault();
            setSelectedDieIndex((prev) => {
              if (prev === null) return 0;
              if (prev < DICE_COUNT - 1) return prev + 1;
              return null;
            });
          }
          break;
        case 'ArrowLeft':
          if (stage === 'p1-ready') {
            event.preventDefault();
            setSelectedAction((prev) => (prev === 'roll' ? 'exit' : 'roll'));
          } else if (stage === 'p1-decision') {
            event.preventDefault();
            setSelectedDieIndex(null);
            setSelectedAction((prev) =>
              prev === 'roll' ? 'stand' : prev === 'stand' ? 'exit' : 'roll'
            );
          }
          break;
        case 'ArrowRight':
          if (stage === 'p1-ready') {
            event.preventDefault();
            setSelectedAction((prev) => (prev === 'exit' ? 'roll' : 'exit'));
          } else if (stage === 'p1-decision') {
            event.preventDefault();
            setSelectedDieIndex(null);
            setSelectedAction((prev) =>
              prev === 'exit' ? 'stand' : prev === 'stand' ? 'roll' : 'exit'
            );
          }
          break;
        case ' ':
        case 'Enter':
          event.preventDefault();
          if (stage === 'p1-ready') {
            if (selectedAction === 'exit') {
              handleExitGame();
            } else {
              handleInitialDeal();
            }
          } else if (stage === 'p1-decision') {
            if (selectedDieIndex !== null) {
              handleToggleHold(selectedDieIndex);
            } else if (selectedAction === 'exit') {
              handleExitGame();
            } else if (selectedAction === 'stand') {
              handlePlayer1Stand();
            } else {
              handlePlayer1Roll();
            }
          } else if (stage === 'showdown') {
            if (isKnockout) {
              setMomentum(0);
              setIsKnockout(false);
              setMatchWinner(null);
              setRoundNumber(1);
            } else {
              setRoundNumber((r) => r + 1);
            }
            startNewRound();
          }
          break;
        case 's':
        case 'S':
          if (stage === 'p1-decision') {
            event.preventDefault();
            handlePlayer1Stand();
          }
          break;
        case 'Escape':
          event.preventDefault();
          handleExitGame();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleExitGame,
    handleInitialDeal,
    handlePlayer1Roll,
    handlePlayer1Stand,
    handleToggleHold,
    isKnockout,
    selectedAction,
    selectedDieIndex,
    stage,
    startNewRound,
  ]);

  const p1Active = stage === 'p1-ready' || stage === 'p1-decision' || stage === 'p1-rolling';
  const p2Active = stage === 'p2-roll1' || stage === 'p2-thinking' || stage === 'p2-rolling';
  const rollsRemaining = Math.max(0, MAX_ROLLS - p1Rolls);

  return (
    <div
      ref={boardRef}
      role="region"
      aria-label="Poker Dice Head to Head Table"
      style={{
        flex: 1,
        width: '100%',
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        userSelect: 'none',
        fontFamily: appleTheme.typography.fontFamily,
        color: '#FFFFFF',
        padding: '16px clamp(6px, 1.5vw, 16px)',
        gap: '8px',
        position: 'relative',
      }}
    >
      {/* Casino Baize Poker Table Felt Background */}
      <PokerFeltBackground />

      {/* Dynamic Celebration / Loser Overlay Graphic at Showdown */}
      {stage === 'showdown' && roundWinner && (
        <ShowdownBanner
          outcome={roundWinner}
          isKnockout={isKnockout}
          onExit={handleExitGame}
          onNextRound={() => {
            if (isKnockout) {
              setMomentum(0);
              setIsKnockout(false);
              setMatchWinner(null);
              setRoundNumber(1);
            } else {
              setRoundNumber((r) => r + 1);
            }
            startNewRound();
          }}
        />
      )}

      {/* Confetti Explosion Burst on Player 1 Victory */}
      <ConfettiBurst active={stage === 'showdown' && (roundWinner === 'p1' || matchWinner === 'p1')} />

      {/* Top HUD Strip: Poker Dice Casino Logo */}
      <header
        style={{
          flexShrink: 0,
          width: '100%',
          maxWidth: '600px',
          margin: '0 auto',
          padding: '2px 4px 10px',
          boxSizing: 'border-box',
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 'clamp(230px, 44vw, 320px)',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <PokerDiceLogo width="100%" height="auto" />
        </div>
      </header>

      {/* Main Split Arena: 2 Vertical Columns (10 Dice Total) */}
      <main
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          maxWidth: '600px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'clamp(8px, 1.8vw, 16px)',
          boxSizing: 'border-box',
          overflow: 'hidden',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Column 1: Player 1 (User) */}
        <section
          aria-label="Player 1 Dice"
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px',
            borderRadius: appleTheme.radii.lg,
            background: p1Active ? 'rgba(0, 0, 0, 0.32)' : 'rgba(0, 0, 0, 0.18)',
            border: p1Active
              ? `1.5px solid ${appleTheme.palette.primary}`
              : roundWinner === 'p1'
                ? '1.5px solid #22C55E'
                : '1px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            transition: 'border-color 0.25s ease, background-color 0.25s ease',
          }}
        >
          {/* Header Tag + Roll Dots */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: '0 6px 4px',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background:
                      step <= p1Rolls ? appleTheme.palette.primary : 'rgba(255, 255, 255, 0.18)',
                    boxShadow:
                      step <= p1Rolls ? '0 0 6px rgba(252, 255, 32, 0.5)' : 'none',
                  }}
                />
              ))}
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.02em',
                color: p1Hand ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
                textAlign: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '75%',
              }}
            >
              {p1Hand ? p1Hand.label : '...'}
            </span>
          </div>

          {/* 5 Vertical Die Slots */}
          <div
            style={{
              flex: 1,
              width: '100%',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {Array.from({ length: DICE_COUNT }).map((_, index) => {
              const isHeld = p1Held[index];
              const isWinningDie =
                stage === 'showdown' &&
                (roundWinner === 'p1' || roundWinner === 'tie') &&
                (p1Hand?.matchingIndices.includes(index) ?? false);
              const isSelected = isHeld || isWinningDie;
              const canClick = stage === 'p1-decision';
              const isKeyboardFocused = canClick && selectedDieIndex === index;

              return (
                <button
                  key={index}
                  ref={(el) => {
                    p1SlotRefs.current[index] = el;
                  }}
                  type="button"
                  disabled={!canClick}
                  onClick={() => handleToggleHold(index)}
                  onFocus={() => {
                    if (canClick) setSelectedDieIndex(index);
                  }}
                  aria-pressed={isSelected}
                  style={{
                    flex: 1,
                    width: '100%',
                    minHeight: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isWinningDie
                      ? 'rgba(34, 197, 94, 0.28)'
                      : isSelected
                        ? 'rgba(252, 255, 32, 0.16)'
                        : 'rgba(0, 0, 0, 0.25)',
                    border: isWinningDie
                      ? '2px solid #22C55E'
                      : isSelected
                        ? `2px solid ${appleTheme.palette.primary}`
                        : '1px solid rgba(255, 255, 255, 0.09)',
                    borderRadius: appleTheme.radii.md,
                    padding: '2px',
                    cursor: canClick ? 'pointer' : 'default',
                    outline: isKeyboardFocused ? '2px solid #FFFFFF' : 'none',
                    outlineOffset: '2px',
                    boxShadow: isWinningDie
                      ? '0 0 22px rgba(34, 197, 94, 0.65), inset 0 0 10px rgba(34, 197, 94, 0.35)'
                      : isSelected
                        ? '0 0 16px rgba(252, 255, 32, 0.35)'
                        : 'inset 0 2px 6px rgba(0, 0, 0, 0.45)',
                    boxSizing: 'border-box',
                    transition:
                      'border-color 0.22s ease, background-color 0.22s ease, box-shadow 0.22s ease',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      maxHeight: 'calc((100dvh - 200px) / 5)',
                      aspectRatio: '1 / 1',
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PokerDice
                      ref={(handle) => {
                        p1DiceRefs.current[index] = handle;
                      }}
                      size="100%"
                      width="100%"
                      height="100%"
                      autoSpin={false}
                      interactive={false}
                      showControls={false}
                      initialRotation={{
                        rx: -24 - ((index * 5) % 10),
                        ry: (index % 2 === 0 ? 1 : -1) * (24 + ((index * 7) % 12)),
                        rz: ((index * 5) % 14) - 7,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Column 2: Player 2 (Computer) */}
        <section
          aria-label="Computer Dice"
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px',
            borderRadius: appleTheme.radii.lg,
            background: p2Active ? 'rgba(0, 0, 0, 0.32)' : 'rgba(0, 0, 0, 0.18)',
            border: p2Active
              ? '1.5px solid #38BDF8'
              : roundWinner === 'p2'
                ? '1.5px solid #22C55E'
                : '1px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            transition: 'border-color 0.25s ease, background-color 0.25s ease',
          }}
        >
          {/* Header Tag + Roll Dots */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: '0 6px 4px',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.02em',
                color: p2Hand ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)',
                textAlign: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '75%',
              }}
            >
              {p2Hand ? p2Hand.label : '...'}
            </span>
            <div
              style={{
                position: 'absolute',
                right: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              {[1, 2, 3].map((step) => (
                <span
                  key={step}
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: step <= p2Rolls ? '#38BDF8' : 'rgba(255, 255, 255, 0.18)',
                    boxShadow: step <= p2Rolls ? '0 0 6px rgba(56, 189, 248, 0.5)' : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* 5 Vertical Die Slots */}
          <div
            style={{
              flex: 1,
              width: '100%',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {Array.from({ length: DICE_COUNT }).map((_, index) => {
              const isHeld = p2Held[index];
              const isWinningDie =
                stage === 'showdown' &&
                (roundWinner === 'p2' || roundWinner === 'tie') &&
                (p2Hand?.matchingIndices.includes(index) ?? false);
              const isSelected = isHeld || isWinningDie;

              return (
                <div
                  key={index}
                  ref={(el) => {
                    p2SlotRefs.current[index] = el;
                  }}
                  style={{
                    flex: 1,
                    width: '100%',
                    minHeight: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isWinningDie
                      ? 'rgba(56, 189, 248, 0.28)'
                      : isSelected
                        ? 'rgba(56, 189, 248, 0.16)'
                        : 'rgba(0, 0, 0, 0.25)',
                    border: isWinningDie
                      ? '2px solid #38BDF8'
                      : isSelected
                        ? '2px solid #38BDF8'
                        : '1px solid rgba(255, 255, 255, 0.09)',
                    borderRadius: appleTheme.radii.md,
                    padding: '2px',
                    boxShadow: isWinningDie
                      ? '0 0 22px rgba(56, 189, 248, 0.65), inset 0 0 10px rgba(56, 189, 248, 0.35)'
                      : isSelected
                        ? '0 0 16px rgba(56, 189, 248, 0.35)'
                        : 'inset 0 2px 6px rgba(0, 0, 0, 0.45)',
                    boxSizing: 'border-box',
                    transition:
                      'border-color 0.22s ease, background-color 0.22s ease, box-shadow 0.22s ease',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      maxHeight: 'calc((100dvh - 200px) / 5)',
                      aspectRatio: '1 / 1',
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PokerDice
                      ref={(handle) => {
                        p2DiceRefs.current[index] = handle;
                      }}
                      size="100%"
                      width="100%"
                      height="100%"
                      autoSpin={false}
                      interactive={false}
                      showControls={false}
                      initialRotation={{
                        rx: -24 - (((index + 2) * 5) % 10),
                        ry: ((index + 1) % 2 === 0 ? 1 : -1) * (24 + (((index + 3) * 7) % 12)),
                        rz: (((index + 2) * 5) % 14) - 7,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom Action Controls */}
      <footer
        style={{
          flexShrink: 0,
          height: '64px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          paddingTop: '6px',
          paddingBottom: '10px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {stage === 'p1-ready' && (
          <>
            <AppleButton
              ref={exitBtnRef}
              variant="outline"
              size="md"
              selected={selectedAction === 'exit'}
              label="Exit"
              onMouseEnter={() => setSelectedAction('exit')}
              onClick={handleExitGame}
              style={{
                background: 'transparent',
                border: '1.5px solid rgba(255, 255, 255, 0.35)',
                color: '#FFFFFF',
                boxShadow: 'none',
                minWidth: '90px',
                fontWeight: 700,
                outline: selectedAction === 'exit' ? '2px solid #FFFFFF' : 'none',
                outlineOffset: '3px',
              }}
            />
            <div ref={rollBtnRef} style={{ display: 'inline-flex' }}>
              <AppleButton
                ref={rollButtonRef}
                variant="primary"
                size="md"
                selected={selectedAction === 'roll'}
                label="Roll"
                onMouseEnter={() => setSelectedAction('roll')}
                onClick={handleInitialDeal}
                style={{
                  minWidth: '130px',
                  fontWeight: 800,
                  outline: selectedAction === 'roll' ? '2px solid #FFFFFF' : 'none',
                  outlineOffset: '3px',
                }}
              />
            </div>
          </>
        )}

        {stage === 'p1-decision' && rollsRemaining > 0 && !p1Stood && (
          <>
            <AppleButton
              ref={exitBtnRef}
              variant="outline"
              size="md"
              selected={selectedDieIndex === null && selectedAction === 'exit'}
              label="Exit"
              onMouseEnter={() => {
                setSelectedDieIndex(null);
                setSelectedAction('exit');
              }}
              onClick={handleExitGame}
              style={{
                background: 'transparent',
                border: '1.5px solid rgba(255, 255, 255, 0.35)',
                color: '#FFFFFF',
                boxShadow: 'none',
                minWidth: '90px',
                fontWeight: 700,
                outline:
                  selectedDieIndex === null && selectedAction === 'exit'
                    ? '2px solid #FFFFFF'
                    : 'none',
                outlineOffset: '3px',
              }}
            />
            <AppleButton
              ref={standBtnRef}
              variant="outline"
              size="md"
              selected={selectedDieIndex === null && selectedAction === 'stand'}
              label="Stand"
              onMouseEnter={() => {
                setSelectedDieIndex(null);
                setSelectedAction('stand');
              }}
              style={{
                background: 'transparent',
                border: '1.5px solid rgba(255, 255, 255, 0.3)',
                color: 'rgba(255, 255, 255, 0.85)',
                boxShadow: 'none',
                minWidth: '90px',
                outline:
                  selectedDieIndex === null && selectedAction === 'stand'
                    ? '2px solid #FFFFFF'
                    : 'none',
                outlineOffset: '3px',
              }}
              onClick={handlePlayer1Stand}
            />
            <div ref={rollBtnRef} style={{ display: 'inline-flex' }}>
              <AppleButton
                ref={rollButtonRef}
                variant="primary"
                size="md"
                selected={selectedDieIndex === null && selectedAction === 'roll'}
                label={`Roll (${rollsRemaining})`}
                onMouseEnter={() => {
                  setSelectedDieIndex(null);
                  setSelectedAction('roll');
                }}
                onClick={handlePlayer1Roll}
                style={{
                  minWidth: '120px',
                  fontWeight: 800,
                  outline:
                    selectedDieIndex === null && selectedAction === 'roll'
                      ? '2px solid #FFFFFF'
                      : 'none',
                  outlineOffset: '3px',
                }}
              />
            </div>
          </>
        )}

        {stage === 'p1-rolling' && (
          <div
            style={{
              padding: '8px 18px',
              borderRadius: appleTheme.radii.pill,
              background: 'rgba(255, 255, 255, 0.08)',
              fontSize: '13px',
              fontWeight: 600,
              color: 'rgba(255, 255, 255, 0.75)',
            }}
          >
            Rolling...
          </div>
        )}

        {(stage === 'p2-roll1' || stage === 'p2-rolling' || stage === 'p2-thinking') && (
          <div
            style={{
              padding: '8px 18px',
              borderRadius: appleTheme.radii.pill,
              background: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              fontSize: '13px',
              fontWeight: 700,
              color: '#38BDF8',
              letterSpacing: '0.04em',
            }}
          >
            Computer Turn...
          </div>
        )}
      </footer>

      {/* Street Fighter Knockout Tug-of-War Bar (sized to fit between bottom Share and Game Menu buttons) */}
      <div
        style={{
          flexShrink: 0,
          width: 'calc(100% - clamp(152px, 16vw, 184px))',
          maxWidth: '320px',
          margin: '0 auto',
          padding: '0 4px',
          boxSizing: 'border-box',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <KnockoutBar
          momentum={momentum}
          isKnockout={isKnockout}
          winner={matchWinner}
          p1Wins={p1Wins}
          p2Wins={p2Wins}
          roundNumber={roundNumber}
        />
      </div>
    </div>
  );
}

export default PokerDiceGame;
