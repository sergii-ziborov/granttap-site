import { NextResponse, type NextRequest } from "next/server";
import { isEnglishOnlyPublicRoute } from "./app/SearchMetadata/routeLanguages";

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  if ((url.hostname === "granttap.com" || url.hostname === "www.granttap.com") && forwarded === "http") {
    return NextResponse.redirect(new URL(url.pathname + url.search, "https://granttap.com"), 308);
  }
  const headers = new Headers(request.headers);
  const englishOnly = isEnglishOnlyPublicRoute(url.pathname);
  headers.set("x-granttap-locale", !url.pathname.startsWith("/guide/en/") && (url.pathname.startsWith("/guide") || (!englishOnly && url.searchParams.get("lang") === "ru")) ? "ru" : "en");
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/((?!api/|_next/|assets/|.*\\..*).*)"] };
