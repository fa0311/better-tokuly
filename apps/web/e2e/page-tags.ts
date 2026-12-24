import type { APIRequestContext } from "@playwright/test";
import { expect } from "./support";

// What a crawler reads of a page: the card another product shows for its link (`src/lib/page-card.ts`).

/** The `<meta>` tags of a page as a crawler gets it: no session, no script run. */
export async function tagsOf(
  request: APIRequestContext,
  path: string,
): Promise<Record<string, string>> {
  const response = await request.get(path, { headers: { cookie: "", "accept-language": "ja" } });
  expect(response.status()).toBe(200);
  const html = await response.text();
  const tags: Record<string, string> = {};
  for (const [, , key, content] of html.matchAll(
    /<meta[^>]*?(property|name)="([^"]+)"[^>]*?content="([^"]*)"/g,
  ))
    if (key) tags[key] = (content ?? "").replaceAll("&amp;", "&");
  return tags;
}

/** The thing's own card: its title, what it is, its address and its type, open to search engines. */
export function expectOwnCard(
  tags: Record<string, string>,
  card: { path: string; title: string; description: string; type: string },
) {
  expect(tags["og:title"]).toBe(`${card.title} · Tokuly`);
  expect(tags["twitter:title"]).toBe(tags["og:title"]);
  expect(tags["og:description"]).toBe(card.description);
  expect(tags["og:type"]).toBe(card.type);
  expect(new URL(tags["og:url"] ?? "").pathname).toBe(card.path);
  expect(tags["og:site_name"]).toBe("Tokuly");
  expect(tags.robots).toBeUndefined();
}

/** The card's picture is one of the thing: it is there, a JPEG that fills 1200 × 630. */
export async function expectPicture(request: APIRequestContext, tags: Record<string, string>) {
  expect(tags["og:image"]).toContain("/api/media/card-image/");
  expect(tags["twitter:image"]).toBe(tags["og:image"]);
  expect(tags["og:image:width"]).toBe("1200");
  expect(tags["og:image:height"]).toBe("630");
  const picture = await request.get(tags["og:image"] ?? "");
  expect(picture.status()).toBe(200);
  expect(picture.headers()["content-type"]).toBe("image/jpeg");
  // A JPEG's first frame header (SOF0) holds its height and width.
  const jpeg = await picture.body();
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  expect([jpeg.readUInt16BE(frame + 7), jpeg.readUInt16BE(frame + 5)]).toEqual([1200, 630]);
}

/** The site's card: all a page says that names nothing everyone may see. */
export function expectSiteCard(tags: Record<string, string>) {
  expect(tags["og:title"]).toMatch(/^Tokuly — /);
  expect(tags["og:image"]).toMatch(/\/screenshots\/wide-map\.png$/);
  expect(tags["og:type"]).toBe("website");
  expect(tags.robots).toBe("noindex");
}
