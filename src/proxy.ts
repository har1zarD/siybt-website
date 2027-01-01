import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { DISCOVERY_LINKS, MARKDOWN_PATH } from "./lib/agents/http";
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
        headers: { "WWW-Authenticate": 'Basic realm="BT Organization Admin", charset="UTF-8"' },
      });
    }
    return NextResponse.next();
  }

  // Agents that ask for Markdown, or for the address with .md, get the same page as text (src/app/api/markdown/route.ts).
  const file = pathname.endsWith(".md");
  if ((req.method === "GET" || req.method === "HEAD") && (file || /\btext\/markdown\b/.test(req.headers.get("accept") ?? ""))) {
    const page = file ? pathname.slice(0, -3).replace(/\/index$/, "") || "/" : pathname;
    const headers = new Headers(req.headers);
    headers.set(MARKDOWN_PATH, page + req.nextUrl.search);
    const response = NextResponse.rewrite(new URL("/api/markdown", req.url), { request: { headers } });
    response.headers.append("Link", DISCOVERY_LINKS);
    return response;
  }

  const response = intl(req);
  response.headers.append("Link", DISCOVERY_LINKS);
  response.headers.append("Vary", "Accept");
  return response;
}

export const config = {
  matcher: ["/((?!api|mcp|_next|_vercel|.*\\..*).*)", "/api/:path*", "/((?!\\.well-known|auth\\.md).+\\.md)"],
};
