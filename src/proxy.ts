import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { RULES, rateLimit } from "./lib/rate-limit";

const intl = createMiddleware(routing);

function tooMany(retryAfter: number) {
  return NextResponse.json(
    { ok: false, error: "rate_limited", retryAfter },
    { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } }
  );
}

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    const wait = req.method === "POST" ? await rateLimit(req.headers, RULES.forms) : 0;
    return wait ? tooMany(wait) : NextResponse.next();
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const user = process.env.ADMIN_USERNAME;
    const pass = process.env.ADMIN_PASSWORD;
    if (!user || !pass) {
      return new NextResponse(
        "Admin disabled. Set ADMIN_USERNAME and ADMIN_PASSWORD.",
        { status: 503 }
      );
    }
    const auth = req.headers.get("authorization") ?? "";
    const expected = "Basic " + Buffer.from(`${user}:${pass}`).toString("base64");
    // Only wrong passwords count, but a blocked visitor is refused even with the right one.
    // The browser's first request carries no password and is not an attempt.
    if (auth) {
      const wait = await rateLimit(req.headers, RULES.login, auth === expected ? 0 : 1);
      if (wait) return tooMany(wait);
    }
    if (auth !== expected) {
      return new NextResponse("Unauthorized", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Sarajevo Winter Admin", charset="UTF-8"' },
      });
    }
    return NextResponse.next();
  }

  return intl(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/api/:path*"],
};
