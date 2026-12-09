import { createAccount, expect, rpc, signInAs, test } from "./support";

// Every kind of content that takes comments shows the same thread
// (`CommentThread`, `features/comments`); these are the surfaces that had none.

const PLAYLISTS = "tokuly.video.v1.PlaylistService";

const suffix = () => Math.random().toString(36).slice(2, 7);

test("a public playlist takes comments with the same thread as a video; a private one has none", async ({
  page,
  me: _me,
  request,
}) => {
  const owner = await createAccount(request, "lister");
  const { playlist } = await rpc<{ playlist: { id: string; shortId: string } }>(
    request,
    `${PLAYLISTS}/CreatePlaylist`,
    { title: `おすすめ ${suffix()}`, visibility: "VISIBILITY_PUBLIC" },
    owner,
  );
  const text = `いいリスト! ${suffix()}`;

  await page.goto(`/playlist/${playlist.shortId}`);
  const thread = page.getByTestId("comment-thread");
  await expect(thread.getByRole("heading", { name: /コメント/ })).toBeVisible();
  await thread.getByLabel("コメントを書く…").fill(text);
  await thread.getByRole("button", { name: "コメント", exact: true }).click();
  await expect(thread.getByTestId("comment").filter({ hasText: text })).toBeVisible();
  await expect(thread.getByTestId("comment-count")).toHaveText("1件");

  // A private list is the owner's alone: nothing to comment on.
  const { playlist: hidden } = await rpc<{ playlist: { shortId: string } }>(
    request,
    `${PLAYLISTS}/CreatePlaylist`,
    { title: `ひみつ ${suffix()}`, visibility: "VISIBILITY_PRIVATE" },
    owner,
  );
  await signInAs(page, owner);
  await page.goto(`/playlist/${hidden.shortId}`);
  await expect(page.getByRole("heading", { name: /ひみつ/ }).first()).toBeVisible();
  await expect(page.getByTestId("comment-thread")).toHaveCount(0);
});
