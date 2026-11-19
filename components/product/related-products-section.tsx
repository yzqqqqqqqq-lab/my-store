import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/product-card/product-card";
import type { CommerceLocale } from "@/lib/config/types";
import { getProductRecommendations } from "@/lib/product/server";

function RelatedProductsSectionSkeleton({ limit, title }: { limit: number; title: string }) {
  return (
    <div className="grid gap-4">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {Array.from({ length: limit }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

async function Render({
  handle,
  limit,
  locale,
  outOfStockText,
  title,
}: {
  handle: string;
  limit: number;
  locale?: CommerceLocale;
  outOfStockText: string;
  title: string;
}) {
  const related = await getProductRecommendations({ handle, intent: "RELATED", locale });
  if (related.length === 0) return null;
  return (
    <div className="grid gap-4">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {related.slice(0, limit).map((product) => (
          <ProductCard key={product.id} product={product} outOfStockText={outOfStockText} />
        ))}
      </div>
    </div>
  );
}

export async function RelatedProductsSection({
  handle,
  limit,
  locale,
}: {
  handle: string;
  limit: number;
  locale?: CommerceLocale;
}) {
  const t = await getTranslations("Product");
  const title = t("youMayAlsoLike");
  const outOfStockText = t("outOfStock");
  return (
    <Suspense fallback={<RelatedProductsSectionSkeleton limit={limit} title={title} />}>
      <Render
        handle={handle}
        limit={limit}
        locale={locale}
        outOfStockText={outOfStockText}
        title={title}
      />
    </Suspense>
  );
}
