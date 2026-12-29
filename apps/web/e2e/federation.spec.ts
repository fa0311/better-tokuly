import type { Locator } from "@playwright/test";
import {
  activity,
  clip,
  options,
  photo,
  publicNote,
  question,
  startFediverse,
  vote,
} from "./fediverse";
import { throughOutside } from "./outside";
import {
  adminAccount,
  expect as baseExpect,
  createAccount,
  make,
  needsStandIn,
  PASSWORD,
  rpc,
  signInAs,
  test,
} from "./support";

// Following an account on another server: found by address, followed, and
// its public post in the following timeline, marked as from elsewhere, without
// the markup it was sent with, its picture and avatar from this server. The other server is a stand-in on this
// machine (see `fediverse.ts`), so these are `@stand-in`: the API has to federate and to reach loopback.

const expect = baseExpect.configure({ timeout: 20_000 });
const FEDERATION = "tokuly.federation.v1.FederationService";
const NOTES = "tokuly.notes.v1.NoteService";
const API_URL = process.env.TOKULY_E2E_API_URL;

test("an account elsewhere is found, followed, and its post reaches the following timeline @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  await needsFederation(request, me);
  await rpc(request, `${FEDERATION}/UpdateFederationSettings`, { enabled: true }, me);
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  try {
    await signInAs(page, me);
    await page.goto("/settings/federation");
    await page
      .getByRole("textbox", { name: "ほかのサーバーのアカウントを探す" })
      .fill(`@bob@${fediverse.host}`);
    await page.getByRole("button", { name: "探す" }).click();
    const card = page.getByTestId("remote-account").first();
    await expect(card).toContainText(`@bob@${fediverse.host}`);
    await expect(card).toContainText("ほかのサーバーからこんにちは");
    await expect(card).not.toContainText("alert");
    // Its avatar, header and emoji come from this server's image proxy; its fields are shown.
    const found = await rpc<{
      account: {
        avatar?: { url: string };
        header?: { url: string };
        fields: { name: string; value: string }[];
        emojis: { name: string; image?: { url: string } }[];
      };
    }>(request, `${FEDERATION}/LookUpRemoteAccount`, { address: `@bob@${fediverse.host}` }, me);
    expect(found.account.avatar?.url).toMatch(/\/media\/remote\//);
    expect(found.account.header?.url).toMatch(/\/media\/remote\//);
    expect(found.account.fields).toEqual([
      { name: "好きなもの", value: "夕焼け :sunset:" },
      { name: "Web", value: "example.org" },
    ]);
    expect(found.account.emojis.map((emoji) => emoji.name)).toEqual(["sunset"]);
    expect(found.account.emojis[0]?.image?.url).toMatch(/\/media\/remote\//);
    await expect(card.getByTestId("remote-fields")).toContainText("好きなもの");
    await expect(card.locator(`img[src*="${fediverse.host}"]`)).toHaveCount(0);
    // It can be reported like an account here.
    await card.getByRole("button", { name: "通報する" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(`@bob@${fediverse.host}`);
    await dialog.getByRole("radio", { name: /スパム/ }).click();
    await dialog.getByRole("button", { name: "通報する" }).click();
    await expect(page.getByText("通報を受け付けたよ")).toBeVisible();
    await card.getByRole("button", { name: "フォロー", exact: true }).click();
    await expect(card.getByRole("button", { name: "申請中" })).toBeVisible();

    // The Follow arrives signed; bob's server accepts and posts.
    await expect
      .poll(() => fediverse.received.find((received) => received.type === "Follow"))
      .toBeTruthy();
    const follow = fediverse.received.find((received) => received.type === "Follow");
    expect(await fediverse.post("bob", activity(fediverse, "bob", "Accept", follow))).toBe(202);
    const note = {
      ...publicNote(
        fediverse,
        "bob",
        '<p>ほかのサーバーから<b>やっほー</b>!<script>alert(1)</script> <a href="https://example.org/">リンク</a></p>',
      ),
      attachment: [photo(fediverse, "夕焼けの山"), clip(fediverse, "夕焼けの動画")],
    };
    expect(await fediverse.post("bob", activity(fediverse, "bob", "Create", note))).toBe(202);

    await page.goto("/notes?tab=following");
    const post = page.getByTestId("remote-note").first();
    // As its author wrote it: Tokuly's own copy has the full-width ！, somebody's words are not changed.
    await expect(post).toContainText("ほかのサーバーからやっほー!");
    // As its author wrote it: Tokuly's own copy has the full-width ！, somebody's words are not changed.
    await expect(post).toContainText("ほかのサーバー");
    await expect(post).toContainText(`@bob@${fediverse.host}`);
    await expect(post).not.toContainText("alert");
    await expect(post.getByRole("link", { name: "リンク" })).toHaveAttribute(
      "href",
      "https://example.org/",
    );
    // Pictures come from this server's image proxy, never from bob's (the
    // proxy does not reach the stand-in on loopback: the description stays).
    if (throughOutside) await showsPicture(post.getByRole("img", { name: "夕焼けの山" }));
    else await expect(post).toContainText("夕焼けの山");
    await expect(post.locator(`img[src*="${fediverse.host}"]`)).toHaveCount(0);
    // Its video is streamed by this server too, never loaded from bob's (the
    // stream does not reach the stand-in on loopback either).
    await expect(post.locator(`video[src*="${fediverse.host}"]`)).toHaveCount(0);
    const timeline = await rpc<{
      entries: {
        note: {
          remote?: {
            images: { image: { url: string }; alt: string }[];
            media: { kind: string; url: string; alt: string }[];
          };
        };
      }[];
    }>(request, "tokuly.notes.v1.NoteService/GetFollowingTimeline", {}, me);
    const images = timeline.entries[0]?.note.remote?.images ?? [];
    expect(images.map((image) => image.alt)).toEqual(["夕焼けの山"]);
    expect(images[0]?.image.url).toMatch(/\/media\/remote\//);
    const media = timeline.entries[0]?.note.remote?.media ?? [];
    expect(media.map((item) => [item.kind, item.alt])).toEqual([
      ["REMOTE_MEDIA_KIND_VIDEO", "夕焼けの動画"],
    ]);
    expect(media[0]?.url).toMatch(/\/media\/remote\/video\//);
    // Read-only: no like or renote here.
    await expect(post.getByRole("button", { name: /いいね/ })).toHaveCount(0);
  } finally {
    await fediverse.close();
  }
});

/** The picture has arrived in the browser. */
async function showsPicture(picture: Locator) {
  await picture.scrollIntoViewIfNeeded();
  await expect
    .poll(() => picture.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
}

/** Fails unless the API is on this machine and federates (`fediverse.ts`). */
async function needsFederation(request: Parameters<typeof rpc>[0], me: Parameters<typeof rpc>[3]) {
  const { settings } = await rpc<{ settings: { unavailableReason?: string } }>(
    request,
    `${FEDERATION}/GetFederationSettings`,
    {},
    me,
  );
  needsStandIn(
    settings.unavailableReason !== "FEDERATION_UNAVAILABLE_REASON_SERVER",
    "TOKULY_FEDERATION_ENABLED=true and TOKULY_FEDERATION_ALLOW_LOOPBACK=true",
  );
  needsStandIn(
    Boolean(API_URL),
    "its own address in TOKULY_E2E_API_URL (`scratch.sh env` sets it)",
  );
}

test("a poll of ours goes to other servers, whose votes count, and says when they show its results @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  await needsFederation(request, me);
  const { settings } = await rpc<{ settings: { actorUrl: string } }>(
    request,
    `${FEDERATION}/UpdateFederationSettings`,
    { enabled: true },
    me,
  );
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  const created = () => fediverse.received.find(({ type }) => type === "Create");
  try {
    const follow = activity(fediverse, "bob", "Follow", settings.actorUrl);
    expect(await fediverse.post("bob", follow)).toBe(202);

    await signInAs(page, me);
    await page.goto("/notes?tab=home");
    await make(page, "ノートを書く");
    const composer = page.getByRole("dialog");
    await composer.getByRole("textbox", { name: "今何してる？" }).fill("どっちにする？");
    await composer.getByRole("button", { name: "アンケート" }).click();
    await composer.getByRole("textbox", { name: "選択肢1" }).fill("うみ");
    await composer.getByRole("textbox", { name: "選択肢2" }).fill("やま");
    const line = composer.getByText("ほかのサーバーの人には、終わるまで結果は見えないよ");
    await composer.getByRole("combobox", { name: "結果を見られるのは" }).click();
    await page.getByRole("option", { name: "投票したあと" }).click();
    // Said where the note would go to them.
    for (const [audience, lines] of [
      [/^フォロワー/, 0],
      [/^みんな/, 1],
    ] as const) {
      await composer.getByRole("button", { name: "見られる人" }).click();
      const audiences = page.getByRole("dialog", { name: "見られる人" });
      await audiences.getByRole("radio", { name: audience }).click();
      await audiences.getByRole("button", { name: "これでOK" }).click();
      await expect(line).toHaveCount(lines);
    }
    await composer.getByRole("button", { name: "ノートする", exact: true }).click();

    await expect.poll(created).toBeTruthy();
    const asked = created()?.object as { id: string };
    expect(asked).toMatchObject({
      type: "Question",
      oneOf: ["うみ", "やま"].map((name) => ({
        type: "Note",
        name,
        replies: { type: "Collection" },
      })),
    });
    expect(JSON.stringify(asked)).not.toContain("totalItems");
    const poll = { question: asked.id, author: settings.actorUrl };
    expect(await fediverse.post("bob", vote(fediverse, "bob", poll, "やま"))).toBe(202);
    await page.reload();
    const shown = page.getByTestId("note").first().getByTestId("poll");
    await expect(shown).toContainText("1人が投票");
    await shown.getByRole("button", { name: "うみ" }).click();
    await expect(shown).toContainText("2人が投票");
    await expect(shown).toContainText("50%");
  } finally {
    await fediverse.close();
  }
});

test("a poll elsewhere is voted in from here, and says how old its counts are and what did not arrive @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  await needsFederation(request, me);
  await rpc(request, `${FEDERATION}/UpdateFederationSettings`, { enabled: true }, me);
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  const received = (type: string) => fediverse.received.filter((each) => each.type === type);
  const send = async (type: string, object: unknown) =>
    expect(await fediverse.post("bob", activity(fediverse, "bob", type, object))).toBe(202);
  try {
    await rpc(
      request,
      `${FEDERATION}/FollowRemoteAccount`,
      { actorUrl: fediverse.actor("bob") },
      me,
    );
    await expect.poll(() => received("Follow").length).toBe(1);
    await send("Accept", received("Follow")[0]);
    const asked = question(fediverse, "bob", "<p>どっちが好き？</p>", { いぬ: 3, ねこ: 6 });
    await send("Create", asked);

    await signInAs(page, me);
    await page.goto("/notes?tab=following");
    const poll = page.getByTestId("remote-note").first().getByTestId("poll");
    await expect(poll).toContainText("9人が投票");
    await expect(poll).toContainText("たった今の集計だよ");
    await expect(poll).toContainText("投票は相手のサーバーに送られて、あとから変えられないよ");
    await poll.getByRole("button", { name: "いぬ" }).click();
    await expect(poll).toContainText("10人が投票");
    await expect(poll).toContainText("40%");
    await expect(poll.getByRole("button")).toHaveCount(0);
    // To bob alone, with what he called the choice.
    await expect.poll(() => received("Create").length).toBe(1);
    expect(received("Create")[0]).toMatchObject({
      to: [fediverse.actor("bob")],
      object: { name: "いぬ", inReplyTo: asked.id, to: [fediverse.actor("bob")] },
    });

    // His server counts on, and then ends it.
    await send("Update", { ...asked, votersCount: 20, oneOf: options({ いぬ: 15, ねこ: 5 }) });
    await page.reload();
    await expect(poll).toContainText("20人が投票");
    await expect(poll).toContainText("75%");
    await send("Update", { ...asked, votersCount: 20, closed: new Date().toISOString() });
    await page.reload();
    await expect(poll).toContainText("終了");

    // A poll of a server that refuses this one: the vote is said not to have arrived.
    fediverse.refuse(true);
    await send(
      "Create",
      question(fediverse, "bob", "<p>つぎのやつ</p>", { "たけのこ :sunset:": 1, きのこ: 1 }),
    );
    await page.reload();
    await expect(page.getByTestId("remote-note")).toHaveCount(2);
    await poll.getByRole("button", { name: "きのこ" }).click();
    await expect(poll).toContainText("3人が投票");
    await expect(async () => {
      await page.reload();
      await expect(poll).toContainText("相手のサーバーに届かなくて、投票できなかったよ", {
        timeout: 2000,
      });
    }).toPass();
    await expect(poll).toContainText("2人が投票");

    // Bob changes a choice while the poll is on screen: nothing is sent for what was read, and the poll is shown anew.
    fediverse.refuse(false);
    const changing = question(fediverse, "bob", "<p>おやつは？</p>", { りんご: 1, みかん: 1 });
    await send("Create", changing);
    await page.reload();
    await expect(page.getByTestId("remote-note")).toHaveCount(3);
    const votesSent = received("Create").length;
    await expect(poll).toContainText("みかん");
    // While the vote is on its way: told before, the page would show the new choices by itself.
    await page.route(
      "**/tokuly.notes.v1.NoteService/VotePoll",
      async (route) => {
        await send("Update", {
          ...changing,
          oneOf: options({ りんご: 0, ぶどう: 0 }),
          votersCount: 0,
        });
        await route.continue();
      },
      { times: 1 },
    );
    await poll.getByRole("button", { name: "みかん" }).click();
    await expect(page.getByText("選択肢が変わったよ。もう一度えらんでね")).toBeVisible();
    await expect(poll.getByRole("button")).toHaveText([/^りんご/, /^ぶどう/]);
    expect(received("Create").length).toBe(votesSent);
    await poll.getByRole("button", { name: "ぶどう" }).click();
    await expect.poll(() => received("Create").length).toBe(votesSent + 1);
    expect(received("Create").at(-1)).toMatchObject({ object: { name: "ぶどう" } });

    // More choices than are shown here: a link to the post instead.
    const many = Object.fromEntries(Array.from({ length: 51 }, (_, index) => [`${index}番`, 0]));
    await send("Create", question(fediverse, "bob", "<p>たくさん</p>", many));
    await page.reload();
    const newest = page.getByTestId("remote-note").first();
    await expect(newest).toContainText("たくさん");
    await expect(
      newest.getByRole("link", { name: "アンケートは元の投稿で見てね" }),
    ).toHaveAttribute("href", /^http/);
  } finally {
    await fediverse.close();
  }
});

test("a like from elsewhere counts on the note, and staff can suspend its server @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}, testInfo) => {
  // The staff decision is one per server: one browser size makes it.
  test.skip(testInfo.project.name !== "desktop", "a server's policy is global");
  await needsFederation(request, me);
  await rpc(request, `${FEDERATION}/UpdateFederationSettings`, { enabled: true }, me);
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  try {
    const rules = await rpc<{ version: number }>(
      request,
      "tokuly.notes.v1.NoteService/GetNoteRules",
      {},
      me,
    );
    await rpc(
      request,
      "tokuly.notes.v1.NoteService/AgreeToNoteRules",
      { version: rules.version },
      me,
    );
    const { note } = await rpc<{ note: { id: string } }>(
      request,
      "tokuly.notes.v1.NoteService/CreateNote",
      { text: "ほかのサーバーにも届くかな？", visibility: "VISIBILITY_PUBLIC" },
      me,
    );
    const noteUrl = `${new URL(baseURL ?? "").origin}/ap/notes/${note.id}`;
    // The note is published to other servers by a worker a moment later: like until it counts.
    await expect
      .poll(async () => {
        await fediverse.post("bob", activity(fediverse, "bob", "Like", noteUrl));
        const got = await rpc<{ note: { counters?: { likeCount?: string } } }>(
          request,
          "tokuly.notes.v1.NoteService/GetNote",
          { noteId: note.id },
          me,
        );
        return got.note.counters?.likeCount ?? "0";
      })
      .toBe("1");
    await signInAs(page, me);
    await page.goto(`/notes/${note.id}`);
    await expect(page.getByTestId("note").first()).toContainText("1");

    // A moderator suspends bob's server: the like goes with it.
    const admin = await adminAccount(request);
    await signInAs(page, admin);
    await page.goto("/admin/federation");
    await page.getByRole("searchbox", { name: "ホストで探す" }).fill(fediverse.host);
    const row = page.getByTestId("instance").filter({ hasText: fediverse.host });
    await row.getByRole("button", { name: "変更" }).click();
    await page.getByRole("radio", { name: /停止/ }).check();
    await page.getByRole("textbox", { name: /理由/ }).fill("テスト用のサーバー");
    await page.getByRole("button", { name: "決める" }).click();
    await expect(row).toContainText("停止");
    await expect(page.getByTestId("instance-action").first()).toContainText("テスト用のサーバー");
    const after = await rpc<{ note: { counters?: { likeCount?: string } } }>(
      request,
      "tokuly.notes.v1.NoteService/GetNote",
      { noteId: note.id },
      me,
    );
    expect(after.note.counters?.likeCount ?? "0").toBe("0");
  } finally {
    await fediverse.close();
  }
});

test("an account elsewhere that moved leads to the new one, in place of following it @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  await needsFederation(request, me);
  await rpc(request, `${FEDERATION}/UpdateFederationSettings`, { enabled: true }, me);
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  const open = (name: string) => page.goto(`/fediverse/@${name}@${fediverse.host}`);
  const card = page.getByTestId("remote-account").first();
  const follow = card.getByRole("button", { name: "フォロー", exact: true });
  try {
    await signInAs(page, me);
    fediverse.move("carol", "carol2", true);
    fediverse.move("dave", "mallory", false);

    await open("carol");
    await expect(card).toContainText(`@carol2@${fediverse.host} に引っ越したよ`);
    await expect(follow).toHaveCount(0);
    await card.getByRole("link", { name: "新しいアカウントを見る" }).click();
    await expect(page).toHaveURL(/carol2/);
    await expect(follow).toBeVisible();
    await expect(card.getByTestId("remote-moved")).toHaveCount(0);

    // The account it names does not say so too: nobody is sent there.
    await open("dave");
    await expect(card).toContainText("このアカウントはもう使われていないよ");
    await expect(card).not.toContainText("mallory");
    await expect(follow).toHaveCount(0);

    // Who follows an account that moves keeps the follow, and sees the same line.
    await open("erin");
    await follow.click();
    await expect(card.getByRole("button", { name: "申請中" })).toBeVisible();
    fediverse.move("erin", "erin2", true);
    const update = activity(fediverse, "erin", "Update", fediverse.document("erin"));
    expect(await fediverse.post("erin", update)).toBe(202);
    await page.reload();
    await expect(card.getByTestId("remote-moved")).toContainText(`@erin2@${fediverse.host}`);
    await expect(card.getByRole("button", { name: "申請中" })).toBeVisible();
    await page.goto("/settings/federation");
    await expect(card).toContainText(`@erin2@${fediverse.host} に引っ越したよ`);
    await card.getByTestId("remote-moved").click();
    await expect(page).toHaveURL(/erin2/);
  } finally {
    await fediverse.close();
  }
});

test("an account its own server suspended says so, can be left, and is whole again after @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  test.setTimeout(150_000);
  await needsFederation(request, me);
  await rpc(request, `${FEDERATION}/UpdateFederationSettings`, { enabled: true }, me);
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  const tell = async (suspended: boolean) => {
    fediverse.suspend("bob", suspended);
    const update = activity(fediverse, "bob", "Update", fediverse.document("bob"));
    expect(await fediverse.post("bob", update)).toBe(202);
  };
  const rows = page.getByTestId("remote-account");
  const row = rows.filter({ hasText: "bob" });
  /** The row without its line of words, which is as long as the address: the rest is the same for everybody. */
  const around = () =>
    row.evaluate(
      (it) => it.getBoundingClientRect().height - (it.querySelector("p")?.offsetHeight ?? 0),
    );
  const why = "このアカウントは、元のサーバーで停止されているよ";
  try {
    await signInAs(page, me);
    for (const name of ["alice", "bob"]) {
      const actorUrl = fediverse.actor(name);
      await rpc(request, `${FEDERATION}/FollowRemoteAccount`, { actorUrl }, me);
    }
    await page.goto("/settings/federation");
    await expect(rows).toHaveCount(2);
    const before = await around();

    await tell(true);
    await page.reload();
    await expect(row).toContainText("元のサーバーで停止中");
    await expect(row).toContainText(`@bob@${fediverse.host}`);
    expect(await around()).toBe(before);
    await row.getByRole("link").click();
    await expect(page.getByTestId("remote-closed")).toHaveText(why);
    await expect(rows).not.toContainText("こんにちは");

    await tell(false);
    await page.reload();
    await expect(rows).toContainText("こんにちは");
    await expect(page.getByTestId("remote-closed")).toHaveCount(0);

    await tell(true);
    await page.reload();
    await rows.getByRole("button", { name: "申請中" }).click();
    await page.getByRole("menuitem", { name: "フォローをやめる" }).click();
    const follow = rows.getByRole("button", { name: "フォロー", exact: true });
    await expect(follow).toHaveAttribute("aria-disabled", "true");
    // Playwright waits for `aria-disabled` to go; a person's press does not.
    await follow.click({ force: true });
    await expect(page.locator("[data-sonner-toast]").filter({ hasText: why })).toBeVisible();
    await page.goto("/settings/federation");
    await expect(rows).toHaveCount(1);
    // An `Undo` waits a minute from its `Follow`, so that the other server is done with that one
    // (`AFTER_THE_FIRST` in the backend's delivery.rs).
    await expect
      .poll(() => fediverse.received.filter((received) => received.type === "Undo").length, {
        timeout: 90_000,
      })
      .toBe(1);
  } finally {
    await fediverse.close();
  }
});

test("an account names another one of its owner's, moves to it, and comes back @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  await needsFederation(request, me);
  await signInAs(page, me);
  await page.goto("/settings/move");
  // Without federation there is only the way to turn it on.
  await expect(page.getByRole("link", { name: "連合の設定をひらく" })).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  const { settings } = await rpc<{ settings: { actorUrl: string } }>(
    request,
    `${FEDERATION}/UpdateFederationSettings`,
    { enabled: true },
    me,
  );
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  const received = (type: string) => fediverse.received.filter((each) => each.type === type);
  try {
    const follow = activity(fediverse, "bob", "Follow", settings.actorUrl);
    expect(await fediverse.post("bob", follow)).toBe(202);
    await expect.poll(() => received("Accept").length).toBe(1);

    await page.reload();
    const old = page.getByRole("textbox", { name: "前のアカウント" });
    await old.fill("だれか");
    await page.getByRole("button", { name: "登録", exact: true }).click();
    await expect(page.getByText("アドレスは @name@server.example の形で入れてね")).toBeVisible();
    await old.fill(`carol@${fediverse.host}`);
    await page.getByRole("button", { name: "登録", exact: true }).click();
    const alias = page.getByTestId("account-alias");
    await expect(alias).toContainText(`@carol@${fediverse.host}`);
    await expect(old).toHaveValue("");
    await alias.getByRole("button", { name: /外す/ }).click();
    await expect(alias).toHaveCount(0);

    // The new account does not name this one yet: said under the field, and nothing happens.
    const target = page.getByRole("textbox", { name: "引っ越し先のアカウント" });
    await target.fill(`@yui@${fediverse.host}`);
    const check = page.getByRole("button", { name: "確かめる" });
    await check.click();
    await expect(page.getByText(/このアカウントが登録されていないよ/)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    fediverse.alias("yui", settings.actorUrl);
    await check.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(`@yui@${fediverse.host}`);
    await expect(dialog).toContainText("移ったフォロワーは戻ってこないよ");
    const password = dialog.getByRole("textbox", { name: "いまのパスワード" });
    await password.fill("wrong horse");
    await dialog.getByRole("button", { name: "引っ越す" }).click();
    await expect(password).toHaveAttribute("aria-invalid", "true");
    expect(received("Move")).toHaveLength(0);
    await password.fill(PASSWORD);
    await dialog.getByRole("button", { name: "引っ越す" }).click();
    await expect(page.getByTestId("move-moved")).toContainText(
      `@yui@${fediverse.host} に引っ越したよ`,
    );
    await expect(target).toHaveCount(0);
    // Its followers' server is told once the new account confirmed it again.
    await expect.poll(() => received("Move")[0]?.target).toBe(fediverse.actor("yui"));

    // On the profile, for someone else: where it went, no follow button, and the new one to follow.
    const other = await createAccount(request, "moved-seen");
    await rpc(request, `${FEDERATION}/UpdateFederationSettings`, { enabled: true }, other);
    const visitor = await page.context().browser()?.newContext({ baseURL });
    if (!visitor) throw new Error("no browser");
    const seen = await visitor.newPage();
    await signInAs(seen, other);
    await seen.goto(`/u/${me.handle}`);
    const notice = seen.getByTestId("profile-moved");
    await expect(notice).toContainText(`@yui@${fediverse.host} に引っ越したよ`);
    await expect(seen.getByTestId("follow-button")).toHaveCount(0);
    await notice.getByRole("button", { name: "フォロー", exact: true }).click();
    await expect(notice.getByRole("button", { name: "申請中" })).toBeVisible();
    await expect.poll(() => received("Follow")[0]?.object).toBe(fediverse.actor("yui"));

    await page.getByRole("button", { name: "引っ越しを取り消す" }).click();
    await expect(dialog).toContainText("移ったフォロワーは戻ってこないよ");
    await password.fill("wrong horse");
    await dialog.getByRole("button", { name: "引っ越しを取り消す" }).click();
    await expect(password).toHaveAttribute("aria-invalid", "true");
    await password.fill(PASSWORD);
    await dialog.getByRole("button", { name: "引っ越しを取り消す" }).click();
    await expect(page.getByTestId("move-moved")).toHaveCount(0);
    await expect(page.getByTestId("move-wait")).toContainText("次に引っ越せるのは");
    await seen.reload();
    await expect(seen.getByTestId("follow-button")).toBeVisible();
    await expect(notice).toHaveCount(0);
    await visitor.close();
  } finally {
    await fediverse.close();
  }
});

test("a locked account is asked before anybody elsewhere follows it, and its answer reaches their server @stand-in", async ({
  page,
  request,
  me,
  baseURL,
}) => {
  await needsFederation(request, me);
  const { settings } = await rpc<{ settings: { actorUrl: string } }>(
    request,
    `${FEDERATION}/UpdateFederationSettings`,
    { enabled: true },
    me,
  );
  await rpc(
    request,
    "tokuly.social.v1.FollowService/UpdateFollowSettings",
    { settings: { locked: true } },
    me,
  );
  const fediverse = await startFediverse(API_URL ?? "", new URL(baseURL ?? "").host);
  const answered = (type: string, name: string) =>
    fediverse.received.filter(
      (one) =>
        one.type === type && (one.object as { actor?: string }).actor === fediverse.actor(name),
    ).length;
  try {
    await signInAs(page, me);
    await page.goto("/friends/follow-requests");
    await expect(page.getByText("届いているフォローリクエストはないよ")).toBeVisible();
    // They come in while the page is open.
    for (const name of ["haruka", "mei"])
      expect(
        await fediverse.post(name, activity(fediverse, name, "Follow", settings.actorUrl)),
      ).toBe(202);
    const rows = page.getByTestId("remote-follow-request");
    await expect(rows).toHaveCount(2);
    const haruka = rows.filter({ hasText: `@haruka@${fediverse.host}` });
    const mei = rows.filter({ hasText: `@mei@${fediverse.host}` });
    await expect(page.getByText(/削除すると相手のサーバーに伝わるよ/)).toBeVisible();
    expect(answered("Accept", "haruka") + answered("Reject", "mei")).toBe(0);

    await haruka.getByRole("button", { name: "承認" }).click();
    await expect(haruka).toHaveCount(0);
    await mei.getByRole("button", { name: "削除" }).click();
    await expect(mei).toHaveCount(0);
    await expect(page.getByText("届いているフォローリクエストはないよ")).toBeVisible();
    await expect.poll(() => answered("Accept", "haruka")).toBe(1);
    await expect.poll(() => answered("Reject", "mei")).toBe(1);

    await page.goto("/settings/federation");
    await expect(page.getByText(`@haruka@${fediverse.host}`)).toBeVisible();
    await expect(page.getByText(`@mei@${fediverse.host}`)).toHaveCount(0);
  } finally {
    await fediverse.close();
  }
});
