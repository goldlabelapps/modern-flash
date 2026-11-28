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
