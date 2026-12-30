/**
 * What the studio's end-to-end tests share: calls to the server the page
 * talks to (`VITE_TOKULY_URL`, through which the tests also arrange their
 * state), accounts and channels, signing in the way a person does, and a
 * stream put on air from a real encoder.
 */
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { type APIRequestContext, test as base, expect, type Page } from "@playwright/test";

const API = `${(process.env.VITE_TOKULY_URL ?? "http://localhost:3000").replace(/\/+$/, "")}/api`;

const PASSWORD = "correct horse battery";

export interface Account {
  handle: string;
  /** The display name. */
  name: string;
  accessToken: string;
}

export async function rpc<T>(
  request: APIRequestContext,
  procedure: string,
  body: object,
  as?: Account,
): Promise<T> {
  const response = await request.post(`${API}/${procedure}`, {
    data: body,
    headers: {
      "content-type": "application/json",
      ...(as ? { authorization: `Bearer ${as.accessToken}` } : {}),
    },
  });
  if (!response.ok())
    throw new Error(`${procedure}: ${response.status()} ${await response.text()}`);
  return (await response.json()) as T;
}

export const suffix = () =>
  `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;

/** The accounts the running test has made (a worker runs one test at a time). */
const made: Account[] = [];

/** Playwright's `test`, which deletes the accounts a test made once it is over. */
export const test = base.extend<{ cleanUp: undefined }>({
  cleanUp: [
    async ({ request }, use) => {
      await use(undefined);
      for (const account of made.splice(0))
        await rpc(
          request,
          "tokuly.identity.v1.AccountService/RequestAccountDeletion",
          { currentPassword: PASSWORD },
          account,
        );
    },
    { auto: true },
  ],
});

/** A new account called `name`; its handle says that a check made it. */
export async function createAccount(request: APIRequestContext, name: string): Promise<Account> {
  const handle = `devtest-${suffix()}`;
  const auth = await rpc<{ accessToken: string }>(
    request,
    "tokuly.identity.v1.AuthService/SignUp",
    {
      email: `${handle}@e2e.tokuly.test`,
      password: PASSWORD,
      handle,
      displayName: name,
      birthdate: "2000-04-02",
      acceptTerms: true,
    },
  );
  const account = { handle, name, accessToken: auth.accessToken };
  made.push(account);
  return account;
}

/** The refresh token of one more session of `as`, as the studio of another computer has one. */
export async function sessionOf(request: APIRequestContext, as: Account): Promise<string> {
  const signedIn = await rpc<{ refreshToken: string }>(
    request,
    "tokuly.identity.v1.AuthService/SignIn",
    { identifier: as.handle, password: PASSWORD },
  );
  return signedIn.refreshToken;
}

/** What the server answers to a refresh with `refreshToken`. */
export async function refreshStatus(
  request: APIRequestContext,
  refreshToken: string,
): Promise<number> {
  const answer = await request.post(`${API}/tokuly.identity.v1.AuthService/RefreshToken`, {
    data: { refreshToken },
  });
  return answer.status();
}

/** How many devices `as` is signed in on, as their list of sessions has it. */
export async function sessionsOf(request: APIRequestContext, as: Account): Promise<number> {
  const { sessions } = await rpc<{ sessions: unknown[] }>(
    request,
    "tokuly.identity.v1.AccountService/ListSessions",
    {},
    as,
  );
  return sessions.length;
}

/** The kinds of what the security log of `as` says. */
export async function securityLogOf(request: APIRequestContext, as: Account): Promise<string[]> {
  const { events } = await rpc<{ events: { type: string }[] }>(
    request,
    "tokuly.identity.v1.AccountService/ListSecurityEvents",
    {},
    as,
  );
  return events.map((event) => event.type);
}

/** Makes `as` a channel called `name`; returns its ID. */
export async function createChannel(
  request: APIRequestContext,
  as: Account,
  name: string,
): Promise<string> {
  const created = await rpc<{ channel: { summary: { id: string } } }>(
    request,
    "tokuly.video.v1.ChannelService/CreateChannel",
    { handle: `ch_${suffix()}`, name },
    as,
  );
  return created.channel.summary.id;
}

/** The ID of the first channel of `as`. */
export async function channelOf(request: APIRequestContext, as: Account): Promise<string> {
  const mine = await rpc<{ channels: { summary: { id: string } }[] }>(
    request,
    "tokuly.video.v1.ChannelService/ListMyChannels",
    {},
    as,
  );
  return mine.channels[0]?.summary.id ?? "";
}

/** The user ID of `as`. */
export async function userIdOf(request: APIRequestContext, as: Account): Promise<string> {
  const read = await rpc<{ profile: { user: { id: string } } }>(
    request,
    "tokuly.identity.v1.ProfileService/GetProfile",
    { handle: as.handle },
    as,
  );
  return read.profile.user.id;
}

/** Signs in the way a person does: the studio shows a code, their browser approves it. */
export async function signIn(page: Page, request: APIRequestContext, as: Account) {
  await page.goto("/");
  await page.getByRole("button", { name: "ブラウザでログイン" }).click();
  const code = (await page.getByTestId("user-code").textContent())?.trim() ?? "";
  expect(code).not.toBe("");
  await rpc(
    request,
    "tokuly.identity.v1.AuthService/ApproveDeviceLogin",
    { userCode: code, approve: true },
    as,
  );
  await expect(page.getByText(`${as.name} でログイン中`)).toBeVisible();
}

/** Whether this machine has ffmpeg, the encoder `goLive` uses (`test.skip` the test without it). */
export const hasFfmpeg = () => spawnSync("ffmpeg", ["-version"]).status === 0;

/** What an encoder makes of its sound: AAC as most do, Opus, which WebRTC can carry, or none. */
export type EncoderSound = "aac" | "opus" | "none";
const SOUND: Record<EncoderSound, string[]> = {
  aac: ["-f", "lavfi", "-i", "sine", "-c:a", "aac"],
  opus: ["-f", "lavfi", "-i", "sine", "-c:a", "libopus", "-ar", "48000"],
  none: [],
};

/** Sends to the stream as OBS does, with the key of `as`: ffmpeg's test pattern over RTMP. */
export async function startEncoder(
  request: APIRequestContext,
  as: Account,
  streamId: string,
  sound: EncoderSound = "none",
): Promise<ChildProcess> {
  const { ingest } = await rpc<{ ingest: { rtmpUrl: string } }>(
    request,
    "tokuly.live.v1.LiveStreamService/GetIngestInfo",
    { streamId },
    as,
  );
  return spawn(
    "ffmpeg",
    [
      ...["-loglevel", "quiet", "-re"],
      ...["-f", "lavfi", "-i", "testsrc=size=640x360:rate=30"],
      ...SOUND[sound],
      ...["-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency", "-g", "60"],
      ...["-f", "flv", ingest.rtmpUrl],
    ],
    { stdio: "ignore" },
  );
}

/**
 * Makes a public stream of `as` and puts it on air from a real encoder
 * (ffmpeg's test pattern over RTMP). `stop` cuts the encoder and ends the
 * stream (if it still runs), so that no stream of a test stays listed as on
 * air for the next one.
 */
export async function goLive(
  request: APIRequestContext,
  as: Account,
  title: string,
  sound?: EncoderSound,
): Promise<{ streamId: string; stop(): Promise<void> }> {
  const created = await rpc<{ stream: { summary: { id: string } } }>(
    request,
    "tokuly.live.v1.LiveStreamService/CreateStream",
    { title },
    as,
  );
  const streamId = created.stream.summary.id;
  const encoder = await startEncoder(request, as, streamId, sound);
  const stop = async () => {
    encoder.kill();
    await rpc(request, "tokuly.live.v1.LiveStreamService/EndStream", { streamId }, as).catch(
      () => {},
    );
  };
  try {
    // On air by itself once the video arrives (auto-start).
    await expect
      .poll(async () => await streamStatus(request, as, streamId), { timeout: 45_000 })
      .toBe("STREAM_STATUS_LIVE");
  } catch (error) {
    await stop();
    throw error;
  }
  return { streamId, stop };
}

/** A stream's status as the server has it (`STREAM_STATUS_LIVE`, ...). */
export async function streamStatus(
  request: APIRequestContext,
  as: Account,
  streamId: string,
): Promise<string> {
  const read = await rpc<{ stream: { summary: { status: string } } }>(
    request,
    "tokuly.live.v1.LiveStreamService/GetStream",
    { streamId },
    as,
  );
  return read.stream.summary.status;
}

/** Gives `to` 100 coins: buys the seeded 100-coin package with the development payment provider. */
export async function grantCoins(request: APIRequestContext, to: Account): Promise<void> {
  const shop = await rpc<{
    packages: { id: string; sku: string; coins: string; priceMinor: string; currency: string }[];
  }>(request, "tokuly.wallet.v1.WalletService/ListCoinPackages", {}, to);
  const hundred = shop.packages.find((candidate) => candidate.sku === "coins_100");
  expect(hundred, "the seeded coins_100 package").toBeTruthy();
  await rpc(
    request,
    "tokuly.wallet.v1.WalletService/StartPurchase",
    {
      packageId: hundred?.id,
      expectedPrice: hundred?.priceMinor,
      expectedCurrency: hundred?.currency,
      expectedCoins: hundred?.coins,
    },
    to,
  );
}

/** Gives `as` a stamp of their own called `name`, ready to send. */
export async function personalStamp(
  request: APIRequestContext,
  as: Account,
  name: string,
): Promise<void> {
  const file = await readFile(new URL("../../web/e2e/fixtures/remote-emoji.png", import.meta.url));
  const created = await rpc<{
    assetId: string;
    uploadId: string;
    putUrl: string;
    putHeaders?: Record<string, string>;
  }>(
    request,
    "tokuly.media.v1.MediaService/CreateUpload",
    {
      purpose: "ASSET_PURPOSE_STAMP",
      fileName: "stamp.png",
      contentType: "image/png",
      sizeBytes: String(file.length),
    },
    as,
  );
  const put = await request.put(created.putUrl, { data: file, headers: created.putHeaders ?? {} });
  expect(put.ok(), "stamp upload").toBeTruthy();
  await rpc(
    request,
    "tokuly.media.v1.MediaService/CompleteUpload",
    { uploadId: created.uploadId },
    as,
  );
  await expect
    .poll(async () => {
      const { asset } = await rpc<{ asset: { status: string } }>(
        request,
        "tokuly.media.v1.MediaService/GetAsset",
        { assetId: created.assetId },
        as,
      );
      return asset.status;
    })
    .toBe("ASSET_STATUS_READY");
  await rpc(
    request,
    "tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp",
    { assetId: created.assetId, name },
    as,
  );
}
