import type { TEnvConfig } from "./env";

type TAuthentikEnv = Pick<
  TEnvConfig,
  "isCloud" | "SITE_URL" | "AUTHENTIK_ISSUER" | "AUTHENTIK_CLIENT_ID" | "AUTHENTIK_CLIENT_SECRET"
>;

export const AUTHENTIK_CALLBACK_PATH = "/api/v1/sso/authentik";

export const getAuthentikConfig = ({
  isCloud,
  SITE_URL,
  AUTHENTIK_ISSUER,
  AUTHENTIK_CLIENT_ID,
  AUTHENTIK_CLIENT_SECRET
}: TAuthentikEnv) => {
  if (isCloud || !SITE_URL || !AUTHENTIK_ISSUER || !AUTHENTIK_CLIENT_ID || !AUTHENTIK_CLIENT_SECRET) return undefined;

  const issuer = URL.parse(AUTHENTIK_ISSUER);
  const site = URL.parse(SITE_URL);
  if (
    issuer?.protocol !== "https:" ||
    issuer.username ||
    issuer.password ||
    issuer.search ||
    issuer.hash ||
    !/^\/application\/o\/[a-zA-Z0-9_-]+\/$/.test(issuer.pathname) ||
    site?.protocol !== "https:" ||
    site.username ||
    site.password
  ) {
    return undefined;
  }

  return {
    issuer: issuer.href,
    authorizationEndpoint: new URL("/application/o/authorize/", issuer).href,
    tokenEndpoint: new URL("/application/o/token/", issuer).href,
    jwksUri: new URL("jwks/", issuer).href,
    callbackUrl: new URL(AUTHENTIK_CALLBACK_PATH, site).href,
    clientId: AUTHENTIK_CLIENT_ID,
    clientSecret: AUTHENTIK_CLIENT_SECRET
  };
};
