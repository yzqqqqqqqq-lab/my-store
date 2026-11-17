import type { TierStep } from "./tier-config";

export interface TierProgressResult {
  amountRemaining: number;
  currentTier: TierStep | null;
  isMaxTier: boolean;
  nextTier: TierStep | null;
  percent: number;
}

export function calculateTierProgress(
  subtotalAmount: number,
  tiers: TierStep[],
): TierProgressResult {
  if (tiers.length === 0) {
    return {
      amountRemaining: 0,
      currentTier: null,
      isMaxTier: true,
      nextTier: null,
      percent: 100,
    };
  }

  const sortedTiers = [...tiers].sort((a, b) => a.threshold - b.threshold);
  const maxThreshold = sortedTiers[sortedTiers.length - 1].threshold;

  let currentTier: TierStep | null = null;
  let nextTier: TierStep | null = null;

  for (const tier of sortedTiers) {
    if (subtotalAmount >= tier.threshold) {
      currentTier = tier;
    } else {
      nextTier = tier;
      break;
    }
  }

  const isMaxTier = nextTier === null;
  const percent =
    maxThreshold > 0 ? Math.min(100, Math.max(0, (subtotalAmount / maxThreshold) * 100)) : 100;
  const amountRemaining = nextTier ? Math.max(0, nextTier.threshold - subtotalAmount) : 0;

  return {
    amountRemaining,
    currentTier,
    isMaxTier,
    nextTier,
    percent,
  };
}
