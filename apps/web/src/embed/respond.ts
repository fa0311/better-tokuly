import { assets } from "virtual:embed-assets";
import { getRequestIP } from "@tanstack/react-start/server";
import { acceptedLanguage } from "#/lib/accept-language";
import { createI18n, loadAllStrings } from "#/lib/i18n";
import { publicOrigin, serverApiUrl } from "#/lib/page-card";
import { askEmbed, type EmbedKind } from "#/lib/playable";
import {
  contentSecurityPolicy,
  cspNonce,
  deploymentFrom,
  permissionsPolicy,
} from "#/lib/security-headers";
import { embedDocument } from "./page";

const deployment = deploymentFrom(process.env);

/**
 * An embed page (`/embed/watch/<id>`, `/embed/shorts/<id>`, `/embed/live/<id>`): a player on its own, for
 * the frame another site puts around it. It is not a page of the app: the server draws it from what the
 * API tells a visitor without an account, no cookie is read or set, and its scripts and styles are a
 * build of their own (`embed.vite.ts`).
 *
 * These answers bring their own policies, the only ones besides the OBS widgets that let any site frame
 * them (`src/start.ts` gives every other page the app's).
 */
export async function respondWithEmbed(
  kind: EmbedKind,
  id: string,
  request: Request,
): Promise<Response> {
  const language = acceptedLanguage(request.headers.get("accept-language") ?? undefined);
  const [embed] = await Promise.all([
    askEmbed(serverApiUrl(process.env), kind, id, getRequestIP({ xForwardedFor: true })),
    loadAllStrings(language),
  ]);
  const nonce = cspNonce();
  const body = embedDocument({
    embed,
    asked: { kind, id },
    i18n: createI18n(language),
    nonce,
    assets,
    origin: publicOrigin(process.env, request.url),
  });
  const status = embed.state === "closed" ? 404 : embed.state === "unreachable" ? 503 : 200;
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": contentSecurityPolicy(deployment, nonce, { embeddable: true }),
      "permissions-policy": permissionsPolicy({ embeddable: true, player: true }),
      // The language is the viewer's, and the nonce is this answer's alone.
      "cache-control": "private, no-cache",
      vary: "accept-language",
    },
  });
}
