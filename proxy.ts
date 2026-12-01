import { type NextRequest, NextResponse } from "next/server";

// English is served at bare paths by rewriting to /en internally; /ne passes through; /en/... redirects to the bare path.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (first === "ne") return NextResponse.next();
  const url = req.nextUrl.clone();
  if (first === "en") {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/|robots\\.txt|sitemap\\.xml|icon\\.svg|favicon\\.ico|.*\\.(?:svg|png|jpg|ico|txt|xml|webmanifest)$).*)"],
};
