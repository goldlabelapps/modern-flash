import type { CubeFaceId, PokerDiceFace } from './types';

export type PokerHandRank =
  | 'five-of-a-kind'
  | 'four-of-a-kind'
  | 'full-house'
  | 'straight'
  | 'three-of-a-kind'
  | 'two-pair'
  | 'one-pair'
  | 'high-card';

export interface PokerHandResult {
  rank: PokerHandRank;
  label: string;
  tier: number;
  points: number;
  matchingIndices: number[];
}

const FACE_WEIGHT: Record<string, number> = {
  A: 6,
  K: 5,
  Q: 4,
  J: 3,
  '10': 2,
  '9': 1,
  '6': 6,
  '5': 5,
  '4': 4,
  '3': 3,
  '2': 2,
  '1': 1,
};

export const POKER_FACE_BY_ID: Record<CubeFaceId, PokerDiceFace> = {
  front: 'A',
  right: 'K',
  top: 'Q',
  left: 'J',
  bottom: '10',
  back: '9',
};

/**
 * Evaluates a five-die Poker Dice hand and returns its rank, human-readable
 * label, score, and the indices of the dice contributing to the hand.
 */
export function evaluatePokerDiceHand(faces: readonly PokerDiceFace[]): PokerHandResult {
  const groups = new Map<string, number[]>();

  faces.forEach((face, index) => {
    const key = String(face);
    const list = groups.get(key);
    if (list) {
      list.push(index);
    } else {
      groups.set(key, [index]);
    }
  });

  // Sort groups by count descending, then face weight descending
  const sorted = Array.from(groups.entries()).sort((a, b) => {
    if (b[1].length !== a[1].length) {
      return b[1].length - a[1].length;
    }
    return (FACE_WEIGHT[b[0]] ?? 0) - (FACE_WEIGHT[a[0]] ?? 0);
  });

  const counts = sorted.map(([, indices]) => indices.length);
  const topWeight = FACE_WEIGHT[sorted[0]?.[0] ?? '9'] ?? 1;

  // Five of a Kind
  if (counts[0] === 5) {
    return {
      rank: 'five-of-a-kind',
      label: `Five of a Kind (${sorted[0][0]}s)`,
      tier: 8,
      points: 500 + topWeight * 10,
      matchingIndices: sorted[0][1],
    };
  }

  // Four of a Kind
  if (counts[0] === 4) {
    return {
      rank: 'four-of-a-kind',
      label: `Four of a Kind (${sorted[0][0]}s)`,
      tier: 7,
      points: 400 + topWeight * 10,
      matchingIndices: sorted[0][1],
    };
  }

  // Full House
  if (counts[0] === 3 && counts[1] === 2) {
    return {
      rank: 'full-house',
      label: `Full House (${sorted[0][0]}s full of ${sorted[1][0]}s)`,
      tier: 6,
      points: 300 + topWeight * 10,
      matchingIndices: [...sorted[0][1], ...sorted[1][1]],
    };
  }

  // Straight (5 distinct consecutive ranks: A-K-Q-J-10 or K-Q-J-10-9)
  if (sorted.length === 5) {
    const weights = sorted.map(([key]) => FACE_WEIGHT[key] ?? 0).sort((a, b) => b - a);
    const isAceHighStraight =
      weights[0] === 6 &&
      weights[1] === 5 &&
      weights[2] === 4 &&
      weights[3] === 3 &&
      weights[4] === 2;
    const isKingHighStraight =
      weights[0] === 5 &&
      weights[1] === 4 &&
      weights[2] === 3 &&
      weights[3] === 2 &&
      weights[4] === 1;

    if (isAceHighStraight || isKingHighStraight) {
      return {
        rank: 'straight',
        label: isAceHighStraight ? 'Ace-High Straight' : 'King-High Straight',
        tier: 5,
        points: isAceHighStraight ? 275 : 250,
        matchingIndices: [0, 1, 2, 3, 4],
      };
    }
  }

  // Three of a Kind
  if (counts[0] === 3) {
    return {
      rank: 'three-of-a-kind',
      label: `Three of a Kind (${sorted[0][0]}s)`,
      tier: 4,
      points: 200 + topWeight * 10,
      matchingIndices: sorted[0][1],
    };
  }

  // Two Pair
  if (counts[0] === 2 && counts[1] === 2) {
    return {
      rank: 'two-pair',
      label: `Two Pair (${sorted[0][0]}s & ${sorted[1][0]}s)`,
      tier: 3,
      points: 150 + topWeight * 5,
      matchingIndices: [...sorted[0][1], ...sorted[1][1]],
    };
  }

  // One Pair
  if (counts[0] === 2) {
    return {
      rank: 'one-pair',
      label: `Pair of ${sorted[0][0]}s`,
      tier: 2,
      points: 100 + topWeight * 5,
      matchingIndices: sorted[0][1],
    };
  }

  // High Card
  return {
    rank: 'high-card',
    label: `High Card (${sorted[0]?.[0] ?? '9'})`,
    tier: 1,
    points: 50 + topWeight * 5,
    matchingIndices: sorted[0]?.[1] ?? [0],
  };
}

/**
 * Compares two evaluated Poker Dice hands.
 * Returns 1 if handA wins, -1 if handB wins, 0 for a tie.
 */
export function comparePokerHands(
  handA: PokerHandResult,
  handB: PokerHandResult,
): number {
  if (handA.tier !== handB.tier) {
    return handA.tier > handB.tier ? 1 : -1;
  }
  if (handA.points !== handB.points) {
    return handA.points > handB.points ? 1 : -1;
  }
  return 0;
}

/**
 * Intelligent decision algorithm for Computer player.
 * Returns a boolean array of length 5 indicating which dice indices to hold.
 */
export function evaluateComputerHold(faces: readonly PokerDiceFace[]): boolean[] {
  const result = evaluatePokerDiceHand(faces);
  const holds = [false, false, false, false, false];

  // Pat hands: hold everything
  if (result.tier >= 5) {
    return [true, true, true, true, true];
  }

  // Three of a kind or two pair: hold the made combinations
  if (result.tier === 4 || result.tier === 3) {
    result.matchingIndices.forEach((idx) => {
      holds[idx] = true;
    });
    return holds;
  }

  // One pair: hold the pair
  if (result.tier === 2) {
    result.matchingIndices.forEach((idx) => {
      holds[idx] = true;
    });
    return holds;
  }

  // High card: check for 4-to-a-straight potential (A-K-Q-J or K-Q-J-10)
  const faceWeights = faces.map((f) => FACE_WEIGHT[String(f)] ?? 0);
  const uniqueWeights = Array.from(new Set(faceWeights)).sort((a, b) => b - a);
  const isAceFour = [6, 5, 4, 3].every((w) => uniqueWeights.includes(w));
  const isKingFour = [5, 4, 3, 2].every((w) => uniqueWeights.includes(w));

  if (isAceFour || isKingFour) {
    const targetWeights = isAceFour ? [6, 5, 4, 3] : [5, 4, 3, 2];
    const pickedWeights = new Set<number>();
    faces.forEach((f, idx) => {
      const w = FACE_WEIGHT[String(f)] ?? 0;
      if (targetWeights.includes(w) && !pickedWeights.has(w)) {
        holds[idx] = true;
        pickedWeights.add(w);
      }
    });
    return holds;
  }

  // Otherwise hold highest card if Ace or King
  let maxWeight = 0;
  let maxIdx = -1;
  faces.forEach((f, idx) => {
    const w = FACE_WEIGHT[String(f)] ?? 0;
    if (w > maxWeight) {
      maxWeight = w;
      maxIdx = idx;
    }
  });

  if (maxWeight >= 5 && maxIdx >= 0) {
    holds[maxIdx] = true;
  }

  return holds;
}

