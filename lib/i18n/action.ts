"use server";

import { cookies } from "next/headers";
import { z } from "zod";

import { isEnabledLocale, LOCALE_COOKIE_NAME } from "./index";
import type { Locale } from "./types";

const setLocaleSchema = z.string().refine(isEnabledLocale, {
  message: "Invalid locale",
});

export async function setLocaleAction(
  rawLocale: string,
): Promise<{ error?: string; success: boolean }> {
  const result = setLocaleSchema.safeParse(rawLocale);
  if (!result.success) {
    return { error: result.error.issues[0]?.message, success: false };
  }

  const locale = result.data as Locale;
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    sameSite: "lax",
  });

  return { success: true };
}
