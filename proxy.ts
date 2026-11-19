import { handleShopifyRoutes } from "@shopify/hydrogen";
import {
  createCustomerAccountServerHandlers,
  CUSTOMER_ACCOUNT_AUTHORIZE_PATH,
  CUSTOMER_ACCOUNT_LOGIN_PATH,
  CUSTOMER_ACCOUNT_LOGOUT_PATH,
  CUSTOMER_ACCOUNT_REFRESH_PATH,
} from "@shopify/hydrogen/customer-account";
import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

import {
  createCustomerRequestContext,
  createCustomerSessionManager,
  forwardCustomerRefreshAttempt,
  getCustomerRequestOrigin,
  getHydrogenCustomerSession,
} from "@/lib/auth/request";
import { cartHandlers, createCustomerCartHandlers } from "@/lib/cart/request";
import { getRefinedCollectionPath, isRefinedCollectionPath } from "@/lib/collections";
import { shopConfig } from "@/lib/config";
import { defaultLocale, getCommerceLocale, isEnabledLocale, LOCALE_COOKIE_NAME } from "@/lib/i18n";
import { routing } from "@/lib/i18n/routing";
import type { Locale } from "@/lib/i18n/types";
import { getMarkdownRewritePath } from "@/lib/markdown/representation";
import { predictiveSearchHandlers } from "@/lib/search/request";
import { SHOPIFY_ROUTE_TEMPLATES } from "@/lib/shopify/routing";
import { createRequestStorefrontClient } from "@/lib/shopify/storefront/server";

const AUTH_PATHS = new Set<string>([
  CUSTOMER_ACCOUNT_AUTHORIZE_PATH,
  CUSTOMER_ACCOUNT_LOGIN_PATH,
  CUSTOMER_ACCOUNT_LOGOUT_PATH,
  CUSTOMER_ACCOUNT_REFRESH_PATH,
]);

const handleI18n = createMiddleware(routing);

function resolveRequestLocale(request: NextRequest): Locale {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  if (segments.length > 0 && isEnabledLocale(segments[0])) {
    return segments[0];
  }
  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  if (cookieLocale && isEnabledLocale(cookieLocale)) {
    return cookieLocale;
  }
  return defaultLocale;
}

export async function proxy(request: NextRequest): Promise<Response> {
  const pathname = request.nextUrl.pathname;
  const locale = resolveRequestLocale(request);
  const commerceLocale = getCommerceLocale(locale);
  const requestContext = createCustomerRequestContext(request, commerceLocale);
  const isAuthPath = shopConfig.auth.isEnabled && AUTH_PATHS.has(pathname);
  const customerSession =
    isAuthPath || (shopConfig.auth.isEnabled && pathname === "/api/cart")
      ? await getHydrogenCustomerSession()
      : undefined;

  const routeOptions = {
    request,
    requestContext,
    routeTemplates: SHOPIFY_ROUTE_TEMPLATES,
    storefrontClient: createRequestStorefrontClient(requestContext),
  };
  const shopifyRoute = customerSession
    ? handleShopifyRoutes({
        ...routeOptions,
        handlers: customerHandlers(customerSession, isAuthPath),
        sessionManager: createCustomerSessionManager(request),
      })
    : handleShopifyRoutes({ ...routeOptions, handlers: [cartHandlers, predictiveSearchHandlers] });
  if (shopifyRoute) return shopifyRoute;
  if (isRefinedCollectionPath(pathname)) return new Response("Not Found", { status: 404 });

  const headers = requestContext.getForwardedRequestHeaders();
  const rewritePath =
    getMarkdownRewritePath(request) ?? getRefinedCollectionPath(pathname, request.nextUrl.search);
  if (rewritePath) {
    const response = NextResponse.rewrite(
      new URL(`${rewritePath}${request.nextUrl.search}`, request.url),
      {
        request: { headers },
      },
    );
    requestContext.applyResponseHeaders(response.headers);
    return response;
  }

  const i18nRequest = new NextRequest(request, {
    headers: forwardCustomerRefreshAttempt(request.nextUrl, headers),
  });
  const response = handleI18n(i18nRequest);
  requestContext.applyResponseHeaders(response.headers);
  return response;
}

function customerHandlers(
  customerSession: Awaited<ReturnType<typeof getHydrogenCustomerSession>>,
  isAuthPath: boolean,
) {
  const cart = createCustomerCartHandlers(customerSession);
  if (!isAuthPath) return [cart, predictiveSearchHandlers];

  const auth = createCustomerAccountServerHandlers({
    cartServerHandlers: cart,
    customerSession,
    defaultPostLoginRedirectPathname: "/account",
    loginFailedRedirectPath: "/account/sign-in-failed",
    origin: getCustomerRequestOrigin,
    postLogoutRedirectUri: "/",
  });
  return [auth, cart, predictiveSearchHandlers];
}

export const config = {
  matcher: [
    "/api/cart",
    "/api/predictive-search",
    "/api/mcp",
    "/api/ucp/mcp",
    "/api/:apiVersion(unstable|2\\d{3}-\\d{2})/graphql.json",
    "/__shopify/:path*",
    "/.well-known/:path*",
    "/agent/:action(handoff|buyer-claims).:format",
    "/cart.:format(js|json)",
    "/cart/:operation(add|update|change|clear).:format(js|json)",
    "/:page(index|search).md",
    "/:resource(collections|products)/:handle.md",
    "/:locale([a-zA-Z]{2}(?:-[a-zA-Z]{2})?)/agent/:action(handoff|buyer-claims).:format",
    "/:locale([a-zA-Z]{2}(?:-[a-zA-Z]{2})?)/cart.:format(js|json)",
    "/:locale([a-zA-Z]{2}(?:-[a-zA-Z]{2})?)/cart/:operation(add|update|change|clear).:format(js|json)",
    "/((?!api|eve(?:/|$)|_eve_internal(?:/|$)|_next/static|_next/image|_next/data|_vercel|favicon.ico|.*\\..*).*)",
  ],
};
