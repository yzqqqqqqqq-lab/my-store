"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { useCart } from "@/lib/cart/client";
import { calculateTierProgress } from "@/lib/cart/tier";
import { CART_TIERS } from "@/lib/cart/tier-config";
import { formatPrice } from "@/lib/money";

interface CartTieredProgressProps {
  className?: string;
}

function StrongChunk(chunks: ReactNode) {
  return <strong className="font-semibold text-foreground">{chunks}</strong>;
}

export function CartTieredProgress({ className = "" }: CartTieredProgressProps) {
  const t = useTranslations("TieredProgress");
  const subtotal = useCart((state) => state.data.cost.subtotalAmount);
  const isPending = useCart((state) =>
    Boolean(state.pending.cost || state.revalidating || state.loading),
  );

  const amount = Number(subtotal?.amount ?? 0);
  const currencyCode = subtotal?.currencyCode ?? "USD";
  const { amountRemaining, isMaxTier, nextTier, percent } = calculateTierProgress(
    amount,
    CART_TIERS,
  );

  return (
    <div className={`grid gap-2.5 rounded-lg border border-border bg-muted/40 p-3.5 ${className}`}>
      <div className="text-xs text-foreground transition-opacity" data-pending={isPending}>
        {isMaxTier ? (
          <span className="font-medium text-emerald-600 dark:text-emerald-400">
            {t("unlockedAll")}
          </span>
        ) : (
          <span>
            {t.rich("addMore", {
              amount: formatPrice({ amount: String(amountRemaining.toFixed(2)), currencyCode }),
              reward: nextTier?.reward ?? "",
              strong: StrongChunk,
            })}
          </span>
        )}
      </div>

      <div className="relative h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={Math.round(percent)}
          className="h-full rounded-full bg-foreground transition-all duration-300 ease-out"
          role="progressbar"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex justify-between text-[11px] text-muted-foreground">
        {CART_TIERS.map((tier) => {
          const isReached = amount >= tier.threshold;
          return (
            <span
              key={tier.threshold}
              className={`transition-colors ${
                isReached ? "font-semibold text-foreground" : "text-muted-foreground"
              }`}
            >
              {formatPrice({ amount: String(tier.threshold), currencyCode })} ({tier.reward})
            </span>
          );
        })}
      </div>
    </div>
  );
}
