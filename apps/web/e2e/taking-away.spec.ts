import type { Page } from "@playwright/test";
import { atRest, refuseLater } from "./answers";
import { createCommunity } from "./communities";
import { refusal, refusedKeepsFocus, tabTo } from "./keyboard";
import {
  adminAccount,
  befriend,
  createAccount,
  createSharingAccount,
  expect,
  focusOfPress,
  rpc,
  shareHere,
  tabKey,
  test,
} from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

/** What takes something away asks first, and the question stays until the server has answered. */
test("a note's deletion: the question waits for the answer, a refusal leaves it to be said again, a yes leaves the page", async ({
  page,
  request,
  me,
  server,
}) => {
  const text = `けす ${me.handle}`;
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  await page.goto(`/notes/${note.id}`);
  const ask = async () => {
    await page.getByRole("button", { name: "メニュー" }).first().click();
    await page.getByRole("menuitem", { name: "削除する" }).click();
  };
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "削除する" });

  const refuse = await refuseLater(server, `${NOTES}/DeleteNote`);
  await ask();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  // Nothing else closes it while the answer is on its way.
  await page.keyboard.press("Escape");
  await expect(question.getByRole("button", { name: "キャンセル" })).toBeDisabled();
  await expect(yes).toBeVisible();
  await atRest(page);
  const stood = await yes.boundingBox();
  refuse();
  // Said over the question, which is there to be said again, its button where it was.
  await expect(refusal(page)).toHaveCount(1);
  await expect(yes).not.toHaveAttribute("aria-busy", "true");
  await expect(yes).toBeEnabled();
  await expect(focusOfPress(yes, question)).toBeFocused();
  expect(await yes.boundingBox()).toEqual(stood);
  await page.screenshot({ path: test.info().outputPath("refused.png") });

  await server.unroute(`**/api/${NOTES}/DeleteNote`);
  await yes.click();
  await expect(page).not.toHaveURL(new RegExp(note.id));
  await expect(question).toHaveCount(0);
});

test("an unblocking: the question waits for the answer, and stays after a refusal", async ({
  page,
  request,
  me,
  server,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const row = page.getByTestId("blocked-user");
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });

  const refuse = await refuseLater(server, "tokuly.social.v1.FriendService/UnblockUser");
  await row.getByRole("button", { name: "ブロックを解除" }).click();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  refuse();
  await expect(refusal(page)).toHaveCount(1);
  await expect(yes).toBeEnabled();
  // The keyboard is in the question still, at what was refused.
  await expect(focusOfPress(yes, question)).toBeFocused();
  // Left instead of tried again: nothing has changed.
  await question.getByRole("button", { name: "キャンセル" }).click();
  await expect(question).toHaveCount(0);
  await expect(row).toHaveCount(1);

  await server.unroute("**/api/tokuly.social.v1.FriendService/UnblockUser");
  await row.getByRole("button", { name: "ブロックを解除" }).click();
  await yes.click();
  await expect(question).toHaveCount(0);
  await expect(row).toHaveCount(0);
});

test("a question answered by the keyboard: after a refusal the next Tab and Escape are in it", async ({
  page,
  request,
  me,
  server,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const opener = page.getByTestId("blocked-user").getByRole("button", { name: "ブロックを解除" });
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });

  const refuse = await refuseLater(server, "tokuly.social.v1.FriendService/UnblockUser");
  await opener.focus();
  await page.keyboard.press("Enter");
  await yes.focus();
  await page.keyboard.press("Enter");
  await expect(yes).toHaveAttribute("aria-busy", "true");
  refuse();
  // The refusal is in: a key pressed before it is another case.
  await expect(yes).toBeEnabled();
  await expect(yes).toBeFocused();
  await page.keyboard.press(`Shift+${tabKey(page)}`);
  await expect(question.getByRole("button", { name: "キャンセル" })).toBeFocused();
  // Left, the focus is back where the question was opened.
  await page.keyboard.press("Escape");
  await expect(question).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("a question whose answer is on its way keeps the keyboard, takes no second yes, and nothing in it moves", async ({
  page,
  request,
  me,
  server,
}) => {
  const other = await createAccount(request, "Unblocked");
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await page.goto("/settings/privacy/blocked");
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "ブロックを解除" });
  const sent: string[] = [];
  page.on("request", (one) => {
    if (one.url().endsWith("/UnblockUser")) sent.push(one.url());
  });

  const refuse = await refuseLater(server, "tokuly.social.v1.FriendService/UnblockUser");
  await page.getByTestId("blocked-user").getByRole("button", { name: "ブロックを解除" }).focus();
  await page.keyboard.press("Enter");
  await yes.focus();
  await atRest(page);
  const stood = await yes.boundingBox();
  await page.keyboard.press("Enter");
  await expect(yes).toHaveAttribute("aria-busy", "true");
  // The browser takes the focus from a button that is off as it draws.
  await atRest(page);
  await expect(yes).toBeFocused();
  // Nothing else in it takes the focus now, and nothing behind it may.
  for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await expect(yes).toBeFocused();
  }
  await page.keyboard.press("Enter");
  expect(await yes.boundingBox()).toEqual(stood);
  await page.mouse.move(stood!.x + stood!.width / 2, stood!.y + stood!.height / 2);
  await atRest(page);
  const pointed = await yes.boundingBox();
  await page.mouse.down();
  await atRest(page);
  expect(await yes.boundingBox()).toEqual(pointed);
  await page.mouse.up();
  refuse();
  await expect(yes).toBeEnabled();
  await expect(focusOfPress(yes, question)).toBeFocused();
  expect(sent).toHaveLength(1);
});

/** The question or form that is open, answered with its last button. */
async function answer(page: Page, words: string) {
  const dialog = page.getByRole("dialog");
  await tabTo(page, dialog.getByRole("button", { name: words }));
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
}

test("by the keyboard alone: a person unblocked leaves the focus with the next, the last one with the page's part", async ({
  page,
  request,
  me,
}) => {
  for (const name of ["Unblocked", "Unblocked too"]) {
    const other = await createAccount(request, name);
    await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  }
  await page.goto("/settings/privacy/blocked");
  const rows = page.getByTestId("blocked-user");
  for (const left of [1, 0]) {
    await tabTo(page, rows.first().getByRole("button", { name: "ブロックを解除" }));
    await page.keyboard.press("Enter");
    await answer(page, "ブロックを解除");
    await expect(rows).toHaveCount(left);
    await expect((left ? rows : page.getByRole("main")).locator(":focus")).toHaveCount(1);
  }
});

test("by the keyboard alone: a question taken back leaves the focus with the one that has its place", async ({
  page,
  request,
  me,
}) => {
  const box = "tokuly.ask.v1.QuestionBoxService";
  const owner = await createAccount(request, "hakonushi");
  await rpc(
    request,
    `${box}/UpdateSettings`,
    { boxOpen: true, audience: "ASKER_AUDIENCE_SIGNED_IN" },
    owner,
  );
  for (const text of ["いち", "に"])
    await rpc(request, `${box}/AskQuestion`, { user: owner.userId, text }, me);
  await page.goto("/ask/sent");
  const rows = page.getByTestId("sent-row");
  await expect(rows).toHaveCount(2);
  await tabTo(page, rows.first().getByRole("button", { name: "取り消す" }));
  await page.keyboard.press("Enter");
  await answer(page, "取り消す");
  await expect(rows).toHaveCount(1);
  await expect(rows.locator(":focus")).toHaveCount(1);
});

test("by the keyboard alone: a payout asked for and taken back leaves the focus where it was asked", async ({
  page,
  request,
  me,
}) => {
  await rpc(
    request,
    "tokuly.wallet.v1.WalletAdminService/AdjustBalance",
    {
      userId: me.userId,
      account: "LEDGER_ACCOUNT_EARNINGS",
      delta: "2500",
      reason: "e2e: earnings for a payout test",
    },
    await adminAccount(request),
  );
  await page.goto("/wallet/earnings");
  const available = page.getByRole("region", { name: "出金できる収益" });
  const ask = available.getByRole("button", { name: "出金を申請する" });
  await tabTo(page, ask);
  await page.keyboard.press("Enter");
  const form = page.getByRole("dialog");
  await tabTo(page, form.getByLabel("受け取り先"));
  await page.keyboard.type("Test Bank 001");
  await answer(page, "申請する");
  await expect(ask).toBeDisabled();
  // The button is off now: the part it stands in says why.
  await expect(available).toBeFocused();

  const back = page.getByRole("button", { name: "申請を取り消す" });
  await tabTo(page, back);
  await page.keyboard.press("Enter");
  await answer(page, "取り消す");
  await expect(back).toHaveCount(0);
  await expect(page.getByRole("link", { name: "くわしく" })).toBeFocused();
});

test("by the keyboard alone: an SOS that was sent leaves the focus with what ends it", async ({
  page,
  request,
  me,
}) => {
  await befriend(request, me, await createSharingAccount(request, "Aoi"));
  await page.goto("/map");
  await shareHere(page);
  await page.getByRole("button", { name: "もっと", exact: true }).click();
  await page.getByRole("menuitem", { name: "SOS" }).click();
  const sheet = page.getByTestId("sos-sheet");
  // It takes the focus as it comes up.
  await atRest(page);
  await tabTo(page, page.getByTestId("sos-hold"));
  await page.keyboard.down("Enter");
  await expect(page.getByTestId("sos-countdown")).toBeVisible();
  await page.keyboard.up("Enter");
  await tabTo(page, page.getByRole("button", { name: "いますぐ送る" }));
  await page.keyboard.press("Enter");
  const over = sheet.getByRole("button", { name: "もう大丈夫" });
  await expect(over).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(over).toHaveCount(0);
});

test("by the keyboard alone: a profile's only note, pinned, deleted leaves the focus in the part it stood in", async ({
  page,
  request,
  me,
}) => {
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text: `ひとつだけ ${me.handle}`, visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  await rpc(request, `${NOTES}/PinNote`, { noteId: note.id }, me);
  await page.goto(`/u/${me.handle}`);
  const part = page.getByRole("region", { name: "ノート", exact: true });
  const row = part.getByTestId("note");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("固定されたノート");
  await tabTo(page, row.getByRole("button", { name: "メニュー" }));
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "削除する" }).focus();
  await page.keyboard.press("Enter");
  await answer(page, "削除する");
  await expect(row).toHaveCount(0);
  // What stands there now is the page's words for a profile without notes, and the button under them.
  await expect(part.locator(":focus")).toHaveCount(1);
});

test("by the keyboard alone: a request to follow answered with its button leaves the focus in the list", async ({
  page,
  request,
  me,
  server,
}) => {
  const FOLLOW = "tokuly.social.v1.FollowService";
  await rpc(request, `${FOLLOW}/UpdateFollowSettings`, { settings: { locked: true } }, me);
  for (const name of ["Aoi", "Haru"]) {
    const other = await createAccount(request, name);
    await rpc(request, `${FOLLOW}/Follow`, { userId: me.userId }, other);
  }
  await page.goto("/friends/follow-requests");
  const rows = page.getByTestId("follow-request");
  await expect(rows).toHaveCount(2);
  // The list is read again after each answer, which takes its time: the next one is answered meanwhile.
  await server.route(/FollowService\/ListFollowRequests$/, () => {});
  for (const [at, words] of ["承認", "削除"].entries()) {
    await tabTo(page, rows.nth(at).getByRole("button", { name: words }));
    await page.keyboard.press("Enter");
    await expect(rows.nth(at).getByTestId("decided")).toBeVisible();
    await expect(rows.nth(at).locator(":focus")).toHaveCount(1);
  }
});

test("by the keyboard alone: a refused answer to who asked to follow leaves the focus on its button", async ({
  page,
  request,
  me,
  server,
}) => {
  const FOLLOW = "tokuly.social.v1.FollowService";
  await rpc(request, `${FOLLOW}/UpdateFollowSettings`, { settings: { locked: true } }, me);
  const other = await createAccount(request, "Aoi");
  await rpc(request, `${FOLLOW}/Follow`, { userId: me.userId }, other);
  await page.goto("/friends/follow-requests");
  const yes = page.getByTestId("follow-request").getByRole("button", { name: "承認" });
  await refusedKeepsFocus(page, server, `${FOLLOW}/RespondFollowRequest`, yes);
});

test("by the keyboard alone: a refused answer to who asked to join leaves the focus on its button", async ({
  page,
  request,
  me,
  server,
}) => {
  const COMMUNITY = "tokuly.community.v1.CommunityService";
  const community = await createCommunity(request, me, { visibility: "RESTRICTED" });
  const other = await createAccount(request, "Aoi");
  await rpc(request, `${COMMUNITY}/JoinCommunity`, { communityId: community.id }, other);
  await page.goto(`/g/${community.handle}/manage/requests`);
  const no = page.getByRole("article").getByRole("button", { name: "見送る" });
  await refusedKeepsFocus(page, server, `${COMMUNITY}/RespondJoinRequest`, no);
});

test("by the keyboard alone: a refused removal from a circle leaves the focus on its button", async ({
  page,
  request,
  me,
  server,
}) => {
  const CIRCLE = "tokuly.social.v1.CircleService";
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const { circle } = await rpc<{ circle: { id: string } }>(
    request,
    `${CIRCLE}/CreateCircle`,
    { name: "部活" },
    me,
  );
  await rpc(
    request,
    `${CIRCLE}/AddCircleMembers`,
    { circleId: circle.id, userIds: [friend.userId] },
    me,
  );
  await page.goto(`/circles/${circle.id}`);
  const off = page.getByTestId("circle-member").getByRole("button", { name: /シェア先から外す/ });
  await refusedKeepsFocus(page, server, `${CIRCLE}/RemoveCircleMembers`, off);
});

test("by the keyboard alone: a refused switch, a refused choice and a refused window of ひま！ keep the focus", async ({
  page,
  request,
  me,
  server,
}) => {
  await test.step("a switch", async () => {
    await page.goto("/settings/follows");
    const lock = page.getByRole("switch", { name: "鍵アカウント" });
    await refusedKeepsFocus(
      page,
      server,
      "tokuly.social.v1.FollowService/UpdateFollowSettings",
      lock,
    );
    await expect(lock).not.toBeChecked();
  });

  await test.step("a select", async () => {
    await rpc(request, "tokuly.school.v1.TimetableService/CreateSubject", { name: "数学" }, me);
    const { room } = await rpc<{ room: { id: string } }>(
      request,
      "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
      { title: "テスト前", mode: "STUDY_MODE_STOPWATCH" },
      me,
    );
    await page.goto(`/school/rooms/${room.id}`);
    const enter = page.getByRole("button", { name: "入る", exact: true });
    const subject = page.getByRole("combobox");
    await expect(enter.or(subject).first()).toBeVisible();
    if (await enter.isVisible()) await enter.click();
    await refusedKeepsFocus(
      page,
      server,
      "tokuly.school.v1.StudyRoomService/SetStudyRoomSubject",
      subject,
      async () => {
        await page.keyboard.press("Enter");
        const maths = page.getByRole("option", { name: "数学" });
        await atRest(page);
        await maths.focus();
        await page.keyboard.press("Enter");
      },
    );
    await expect(subject).not.toContainText("数学");
  });

  await test.step("a window of ひま！", async () => {
    await page.goto("/plans");
    await page.getByRole("button", { name: /^ひま！/ }).click();
    await atRest(page);
    await refusedKeepsFocus(
      page,
      server,
      "tokuly.plans.v1.FreeService/SetFreeStatus",
      page.getByRole("button", { name: /^今ひま/ }),
    );
  });
});

test("by the keyboard alone: a muted word whose removal is refused keeps the focus on its button", async ({
  page,
  request,
  me,
  server,
}) => {
  const MODERATION = "tokuly.community.v1.CommunityModerationService";
  const community = await createCommunity(request, me);
  await rpc(request, `${MODERATION}/AddMutedWord`, { communityId: community.id, word: "ばか" }, me);
  await page.goto(`/g/${community.handle}/manage/safety`);
  const off = page.getByRole("button", { name: "「ばか」を消す" });
  await refusedKeepsFocus(page, server, `${MODERATION}/RemoveMutedWord`, off);
});

test("by the keyboard alone: a held comment approved with its button leaves the focus in the queue", async ({
  page,
  request,
  me,
}) => {
  await rpc(
    request,
    "tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings",
    { settings: { holdAll: true } },
    me,
  );
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "花火",
      inviteeIds: [friend.userId],
      time: {
        startAt: new Date(Date.now() + 3 * 86_400_000).toISOString(),
        timeZone: "Asia/Tokyo",
      },
    },
    me,
  );
  for (const text of ["いく！", "なんじ？"])
    await rpc(
      request,
      "tokuly.engagement.v1.CommentService/CreateComment",
      { subject: { type: "SUBJECT_TYPE_PLAN", id: plan.id }, text },
      friend,
    );
  await page.goto("/settings/comments");
  const rows = page.getByTestId("comment-row");
  await expect(rows).toHaveCount(2);
  for (const at of [0, 1]) {
    await tabTo(page, rows.nth(at).getByRole("button", { name: "承認する" }));
    await page.keyboard.press("Enter");
    await expect(rows.nth(at).getByTestId("decided")).toBeVisible();
    await expect(rows.nth(at).locator(":focus")).toHaveCount(1);
  }
});
