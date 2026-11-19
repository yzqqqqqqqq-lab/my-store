import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";

import { CartNotifications } from "./notifications";
import { CartOverlay } from "./overlay";

export async function CartUI() {
  const [messages, t] = await Promise.all([getMessages(), getTranslations("Cart")]);

  const scopedMessages = {
    Cart: messages.Cart,
    Common: messages.Common,
    Product: messages.Product,
    TieredProgress: messages.TieredProgress,
  };

  return (
    <NextIntlClientProvider messages={scopedMessages}>
      <CartNotifications />
      <CartOverlay description={t("reviewItems")} title={t("title")} />
    </NextIntlClientProvider>
  );
}
