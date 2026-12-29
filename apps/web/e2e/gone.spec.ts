import { expect, test } from "./support";

const NOTHING = "01a00000-0000-7000-8000-000000000000";

/** A page whose thing is gone, the words of its way on, and the list that leads to. */
const PAGES = [
  [`/moments/${NOTHING}`, "いまの瞬間へ", "/moments"],
  [`/collections/${NOTHING}`, "保存したものへ", "/bookmarks"],
  [`/playlist/${NOTHING}`, "再生リスト一覧へ", "/watch/playlists"],
  ["/clip/zzzzzzzzzzz", "ライブ一覧へ", "/live"],
  [`/places/${NOTHING}`, "場所の一覧へ", "/places"],
  [`/notes/lists/${NOTHING}`, "リスト一覧へ", "/notes/lists"],
  [`/notes/antennas/${NOTHING}`, "アンテナ一覧へ", "/notes/antennas"],
  [`/notes/channels/${NOTHING}`, "トピック一覧へ", "/notes/channels"],
] as const;

for (const [address, words, list] of PAGES)
  test(`${list}: what is gone leads to the list it belonged to`, async ({ page, me: _me }) => {
    await page.goto(address);
    await expect(page.getByText("もう見られないみたい")).toBeVisible();
    await page.getByRole("link", { name: words, exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === list);
  });
