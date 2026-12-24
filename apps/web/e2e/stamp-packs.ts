import zlib from "node:zlib";
import type { APIRequestContext } from "@playwright/test";
import { type TestFile, uploadPicture } from "./pictures";
import { type Account, adminAccount, createAccount, expect, rpc } from "./support";

// Stamp packs arranged through the API, and coins to buy them with: the stamp spec and the screenshot world.

const STUDIO = "tokuly.stamp.v1.StampStudioService";
const REVIEW = "tokuly.stamp.v1.StampReviewService";
const WALLET = "tokuly.wallet.v1.WalletService";

export type Rgba = [number, number, number, number];
export const WHITE: Rgba = [255, 255, 255, 255];
export const RED: Rgba = [230, 40, 60, 255];
export const BLUE: Rgba = [60, 120, 240, 255];

/** A PNG picture: a coloured disc in the middle of a plain background (white unless said otherwise). */
export function stampPicture(
  name: string,
  color: Rgba = RED,
  background: Rgba = WHITE,
  size = 240,
): TestFile {
  const row = size * 4 + 1;
  const raw = Buffer.alloc(row * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inside = Math.hypot(x - size / 2, y - size / 2) < size * 0.3;
      raw.set(inside ? color : background, y * row + 1 + x * 4);
    }
  }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  // 8 bits per channel, RGBA.
  header.set([8, 6, 0, 0, 0], 8);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return {
    name,
    mimeType: "image/png",
    buffer: Buffer.concat([
      signature,
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(raw)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  };
}

export interface PackInfo {
  id: string;
  shortId: string;
  name: string;
  creator: Account;
  stampIds: string[];
}

export interface PackResponse {
  pack: {
    summary: { id: string; shortId: string; status: string };
    stamps?: { stampRef: { id: string; name?: string } }[];
  };
}

let counter = 0;
/** A name no other test (or earlier run) uses, so lists and searches can be asserted on. */
export const unique = (label: string) =>
  `${label}${Date.now().toString(36).slice(-5)}${(counter++).toString(36)}`;

/** A draft pack of `creator` with stamps named "<name>1", "<name>2"… */
export async function draftPack(
  request: APIRequestContext,
  creator: Account,
  options: { name?: string; price?: number; stamps?: number } = {},
): Promise<PackInfo> {
  const name = options.name ?? unique("ぱっく");
  const created = await rpc<PackResponse>(
    request,
    `${STUDIO}/CreatePack`,
    { name, description: "e2e のパックです", tags: ["e2e"], price: options.price ?? 0 },
    creator,
  );
  const stamps = [];
  for (let index = 0; index < (options.stamps ?? 2); index++) {
    const assetId = await uploadPicture(
      request,
      creator,
      stampPicture(`s${index}.png`, index % 2 === 0 ? RED : BLUE, [0, 0, 0, 0]),
      "ASSET_PURPOSE_STAMP",
    );
    stamps.push({ assetId, name: `${name}${index + 1}` });
  }
  const added =
    stamps.length > 0
      ? await rpc<PackResponse>(
          request,
          `${STUDIO}/AddStamps`,
          { packId: created.pack.summary.id, stamps },
          creator,
        )
      : created;
  return {
    id: created.pack.summary.id,
    shortId: created.pack.summary.shortId,
    name,
    creator,
    stampIds: (added.pack.stamps ?? []).map((item) => item.stampRef.id),
  };
}

/** A pack waiting in the review queue. */
export async function submittedPack(
  request: APIRequestContext,
  options: { name?: string; price?: number; stamps?: number } = {},
): Promise<PackInfo> {
  const pack = await draftPack(request, await createAccount(request, "creator"), options);
  await rpc(request, `${STUDIO}/SubmitPack`, { packId: pack.id }, pack.creator);
  return pack;
}

/** A pack that went through review and is in the store. */
export async function publishedPack(
  request: APIRequestContext,
  options: { name?: string; price?: number; stamps?: number } = {},
): Promise<PackInfo> {
  const pack = await submittedPack(request, options);
  await rpc(request, `${REVIEW}/ApprovePack`, { packId: pack.id }, await adminAccount(request));
  return pack;
}

/** Takes a pack a test left waiting out of the shared review queue. */
export async function withdraw(request: APIRequestContext, pack: PackInfo): Promise<void> {
  await rpc(request, `${STUDIO}/UnpublishPack`, { packId: pack.id }, pack.creator).catch(() => {});
}

/** Buys the 100-coin package with the development payment provider. */
export async function grantCoins(request: APIRequestContext, to: Account): Promise<void> {
  const shop = await rpc<{ packages: { id: string; sku: string }[] }>(
    request,
    `${WALLET}/ListCoinPackages`,
    {},
    to,
  );
  const hundred = shop.packages.find((candidate) => candidate.sku === "coins_100");
  expect(hundred, "the seeded coins_100 package").toBeTruthy();
  await rpc(request, `${WALLET}/StartPurchase`, { packageId: hundred?.id }, to);
}
