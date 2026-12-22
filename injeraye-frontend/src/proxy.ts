import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, signInAddress } from "@/shared/session";

/**
 * A quick first check on the office's pages: a browser with no session cookie goes straight to sign-in, and back
 * to the page it asked for afterwards, before any of the office is sent. This only looks for the cookie; the office
 * itself proves the session by renewing it, and the server checks every request.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(signInAddress(`${pathname}${search}`), request.url));
}

export const config = {
  // The office's pages, but not its sign-in.
  matcher: ["/office", "/office/((?!sign-in).*)"],
};
