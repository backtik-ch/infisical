import { createHash } from "node:crypto";

import { requestContext } from "@fastify/request-context";
import type { FastifyReply, FastifyRequest } from "fastify";
import { generators, Issuer } from "openid-client";
import { z } from "zod";

import { RuleViolationError } from "@app/domains/lib/errors";
import { AuthMethod } from "@app/lib/auth/actor-types";
import { getAuthentikConfig } from "@app/lib/config/authentik";
import { getConfig } from "@app/lib/config/env";
import { logger } from "@app/lib/logger";
import { authRateLimit } from "@app/server/config/rateLimiter";

import type { TSocialSignInRouterDeps } from "./types";

const authentikClaims = z.object({
  sub: z.string().min(1).max(255),
  email: z.string().email().max(255),
  email_verified: z.literal(true)
});

export const registerAuthentikRoutes = (
  server: FastifyZodProvider,
  socialSignInService: TSocialSignInRouterDeps["socialSignInService"],
  handleOAuthCallbackRedirect: (req: FastifyRequest, res: FastifyReply) => Promise<FastifyReply>
) => {
  const authentik = getAuthentikConfig(getConfig());
  if (!authentik) return;

  const issuer = new Issuer({
    issuer: authentik.issuer,
    authorization_endpoint: authentik.authorizationEndpoint,
    token_endpoint: authentik.tokenEndpoint,
    jwks_uri: authentik.jwksUri
  });
  const client = new issuer.Client({
    client_id: authentik.clientId,
    client_secret: authentik.clientSecret,
    redirect_uris: [authentik.callbackUrl],
    response_types: ["code"],
    id_token_signed_response_alg: "RS256",
    token_endpoint_auth_method: "client_secret_post"
  });

  server.route({
    url: "/redirect/authentik",
    method: "GET",
    config: { rateLimit: authRateLimit },
    schema: {
      hide: true,
      querystring: z.object({
        callback_port: z
          .string()
          .regex(/^\d{1,5}$/)
          .refine((value) => Number(value) > 0 && Number(value) <= 65535)
          .optional(),
        is_admin_login: z.literal("true").optional()
      })
    },
    handler: async (req, res) => {
      const state = generators.state();
      const nonce = generators.nonce();
      const verifier = generators.codeVerifier();
      await req.session.regenerate();
      req.session.set("authentikLogin", { state, nonce, verifier });
      if (req.query.callback_port) req.session.set("callbackPort", req.query.callback_port);
      if (req.query.is_admin_login) req.session.set("isAdminLogin", true);
      return res.redirect(
        client.authorizationUrl({
          scope: "openid email profile",
          response_type: "code",
          redirect_uri: authentik.callbackUrl,
          state,
          nonce,
          code_challenge: generators.codeChallenge(verifier),
          code_challenge_method: "S256"
        })
      );
    }
  });

  server.route({
    url: "/authentik",
    method: "GET",
    config: { rateLimit: authRateLimit },
    schema: {
      hide: true,
      querystring: z.object({
        code: z.string().min(1).max(4096).optional(),
        state: z.string().min(1).max(512).optional(),
        iss: z.string().max(2048).optional(),
        error: z.string().max(256).optional()
      })
    },
    handler: async (req, res) => {
      const auth = req.session.get("authentikLogin");
      try {
        if (!auth || !req.query.code || req.query.error) {
          throw new RuleViolationError({ message: "Start the Authentik sign-in again." });
        }
        const tokens = await client.callback(authentik.callbackUrl, req.query, {
          state: auth.state,
          nonce: auth.nonce,
          code_verifier: auth.verifier,
          response_type: "code"
        });
        const claims = authentikClaims.safeParse(tokens.claims());
        if (!claims.success) {
          throw new RuleViolationError({ message: "Authentik must provide a verified email address." });
        }
        const { email, sub } = claims.data;
        const providerUserId = createHash("sha256")
          .update(JSON.stringify([authentik.issuer, sub]))
          .digest("hex");
        const callbackPort = req.session.get("callbackPort");
        req.passportUser = await socialSignInService.signIn({
          email,
          firstName: "",
          authMethod: AuthMethod.AUTHENTIK,
          providerUserId,
          isEmailVerifiedByProvider: true,
          ip: requestContext.get("ip") || "",
          userAgent: requestContext.get("userAgent") || "",
          callbackPort: callbackPort ? Number(callbackPort) : undefined
        });
      } catch (error) {
        logger.warn({ reason: error instanceof Error ? error.name : "UnknownError" }, "Authentik sign-in refused");
        await req.session.destroy();
        return res.redirect("/login/provider/error");
      }

      return handleOAuthCallbackRedirect(req, res);
    }
  });
};
