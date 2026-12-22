import { authClient, officeClient, type ClientOptions } from "@/clients/api";

/** The member of staff signed in: what IAM's `/office/me` says, and nothing else. */
export interface StaffMember {
  readonly email: string;
  /** IAM's staff roles, such as ADMINISTRATOR, sorted. */
  readonly roles: readonly string[];
}

export type WhoIsSignedIn =
  | { readonly kind: "signed-in"; readonly member: StaffMember }
  /** No session, or it ended, or the account is not staff's: sign in. */
  | { readonly kind: "signed-out" }
  /** The server could not be reached: say so, and let the person try again. */
  | { readonly kind: "unavailable" };

type Renewal = { readonly kind: "token"; readonly token: string } | { readonly kind: "signed-out" } | { readonly kind: "unavailable" };

/**
 * One browser tab's session. The access token is kept in memory only, never in storage; the session itself is IAM's
 * HttpOnly cookie, renewed through `/auth/refresh`.
 *
 * IAM's refresh token is single-use: two renewals at once would spend it twice, and the second would fail. So a
 * renewal already under way is shared, never started again.
 */
export function createSession(options: Omit<ClientOptions, "accessToken"> = {}) {
  let accessToken: string | undefined;
  let renewing: Promise<Renewal> | undefined;
  const auth = authClient({ ...options, accessToken: () => accessToken });
  const office = officeClient({ ...options, accessToken: () => accessToken });

  async function renewNow(): Promise<Renewal> {
    try {
      const answer = await auth.POST("/auth/refresh", { body: {} });
      const token = answer.data?.accessToken;
      if (answer.response.ok && typeof token === "string") {
        accessToken = token;
        return { kind: "token", token };
      }
      accessToken = undefined;
      return answer.response.status >= 500 ? { kind: "unavailable" } : { kind: "signed-out" };
    } catch {
      return { kind: "unavailable" };
    }
  }

  function renew(): Promise<Renewal> {
    renewing ??= renewNow().finally(() => {
      renewing = undefined;
    });
    return renewing;
  }

  async function askWho(): Promise<WhoIsSignedIn | "expired"> {
    try {
      const answer = await office.GET("/office/me");
      const member = answer.data?.data;
      if (answer.response.ok && member !== undefined) return { kind: "signed-in", member };
      if (answer.response.status === 401) return "expired";
      return answer.response.status >= 500 ? { kind: "unavailable" } : { kind: "signed-out" };
    } catch {
      return { kind: "unavailable" };
    }
  }

  return {
    /** The access token sign-in just received, so the office need not renew the session at once. */
    remember(token: string) {
      accessToken = token;
    },

    /** The token to send with a request, if the session has one in memory. */
    accessToken(): string | undefined {
      return accessToken;
    },

    /**
     * Who is signed in. Without a token in memory the session is renewed first; a token that has run out is renewed
     * once, and the question asked again.
     */
    async whoIsSignedIn(): Promise<WhoIsSignedIn> {
      if (accessToken === undefined) {
        const renewal = await renew();
        if (renewal.kind !== "token") return renewal;
      }
      const first = await askWho();
      if (first !== "expired") return first;
      const renewal = await renew();
      if (renewal.kind !== "token") return renewal;
      const second = await askWho();
      return second === "expired" ? { kind: "signed-out" } : second;
    },

    /**
     * Ends the session in IAM. True once IAM has ended it, or it had ended already; false when IAM could not be
     * reached or refused, so the session may still be alive: the person must be told, not shown sign-in as if they
     * had left. On a computer shared at the office, the next person would otherwise walk into this session.
     */
    async signOut(): Promise<boolean> {
      try {
        const answer = await auth.POST("/auth/logout", { body: {} });
        if (!answer.response.ok && answer.response.status !== 401) return false;
      } catch {
        return false;
      }
      accessToken = undefined;
      return true;
    },
  };
}

export type Session = ReturnType<typeof createSession>;

/** The page's own session: one per tab, shared by sign-in and the office. */
export const session: Session = createSession();
