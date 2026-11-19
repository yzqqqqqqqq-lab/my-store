import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ProductsGrid } from "@/components/product/products-grid";
import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { shopConfig } from "@/lib/config";
import { getCommerceLocale } from "@/lib/i18n";
import { getLocale } from "@/lib/params/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Home";
  const description = "Explore featured products, curated collections, and seasonal campaigns.";
  return {
    title: `${title} | ${shopConfig.site.name}`,
    description,
    alternates: buildAlternates({ pathname: "/" }),
    openGraph: buildOpenGraph({
      title,
      description,
      url: "/",
      type: "website",
    }),
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  const commerceLocale = getCommerceLocale(locale);
  const t = await getTranslations("Home");
  return (
    <Page className="pt-0">
      <Sections>
        <section className="grid grid-cols-1">
          <div className="col-start-1 row-start-1 hidden md:block md:aspect-4/1" />
          <div className="relative col-start-1 row-start-1 flex items-center justify-center px-5 py-10 lg:px-10">
            <div className="flex flex-col items-center text-center gap-2.5">
              <h1 className="text-3xl md:text-5xl max-w-3xl text-foreground">{t("heroTitle")}</h1>
              <p className="text-sm md:text-base max-w-xl text-foreground">{t("heroSubtitle")}</p>
            </div>
          </div>
        </section>

        <Container>
          <ProductsGrid
            title={t("featuredProducts")}
            eagerCount={4}
            limit={8}
            locale={commerceLocale}
            collectionUrl="/collections/all"
          />
        </Container>
      </Sections>
    </Page>
  );
}
