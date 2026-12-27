import { createHash, randomBytes } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";
import { type Account, expect, rpc } from "./support";

/** Where the application of `shopApplication` gets its people back. */
export const SHOP_BACK = "https://shop.example/paid?lang=ja";

/** An OAuth application of `owner` that is no mini app and may ask for `scopes`; its ID. */
export async function shopApplication(
  request: APIRequestContext,
  owner: Account,
  scopes = ["wallet:write"],
): Promise<string> {
  const { app } = await rpc<{ app: { id: string } }>(
    request,
    "tokuly.dev.v1.AppService/CreateApp",
    {
      name: "ねこのおみせ",
      redirectUris: [SHOP_BACK],
      scopes,
      clientType: "APP_CLIENT_TYPE_PUBLIC",
    },
    owner,
  );
  return app.id;
}

/** `person` allows the application `scopes` on the consent screen; its token of them. */
export async function consentTo(
  request: APIRequestContext,
  appId: string,
  person: Account,
  scopes = ["wallet:write"],
): Promise<string> {
  const verifier = randomBytes(32).toString("base64url");
  const { redirectUrl } = await rpc<{ redirectUrl: string }>(
    request,
    "tokuly.dev.v1.AuthorizationService/ApproveAuthorization",
    {
      request: {
        clientId: appId,
        redirectUri: SHOP_BACK,
        responseType: "code",
        scope: scopes.join(" "),
        codeChallenge: createHash("sha256").update(verifier).digest("base64url"),
        codeChallengeMethod: "S256",
      },
    },
    person,
  );
  const answer = await request.post("/api/oauth/token", {
    form: {
      grant_type: "authorization_code",
      client_id: appId,
      code: new URL(redirectUrl).searchParams.get("code") ?? "",
      code_verifier: verifier,
      redirect_uri: SHOP_BACK,
    },
  });
  expect(answer.ok(), await answer.text()).toBe(true);
  return (await answer.json()).access_token;
}

/** The application asks the person of `token` for 50 coins, or what `more` says. */
export async function askPayment(
  request: APIRequestContext,
  token: string,
  key: string,
  more: object = {},
): Promise<{ payment: { id: string }; confirmUrl: string }> {
  const asked = await request.post("/api/tokuly.dev.v1.AppPaymentService/RequestAppPayment", {
    data: {
      amount: 50,
      title: "ねこのおやつ",
      idempotencyKey: key,
      redirectUri: SHOP_BACK,
      ...more,
    },
    headers: { authorization: `Bearer ${token}` },
  });
  expect(asked.ok(), await asked.text()).toBe(true);
  return asked.json();
}
