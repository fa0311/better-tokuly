/** What the mini apps' browser tests share. */
import type { APIRequestContext, Page } from "@playwright/test";
import { outsideOrigin } from "./outside";
import { type Account, adminAccount, createAccount, needsStandIn, RpcError, rpc } from "./support";

export const MINI_APPS = "tokuly.dev.v1.MiniAppService";

/** A mini app's site of this machine at the address Tokuly and the browser have for it. */
export const asSeen = <Site extends { origin: string }>(site: Site): Site => ({
  ...site,
  origin: outsideOrigin(site.origin),
});

/** An approved mini app of a fresh developer, at `path` of the server at `origin`. */
export async function approvedMiniApp(
  request: APIRequestContext,
  { origin }: { origin: string },
  {
    path,
    scopes,
    name = "割り勘",
    description,
    adultsOnly,
    commands = [],
    developer: owner,
  }: {
    path: string;
    scopes: string[];
    name?: string;
    description?: string;
    adultsOnly?: boolean;
    commands?: { name: string; description: string; path: string }[];
    /** Instead of a fresh account: whose it is. */
    developer?: Account;
  },
): Promise<string> {
  const developer = owner ?? (await createAccount(request, "dev"));
  const { app } = await rpc<{ app: { id: string } }>(
    request,
    "tokuly.dev.v1.AppService/CreateApp",
    {
      name: "割り勘",
      redirectUris: ["https://example.com/callback"],
      scopes: ["notes:read"],
      clientType: "APP_CLIENT_TYPE_PUBLIC",
    },
    developer,
  );
  const answer = await rpc<{ review: { revision: number } }>(
    request,
    `${MINI_APPS}/SetMiniAppManifest`,
    {
      appId: app.id,
      name,
      launchUrl: `${origin}${path}`,
      scopes,
      description,
      adultsOnly,
      commands: { commands },
    },
    developer,
  ).catch((error: unknown) => {
    if (error instanceof RpcError && error.reason === "LAUNCH_URL_INVALID") return null;
    throw error;
  });
  needsStandIn(answer !== null, "TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true");
  await rpc(request, `${MINI_APPS}/SubmitMiniApp`, { appId: app.id }, developer);
  const admin = await adminAccount(request);
  await rpc(
    request,
    "tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp",
    { appId: app.id, revision: answer?.review.revision, approve: true },
    admin,
  );
  return app.id;
}

/**
 * Whether the API runs with TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK: only then may a developer without
 * developer mode name a page on this machine.
 */
export async function allowsLoopback(
  request: APIRequestContext,
  { origin }: { origin: string },
): Promise<boolean> {
  const developer = await createAccount(request, "dev");
  const { app } = await rpc<{ app: { id: string } }>(
    request,
    "tokuly.dev.v1.AppService/CreateApp",
    {
      name: "ローカル",
      redirectUris: ["https://example.com/callback"],
      scopes: ["notes:read"],
      clientType: "APP_CLIENT_TYPE_PUBLIC",
    },
    developer,
  );
  try {
    await rpc(
      request,
      `${MINI_APPS}/SetMiniAppManifest`,
      { appId: app.id, name: "ローカル", launchUrl: `${origin}/`, scopes: [] },
      developer,
    );
    return true;
  } catch (error) {
    if (error instanceof RpcError && error.reason === "LAUNCH_URL_INVALID") return false;
    throw error;
  }
}

export async function directWith(request: APIRequestContext, as: Account, other: Account) {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: other.userId },
    as,
  );
  return conversation.id;
}

export const frameOf = (page: Page) => page.frameLocator('[data-testid="mini-app-frame"]');

/**
 * Waits until clicks reach the mini app. Chrome drops input to a frame of
 * another origin for its first half second on the page (so that nothing is
 * slipped under a finger): faster than a person, not faster than a test.
 */
export async function frameTakesInput(page: Page): Promise<void> {
  await page.getByTestId("mini-app-frame").waitFor();
  await page.waitForTimeout(700);
}
