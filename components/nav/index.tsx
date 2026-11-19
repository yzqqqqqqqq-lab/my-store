import { PredictiveSearchProvider } from "@shopify/hydrogen/react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { shopConfig } from "@/lib/config";
import type { MenuItem } from "@/lib/menu/types";
import { getLocale } from "@/lib/params/server";

import { NavAccount, NavAccountFallback } from "./account";
import { CartIcon, CartIconFallback } from "./cart";
import { MarketSwitcher } from "./market-switcher";
import { MobileMenu } from "./mobile-menu";
import { QuickLinks } from "./quick-links";
import { SearchModal, type SearchModalLabels } from "./search-modal";

export async function Nav() {
  const locale = await getLocale().catch(() => "en-US" as const);
  const [tNav, tCommon] = await Promise.all([getTranslations("Nav"), getTranslations("Common")]);
  const items: MenuItem[] = [
    { id: "default-nav-shop", items: [], title: tNav("shop"), url: "/collections/all" },
  ];
  const searchModalLabels: SearchModalLabels = {
    clear: tCommon("retry"),
    close: tCommon("close"),
    noResults: tCommon("noResults"),
    placeholder: tNav("search"),
    search: tNav("search"),
    viewAll: tCommon("viewAll"),
  };

  return (
    <nav
      className="sticky top-0 z-30 w-full bg-background pt-[env(safe-area-inset-top,0px)] transition-shadow duration-250"
      id="nav-outer"
    >
      <Container className="flex h-16 items-center gap-2.5 md:gap-5">
        <MobileMenu items={items} />

        <Link className="flex items-center shrink-0" href="/">
          <span className="text-xl leading-4">{shopConfig.site.name}</span>
        </Link>

        <QuickLinks items={items} />

        <div className="flex items-center gap-5 ml-auto">
          {shopConfig.search.isEnabled && (
            <PredictiveSearchProvider
              debounceInMs={300}
              limit={3}
              types={["PRODUCT", "COLLECTION", "QUERY"]}
            >
              <SearchModal labels={searchModalLabels} />
            </PredictiveSearchProvider>
          )}
          {shopConfig.auth.isEnabled && (
            <Suspense fallback={<NavAccountFallback />}>
              <NavAccount />
            </Suspense>
          )}
          <Suspense fallback={null}>
            <MarketSwitcher currentLocale={locale} />
          </Suspense>
          <Suspense fallback={<CartIconFallback />}>
            <CartIcon />
          </Suspense>
        </div>
      </Container>
    </nav>
  );
}
