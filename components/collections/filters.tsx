import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import type { Facets } from "@/lib/filters/types";

import { CollectionFilterSidebar, type FilterSidebarLabels } from "./filters-client";

interface CollectionFiltersProps {
  facets: Facets | Promise<Facets>;
}

interface ResolvedCollectionFiltersProps {
  facets: Promise<Facets>;
}

export function CollectionFilters({ facets }: CollectionFiltersProps) {
  if (!(facets instanceof Promise)) {
    return <CollectionFilterSidebar filters={facets.filters} priceRange={facets.priceRange} />;
  }
  return (
    <Suspense fallback={<CollectionFiltersSkeleton />}>
      <ResolvedCollectionFilters facets={facets} />
    </Suspense>
  );
}

async function ResolvedCollectionFilters({ facets }: ResolvedCollectionFiltersProps) {
  const [{ filters, priceRange }, t] = await Promise.all([facets, getTranslations("Collections")]);
  const labels: FilterSidebarLabels = {
    applyPrice: t("applyPrice"),
    from: t("from"),
    maxPrice: t("maxPrice"),
    minPrice: t("minPrice"),
    price: t("priceRange"),
    to: t("to"),
  };
  return <CollectionFilterSidebar filters={filters} labels={labels} priceRange={priceRange} />;
}

export function CollectionFiltersSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      {[0, 1, 2].map((section) => (
        <div key={section} className="grid gap-2.5">
          <Skeleton className="h-5 w-24" />
          {[0, 1, 2, 3].map((option) => (
            <Skeleton key={option} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
