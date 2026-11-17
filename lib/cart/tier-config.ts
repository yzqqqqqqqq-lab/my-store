export interface TierStep {
  reward: string;
  threshold: number;
}

export const CART_TIERS: TierStep[] = [
  { reward: "Free Shipping", threshold: 50 },
  { reward: "$10 OFF", threshold: 100 },
  { reward: "$15 OFF", threshold: 150 },
];
