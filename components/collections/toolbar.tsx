import { ChevronDownIcon, SlidersHorizontalIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ProductsGridSkeleton } from "@/components/product/products-grid";
import { PRODUCTS_PER_PAGE } from "@/lib/collections";
import type { SortValue } from "@/lib/collections/types";

import { CollectionActiveFilterCountBadge } from "./collection-browse-provider";
import { FilterSheet } from "./filters-client";
import { CollectionsSortSelect } from "./sort-select";

interface BrowseToolbarProps {
  filters: ReactNode;
  resultCount?: ReactNode;
  sortExclude?: SortValue[];
}

export async function BrowseToolbar({ filters, resultCount, sortExclude }: BrowseToolbarProps) {
  const t = await getTranslations("Collections");
  const sortOptionLabels: Partial<Record<SortValue, string>> = {
    "best-selling": t("bestSelling"),
    "created-ascending": t("dateOldToNew"),
    "created-descending": t("dateNewToOld"),
    manual: t("bestMatches"),
    "price-ascending": t("priceLowToHigh"),
    "price-descending": t("priceHighToLow"),
    "title-ascending": t("nameAToZ"),
    "title-descending": t("nameZToA"),
  };

  return (
    <ToolbarLayout
      filterSheet={
        <FilterSheet
          label={t("filters")}
          trigger={
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 text-sm font-medium"
            >
              <SlidersHorizontalIcon className="size-4" />
              <span>{t("filters")}</span>
              <CollectionActiveFilterCountBadge />
            </button>
          }
        >
          {filters}
        </FilterSheet>
      }
      resultCount={resultCount}
      sortSelect={
        <CollectionsSortSelect
          exclude={sortExclude}
          sortLabel={t("sort")}
          sortOptionLabels={sortOptionLabels}
        />
      }
    />
  );
}

interface BrowseFallbackProps {
  resultCount?: ReactNode;
}

export function BrowseFallback({ resultCount }: BrowseFallbackProps) {
  return (
    <>
      <ToolbarLayout
        filterSheet={
          <button
            type="button"
            className="flex cursor-pointer items-center gap-2 text-sm font-medium"
          >
            <SlidersHorizontalIcon className="size-4" />
            <span>Filters</span>
          </button>
        }
        resultCount={resultCount}
        sortSelect={
          <div className="flex h-9 w-fit items-center justify-between gap-2 rounded-md bg-transparent px-0 py-2 text-sm whitespace-nowrap">
            <span>Sort</span>
            <ChevronDownIcon className="size-4 text-muted-foreground opacity-50" />
          </div>
        }
      />
      <ProductsGridSkeleton
        count={PRODUCTS_PER_PAGE}
        className="sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      />
    </>
  );
}

interface ToolbarLayoutProps {
  filterSheet: ReactNode;
  resultCount?: ReactNode;
  sortSelect: ReactNode;
}

function ToolbarLayout({ filterSheet, resultCount, sortSelect }: ToolbarLayoutProps) {
  return (
    <div className="flex items-center gap-5">
      {filterSheet}
      <div className="ml-auto flex items-center gap-5">
        {resultCount !== undefined && (
          <div className="hidden items-center text-sm text-muted-foreground sm:flex">
            {resultCount}
          </div>
        )}
        {sortSelect}
      </div>
    </div>
  );
}
