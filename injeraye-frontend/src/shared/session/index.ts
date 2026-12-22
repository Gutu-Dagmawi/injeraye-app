/**
 * Where the office's sign-in lives, and how a page sends a person there and back. Kept apart from the session itself
 * (`domain/session`) so the request proxy can use it without loading any screen.
 */

/**
 * IAM's session cookie. It is HttpOnly: no script reads it. The proxy only asks whether the browser sent one, as a
 * quick first check; the session itself is proven by renewing it.
 */
export const SESSION_COOKIE = "__Host-iam-session";

export const OFFICE_HOME = "/office";
export const OFFICE_SIGN_IN = "/office/sign-in";

/** Why a person was sent to sign in: their session ended while they were in the office. */
export type SignInReason = "ended";

/**
 * A page to return to after signing in, if it is one of the office's own: never another site, and never the sign-in
 * page itself. Anything else returns to the office's home.
 */
export function safeNext(next: string | null | undefined): string {
  if (next === null || next === undefined) return OFFICE_HOME;
  const outside = !next.startsWith(OFFICE_HOME) || next.startsWith("//") || next.includes("\\");
  const ownPage = next === OFFICE_HOME || next.startsWith(`${OFFICE_HOME}/`) || next.startsWith(`${OFFICE_HOME}?`);
  if (outside || !ownPage || next.startsWith(OFFICE_SIGN_IN)) return OFFICE_HOME;
  return next;
}

/** The sign-in page's address, with the page to return to and, if any, why the person is there. */
export function signInAddress(next: string, reason?: SignInReason): string {
  const query = new URLSearchParams();
  const back = safeNext(next);
  if (back !== OFFICE_HOME) query.set("next", back);
  if (reason !== undefined) query.set("reason", reason);
  const search = query.toString();
  return search === "" ? OFFICE_SIGN_IN : `${OFFICE_SIGN_IN}?${search}`;
}
