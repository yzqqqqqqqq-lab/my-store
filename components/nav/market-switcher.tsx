"use client";

import { GlobeIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTransition } from "react";

import { defaultLocale, enabledLocales } from "@/lib/i18n";
import { setLocaleAction } from "@/lib/i18n/action";
import type { Locale } from "@/lib/i18n/types";

interface MarketOption {
  currency: string;
  flag: string;
  label: string;
  locale: Locale;
}

const MARKETS: MarketOption[] = [
  { currency: "USD", flag: "🇺🇸", label: "US", locale: "en-US" },
  { currency: "CAD", flag: "🇨🇦", label: "CA", locale: "en-CA" },
  { currency: "GBP", flag: "🇬🇧", label: "UK", locale: "en-GB" },
  { currency: "EUR", flag: "🇩🇪", label: "DE", locale: "de-DE" },
];

function getTargetUrl(currentPathname: string, nextLocale: Locale): string {
  let cleanPath = currentPathname;
  for (const loc of enabledLocales) {
    if (cleanPath === `/${loc}` || cleanPath.startsWith(`/${loc}/`)) {
      cleanPath = cleanPath.slice(loc.length + 1) || "/";
      break;
    }
  }
  if (nextLocale === defaultLocale) {
    return cleanPath;
  }
  return `/${nextLocale}${cleanPath === "/" ? "" : cleanPath}`;
}

interface MarketSwitcherProps {
  currentLocale?: Locale;
}

export function MarketSwitcher({ currentLocale = "en-US" }: MarketSwitcherProps) {
  const pathname = usePathname() || "/";
  const [isPending, startTransition] = useTransition();

  const activeMarket = MARKETS.find((m) => m.locale === currentLocale) ?? MARKETS[0];

  function handleMarketChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = e.target.value as Locale;
    if (nextLocale === currentLocale) return;

    startTransition(async () => {
      await setLocaleAction(nextLocale);
      const target = getTargetUrl(pathname, nextLocale);
      window.location.href = target;
    });
  }

  return (
    <div className="relative flex items-center">
      <div className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/50">
        <GlobeIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="text-sm leading-none">{activeMarket.flag}</span>
        <span className="text-xs font-semibold">{activeMarket.currency}</span>
        <select
          aria-label="Select market and currency"
          className="absolute inset-0 cursor-pointer opacity-0"
          disabled={isPending}
          onChange={handleMarketChange}
          value={currentLocale}
        >
          {MARKETS.map((market) => (
            <option key={market.locale} value={market.locale}>
              {market.flag} {market.label} ({market.currency})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
