import { cn } from "cn";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/product-card/product-card";
import { Link } from "@/components/ui/link";
import type { CommerceLocale } from "@/lib/config/types";
import { getSearchIndexProducts } from "@/lib/product/server";

interface ProductsGridSkeletonProps {
  count: number;
  className?: string;
}

export function ProductsGridSkeleton({ count, className }: ProductsGridSkeletonProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-5 lg:grid-cols-4", className)}>
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

interface ProductsGridProps {
  collectionUrl?: string;
  eagerCount?: number;
  limit: number;
  locale?: CommerceLocale;
  title: string;
}

export async function ProductsGrid({
  collectionUrl,
  eagerCount = 0,
  limit,
  locale,
  title,
}: ProductsGridProps) {
  const [tCommon, tProduct] = await Promise.all([
    getTranslations("Common"),
    getTranslations("Product"),
  ]);
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {collectionUrl && (
          <Link
            href={collectionUrl}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {tCommon("viewAll")}
          </Link>
        )}
      </div>
      <Suspense fallback={<ProductsGridSkeleton count={limit} />}>
        <ProductsGridContent
          eagerCount={eagerCount}
          limit={limit}
          locale={locale}
          outOfStockText={tProduct("outOfStock")}
          quickShopText={tProduct("choose")}
        />
      </Suspense>
    </div>
  );
}

async function ProductsGridContent({
  eagerCount,
  limit,
  locale,
  outOfStockText,
  quickShopText,
}: {
  eagerCount: number;
  limit: number;
  locale?: CommerceLocale;
  outOfStockText: string;
  quickShopText: string;
}) {
  // Use the search index (not the products connection) so these match the first items on /collections/all.
  const { products } = await getSearchIndexProducts({
    limit,
    locale,
  });
  if (products.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          loading={index < eagerCount ? "eager" : "lazy"}
          product={product}
          outOfStockText={outOfStockText}
          quickShopText={quickShopText}
        />
      ))}
    </div>
  );
}
