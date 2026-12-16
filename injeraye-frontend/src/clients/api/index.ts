/**
 * The backend, typed from its contracts. `auth.ts` and `office.ts` are generated from `contracts/` by
 * `pnpm api:types`; this front door is the only hand-written file here.
 *
 * The API lives on the same host as the pages, under `/api`, so the session cookie stays first-party. In the
 * browser the relative address is enough; code running on the server passes the backend's own address.
 */
import createClient, { type Client, type Middleware } from "openapi-fetch";
import type { paths as AuthPaths } from "./auth";
import type { paths as OfficePaths } from "./office";

export type { components as AuthSchemas } from "./auth";
export type AuthClient = Client<AuthPaths>;
export type { components as OfficeSchemas } from "./office";

export interface ClientOptions {
  /** Where `/api` is. Defaults to the page's own host. */
  readonly baseUrl?: string;
  /** The access token, kept in memory only: never in storage a script could read later. */
  readonly accessToken?: () => string | undefined;
  /** In place of the browser's `fetch`: a test answers as the backend would. */
  readonly fetch?: typeof globalThis.fetch;
}

function bearer(accessToken: () => string | undefined): Middleware {
  return {
    onRequest({ request }) {
      const token = accessToken();
      if (token !== undefined) {
        request.headers.set("Authorization", `Bearer ${token}`);
      }
      return request;
    },
  };
}

function client<Paths extends object>(options: ClientOptions): Client<Paths> {
  const made = createClient<Paths>({
    baseUrl: options.baseUrl ?? "/api",
    credentials: "same-origin",
    ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
  });
  if (options.accessToken !== undefined) {
    made.use(bearer(options.accessToken));
  }
  return made;
}

/** IAM's sign-in routes: password, authenticator code, the session cookie's renewal. */
export function authClient(options: ClientOptions = {}): Client<AuthPaths> {
  return client<AuthPaths>(options);
}

/** The office entrance: the Company staff's routes. */
export function officeClient(options: ClientOptions = {}): Client<OfficePaths> {
  return client<OfficePaths>(options);
}
