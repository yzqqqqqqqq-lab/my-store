import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CollectionResults } from "@/components/collections/browse";
import {
  CollectionBrowseBoundary,
  SearchParamsProbe,
} from "@/components/collections/collection-page";
import { getCollectionMetadata, getCollectionResults } from "@/lib/collections/server";
import { getCommerceLocale } from "@/lib/i18n";
import { getLocale } from "@/lib/params/server";
import { PLACEHOLDER_HANDLE } from "@/lib/static-params";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) notFound();
  return getCollectionMetadata(handle);
}

export default function CollectionPage({
  params,
  searchParams,
}: PageProps<"/[locale]/collections/[handle]">) {
  return (
    <CollectionBrowseBoundary>
      <DefaultCollectionResults params={params} searchParams={searchParams} />
    </CollectionBrowseBoundary>
  );
}

async function DefaultCollectionResults({
  params,
  searchParams,
}: PageProps<"/[locale]/collections/[handle]">) {
  const [{ handle }, locale] = await Promise.all([params, getLocale()]);
  const commerceLocale = getCommerceLocale(locale);
  return (
    <>
      <CollectionResults results={getCollectionResults({ handle, locale: commerceLocale })} />
      <SearchParamsProbe searchParams={searchParams} />
    </>
  );
}
