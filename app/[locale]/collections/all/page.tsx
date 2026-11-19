import type { Metadata } from "next";

import { CollectionResults } from "@/components/collections/browse";
import {
  CollectionBrowseBoundary,
  SearchParamsProbe,
} from "@/components/collections/collection-page";
import { getAllProductsMetadata, getAllProductsResults } from "@/lib/collections/server";
import { getCommerceLocale } from "@/lib/i18n";
import { getLocale } from "@/lib/params/server";

export async function generateMetadata(): Promise<Metadata> {
  return getAllProductsMetadata();
}

export default async function AllProductsPage({
  searchParams,
}: PageProps<"/[locale]/collections/all">) {
  const locale = await getLocale();
  const commerceLocale = getCommerceLocale(locale);
  return (
    <CollectionBrowseBoundary>
      <CollectionResults results={getAllProductsResults({ locale: commerceLocale })} />
      <SearchParamsProbe searchParams={searchParams} />
    </CollectionBrowseBoundary>
  );
}
