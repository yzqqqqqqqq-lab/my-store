"use client";

import { getSortByValue } from "@shopify/hydrogen";
import { useCollection, useCollectionActions } from "@shopify/hydrogen/react";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { SORT_VALUES } from "@/lib/collections";
import type { SortValue } from "@/lib/collections/types";

const SORT_LABELS: Record<SortValue, string> = {
  "best-selling": "Best Selling",
  "created-ascending": "Date: Old to New",
  "created-descending": "Date: New to Old",
  manual: "Best Matches",
  "price-ascending": "Price: Low to High",
  "price-descending": "Price: High to Low",
  "title-ascending": "Name: A-Z",
  "title-descending": "Name: Z-A",
};

interface CollectionsSortSelectProps {
  exclude?: SortValue[];
  sortLabel?: string;
  sortOptionLabels?: Partial<Record<SortValue, string>>;
}

export function CollectionsSortSelect({
  exclude = [],
  sortLabel = "Sort",
  sortOptionLabels = {},
}: CollectionsSortSelectProps = {}) {
  const { reverse, sortKey, status } = useCollection();
  const { setSortByValue } = useCollectionActions();
  const options = SORT_VALUES.filter((value) => !exclude.includes(value));
  return (
    <Select
      value={sortKey ? getSortByValue(sortKey, reverse) : "manual"}
      onValueChange={(value) => setSortByValue(value ?? "manual")}
      disabled={status === "loading"}
    >
      <SelectTrigger className="border-0 shadow-none bg-transparent px-0">
        <span>{sortLabel}</span>
      </SelectTrigger>
      <SelectContent>
        {options.map((value) => (
          <SelectItem key={value} value={value}>
            {sortOptionLabels[value] ?? SORT_LABELS[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
