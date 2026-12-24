import { type SampleServer, serveSample } from "../../miniapp-sample/serve";
import {
  allowsLoopback,
  approvedMiniApp,
  directWith,
  frameOf,
  frameTakesInput,
  MINI_APPS,
} from "./mini-apps";
import {
  adminAccount,
  befriend,
  createAccount,
  expect,
  rpc,
  signInAs,
  takePolicyViolations,
  test,
} from "./support";

const MESSAGES = "tokuly.chat.v1.MessageService";
/** The address of a mini app that a test only sends to review: any server takes it, and nothing asks it. */
const NEVER_OPENED = "https://example.com/";

/**
 * A page that does what a hostile mini app would: asks for what its manifest
 * does not, sends broken requests and reaches for the page around it. It
 * writes each answer into `#log`; its button tries to leave for another origin.
 */
const HOSTILE = `<!doctype html><meta charset="utf-8"><title>hostile</title>
<pre id="log"></pre><button id="leave">leave</button>
<script>
const log = (line) => { document.getElementById("log").textContent += line + "\\n"; };
const ask = (call, id) => new Promise((resolve) => {
  const listener = (event) => {
    if (event.data && event.data.id === id) { removeEventListener("message", listener); resolve(event.data); }
  };
  addEventListener("message", listener);
  const { method, ...params } = call;
  parent.postMessage({ jsonrpc: "2.0", id, method: "tokuly/" + method, params }, "*");
});
(async () => {
  for (const [name, call] of [
    ["profile", { method: "getProfile" }],
    ["friends", { method: "pickFriends", max: 5 }],
    ["share", { method: "shareCard", card: { title: "hi", path: "/" } }],
    ["broken", { method: "shareCard", card: { title: "hi", path: "https://evil.example/" } }],
    ["unknown", { method: "getLocation" }],
  ]) {
    const answer = await ask(call, name);
    log(name + " " + (answer.error ? answer.error.data.reason : "ok"));
  }
  try { void parent.document.title; log("parent open"); } catch { log("parent closed"); }
  try { top.location.href = "https://example.com/"; log("top moved"); } catch { log("top stays"); }
  try { localStorage.setItem("x", "1"); log("storage open"); } catch { log("storage closed"); }
  log("done");
})();
document.getElementById("leave").onclick = () => { location.href = "http://127.0.0.2:9/"; };
</script>`;

test.describe("mini apps", () => {
  let sample: SampleServer;
  test.beforeEach(async ({ baseURL }) => {
    sample = await serveSample({
      hostOrigins: [new URL(baseURL ?? "").origin],
      pages: { "/hostile.html": HOSTILE },
    });
  });
  test.afterEach(async () => {
    await sample.close();
  });

  test("opens from a chat card, asks once, and shares a card back", async ({
    page,
    request,
    me,
    baseURL,
  }, testInfo) => {
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["profile", "friends"],
    });
    const yui = await createAccount(request, "yui");
    await befriend(request, me, yui);
    const conversationId = await directWith(request, me, yui);
    await rpc(
      request,
      `${MESSAGES}/SendMessage`,
      {
        conversationId,
        clientId: crypto.randomUUID(),
        text: `みんなで割り勘しよ！\n${new URL(baseURL ?? "").origin}/miniapps/${appId}`,
      },
      yui,
    );

    await page.goto(`/chat/${conversationId}`);
    const card = page.getByTestId("mini-app-card");
    await expect(card).toContainText("割り勘");
    await card.click();
    await expect(page).toHaveURL(/\/miniapps\/[^?]+\?c=.+&o=http/);

    // The sample asks who the person is as it starts: once, and only for what it declared.
    const consent = page.getByRole("dialog");
    await expect(consent).toContainText("「割り勘」に許可する？");
    await expect(consent.getByTestId("mini-app-scopes")).toContainText("表示名とアイコン");
    await page.screenshot({ path: testInfo.outputPath("consent.png") });
    await consent.getByRole("button", { name: "許可する" }).click();
    const frame = frameOf(page);
    await expect(frame.locator("#hello")).toHaveText(`こんにちは、${me.displayName}さん！`);
    // Where a card would go is held back for now (see the share sheet below).
    let nameConversation: () => void = () => undefined;
    const conversationNamed = new Promise<void>((resolve) => {
      nameConversation = resolve;
    });
    await page.route("**/tokuly.chat.v1.ConversationService/GetConversation", async (route) => {
      await conversationNamed;
      await route.continue();
    });
    await page.reload();
    await expect(frameOf(page).locator("#hello")).toHaveText(`こんにちは、${me.displayName}さん！`);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Friends: only the ones the person picks.
    await frameTakesInput(page);
    await frameOf(page).getByRole("button", { name: "ともだちをえらぶ" }).click();
    const picker = page.getByRole("dialog");
    await expect(picker).toContainText("ともだちをえらぼう");
    await picker.getByRole("button", { name: /yui/ }).click();
    await page.screenshot({ path: testInfo.outputPath("picker.png") });
    await picker.getByRole("button", { name: "1人をわたす" }).click();
    await expect(frameOf(page).locator("#each")).toHaveText("¥6,000");
    // The mini app got its own IDs for the two, never Tokuly's IDs or handles.
    const received = await frameOf(page)
      .locator("[data-person]")
      .evaluateAll((elements) =>
        elements.map((element) => (element as HTMLElement).dataset.person ?? ""),
      );
    expect(received).toHaveLength(3);
    expect(new Set(received).size).toBe(2);
    for (const id of received) {
      expect(id).toMatch(/^[A-Za-z0-9_-]{22}$/);
      for (const known of [me.userId, yui.userId, me.handle, yui.handle])
        expect(id).not.toContain(known);
    }
    const frameHtml = await frameOf(page).locator("body").innerHTML();
    for (const known of [me.userId, yui.userId, me.handle, yui.handle])
      expect(frameHtml).not.toContain(known);
    await page.screenshot({ path: testInfo.outputPath("mini-app.png") });

    // A card goes to the chat only once the person sends it.
    await frameOf(page).getByRole("button", { name: "チャットに送る" }).click();
    const share = page.getByRole("dialog");
    await expect(share.getByTestId("mini-app-share-preview")).toContainText(
      "割り勘: ¥12,000 を2人で",
    );
    // It says where the card goes, and cannot be sent before the person can read that.
    await expect(share).toContainText("「割り勘」がこのカードを「…」に送ろうとしているよ。");
    // Longer than the button takes to arm (`ARM_DELAY_MS`): still not while the name is missing.
    await page.waitForTimeout(1_500);
    await expect(share.getByRole("button", { name: "送る" })).toBeDisabled();
    nameConversation();
    await expect(share).toContainText("「割り勘」がこのカードを「yui」に送ろうとしているよ。");
    await page.screenshot({ path: testInfo.outputPath("share.png") });
    await share.getByRole("button", { name: "送る" }).click();
    await expect(frameOf(page).locator("#status")).toHaveText("チャットに送ったよ！");
    // A page the frame navigates to still finds Tokuly (no referrer there).
    await frameOf(page).getByRole("link", { name: "最初からやりなおす" }).click();
    await expect(frameOf(page).locator("#total")).toHaveValue("12000");
    await expect(frameOf(page).locator("#hello")).toHaveText(`こんにちは、${me.displayName}さん！`);
    await expect
      .poll(async () => {
        const { messages = [] } = await rpc<{ messages?: { text: string }[] }>(
          request,
          `${MESSAGES}/ListMessages`,
          { conversationId, limit: 20 },
          yui,
        );
        return messages.map((message) => message.text).find((text) => text.startsWith("割り勘:"));
      })
      .toMatch(new RegExp(`/miniapps/${appId}\\?p=%2F%3Ftotal%3D12000%26n%3D2$`));

    // Back in the chat, the shared card opens the same split.
    await page.getByRole("link", { name: "もどる" }).click();
    await expect(page.getByTestId("mini-app-card")).toHaveCount(2);
    await page.screenshot({ path: testInfo.outputPath("chat.png") });
    await page.getByTestId("mini-app-card").last().click();
    await expect(frameOf(page).locator("#total")).toHaveValue("12000");
  });

  test("a sheet stays while its yes is on its way; a card sent again after a lost answer posts once", async ({
    page,
    request,
    me,
  }) => {
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["profile", "friends"],
    });
    const yui = await createAccount(request, "yui");
    await befriend(request, me, yui);
    const conversationId = await directWith(request, me, yui);
    // The grant is held back until the test lets it go.
    let grantGoes: () => void = () => undefined;
    const grantHeld = new Promise<void>((resolve) => {
      grantGoes = resolve;
    });
    await page.route("**/tokuly.dev.v1.MiniAppService/GrantMiniApp", async (route) => {
      await grantHeld;
      await route.continue();
    });
    await page.goto(
      `/miniapps/${appId}?c=${conversationId}&o=${encodeURIComponent(sample.origin)}`,
    );

    // "Allow" pressed: neither Escape nor "not now" closes the sheet under it.
    const consent = page.getByRole("dialog");
    await consent.getByRole("button", { name: "許可する" }).click();
    await page.keyboard.press("Escape");
    await expect(consent.getByRole("button", { name: "今はしない" })).toBeDisabled();
    await expect(consent).toBeVisible();
    await expect(frameOf(page).locator("#status")).toHaveText("");
    grantGoes();
    await expect(frameOf(page).locator("#hello")).toHaveText(`こんにちは、${me.displayName}さん！`);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // The first send reaches the server, but its answer is lost; the second is the same message.
    let sends = 0;
    await page.route("**/tokuly.chat.v1.MessageService/SendMessage", async (route) => {
      sends += 1;
      if (sends > 1) return route.continue();
      await route.fetch();
      await route.abort("failed");
    });
    await frameOf(page).getByRole("button", { name: "チャットに送る" }).click();
    const share = page.getByRole("dialog");
    const send = share.getByRole("button", { name: "送る" });
    await send.click();
    await expect.poll(() => sends).toBe(1);
    await expect(share).toBeVisible();
    await send.click();
    await expect(frameOf(page).locator("#status")).toHaveText("チャットに送ったよ！");
    const { messages = [] } = await rpc<{ messages?: { text: string }[] }>(
      request,
      `${MESSAGES}/ListMessages`,
      { conversationId, limit: 20 },
      yui,
    );
    expect(messages.filter((message) => message.text.startsWith("割り勘:"))).toHaveLength(1);
  });

  test("the bridge answers its own frame only, and only within the manifest", async ({
    page,
    request,
    me: _me,
  }) => {
    const appId = await approvedMiniApp(request, sample, { path: "/hostile.html", scopes: [] });
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    const log = frameOf(page).locator("#log");
    await expect(log).toContainText("done");
    expect((await log.textContent())?.trim().split("\n")).toEqual([
      "profile SCOPE_NOT_REQUESTED",
      "friends SCOPE_NOT_REQUESTED",
      "share NOT_IN_CONVERSATION",
      "broken INVALID_REQUEST",
      "unknown UNKNOWN_METHOD",
      "parent closed",
      "top stays",
      "storage closed",
      "done",
    ]);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Requests from anything but the mini app's frame are not answered: this
    // window itself, and a frame of this origin put on the page.
    const answered = await page.evaluate(async () => {
      const request = {
        jsonrpc: "2.0",
        id: "forged",
        method: "tokuly/hello",
        params: { protocol: 1 },
      };
      const helper = document.createElement("iframe");
      document.body.append(helper);
      let answers = 0;
      const count = (event: MessageEvent) => {
        if (event.data?.id === "forged" && !("method" in event.data)) answers += 1;
      };
      window.addEventListener("message", count);
      helper.contentWindow?.addEventListener("message", count);
      window.postMessage(request, "*");
      helper.contentWindow?.parent.postMessage(request, "*");
      await new Promise((resolve) => setTimeout(resolve, 500));
      return answers;
    });
    expect(answered).toBe(0);

    // The frame cannot leave for an origin the page does not allow.
    await frameTakesInput(page);
    await frameOf(page).getByRole("button", { name: "leave" }).click();
    await expect
      .poll(() => takePolicyViolations(/frame-src|127\.0\.0\.2/).length)
      .toBeGreaterThan(0);
  });

  test("a developer builds in developer mode: their draft opens from their own machine, for them alone", async ({
    page,
    request,
    me,
  }, testInfo) => {
    const { app } = await rpc<{ app: { id: string } }>(
      request,
      "tokuly.dev.v1.AppService/CreateApp",
      {
        name: "つくりかけ",
        redirectUris: ["https://example.com/callback"],
        scopes: ["notes:read"],
        clientType: "APP_CLIENT_TYPE_PUBLIC",
      },
      me,
    );
    await page.goto(`/developers/apps/${app.id}`);
    await page.getByRole("switch", { name: /デベロッパーモード/ }).click();
    await expect(page.getByRole("button", { name: "下書きを開く" })).toBeDisabled();
    await page.getByLabel("起動URL").fill(`${sample.origin}/`);
    await page.getByRole("checkbox", { name: /profile/ }).check();
    await page.getByRole("button", { name: "保存する" }).last().click();
    const open = page.getByRole("link", { name: "下書きを開く" });
    await expect(open).toBeVisible();
    await page.getByTestId("developer-mode").scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("developer-mode.png") });
    // A local address goes to no review, but where TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK lets one be a mini app.
    const reviewed = await allowsLoopback(request, sample);
    const submitted = page.waitForResponse((response) => response.url().endsWith("/SubmitMiniApp"));
    await page.getByRole("button", { name: "審査に出す" }).click();
    expect((await submitted).ok()).toBe(reviewed);
    await expect(page.getByTestId("mini-app-state")).toHaveText(reviewed ? "審査中" : "下書き");

    await open.click();
    await expect(page).toHaveURL(/draft=1&o=http/);
    const consent = page.getByRole("dialog");
    await expect(consent).toContainText("に許可する？");
    await consent.getByRole("button", { name: "許可する" }).click();
    await expect(frameOf(page).locator("#hello")).toHaveText(`こんにちは、${me.displayName}さん！`);
    await expect(page.getByText(`下書き · ${sample.origin}`)).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("draft.png") });
    await page.getByRole("link", { name: "もどる" }).click();
    await expect(page).toHaveURL(new RegExp(`/developers/apps/${app.id}$`));

    // Nobody else opens it.
    const eve = await createAccount(request, "eve");
    await expect(
      rpc(request, `${MINI_APPS}/GetMiniApp`, { appId: app.id, draft: true }, eve),
    ).rejects.toMatchObject({ reason: "MINI_APP_NOT_FOUND" });
  });

  test("a mini app that is not approved does not open", async ({ page, request, me: _me }) => {
    const developer = await createAccount(request, "dev");
    const { app } = await rpc<{ app: { id: string } }>(
      request,
      "tokuly.dev.v1.AppService/CreateApp",
      {
        name: "まだ",
        redirectUris: ["https://example.com/callback"],
        scopes: ["notes:read"],
        clientType: "APP_CLIENT_TYPE_PUBLIC",
      },
      developer,
    );
    await page.goto(`/miniapps/${app.id}?o=${encodeURIComponent(sample.origin)}`);
    await expect(page.getByRole("heading", { name: "このミニアプリは開けないよ" })).toBeVisible();
    await expect(page.getByTestId("mini-app-frame")).toHaveCount(0);
  });

  test("the chat's + finds an approved mini app in the store and sends its card", async ({
    page,
    request,
    me,
  }) => {
    // A name of this test's own: the store lists every approved mini app.
    const name = `日程調整 ${crypto.randomUUID().slice(0, 6)}`;
    const appId = await approvedMiniApp(request, sample, { path: "/", scopes: [], name });
    const yui = await createAccount(request, "yui");
    await befriend(request, me, yui);
    const conversationId = await directWith(request, me, yui);

    await page.goto(`/chat/${conversationId}`);
    await page.getByRole("button", { name: "追加する" }).click();
    await page.getByRole("menuitem", { name: "ミニアプリ" }).click();
    await page.getByTestId("mini-app-search").fill(name);
    const item = page.getByTestId("mini-app-store-item");
    await expect(item).toHaveCount(1);
    await item.click();

    const card = page.getByTestId("mini-app-card");
    await expect(card).toContainText(name);
    await expect(card).toHaveAttribute("href", new RegExp(`/miniapps/${appId}\\?`));
    // The message is nothing but the link: its card alone, no address above it.
    await expect(page.getByText(`/miniapps/${appId}`, { exact: false })).toHaveCount(0);
    // The card stands there before the server has it: leaving earlier would take the message back.
    await expect
      .poll(async () => {
        const { messages = [] } = await rpc<{ messages?: unknown[] }>(
          request,
          `${MESSAGES}/ListMessages`,
          { conversationId, limit: 5 },
          yui,
        );
        return messages.length;
      })
      .toBe(1);
    // And the list says which app it was, not where it lives.
    await page.goto("/chat");
    await expect(
      page.getByTestId("conversation-row").filter({ hasText: yui.displayName }),
    ).toContainText(`あなた: ✨ ミニアプリ: ${name}`);
  });

  test("the store: from the chats to the page about a mini app, opened and removed again", async ({
    page,
    request,
    me: _me,
  }, testInfo) => {
    const name = `割り勘 ${crypto.randomUUID().slice(0, 6)}`;
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["profile", "friends"],
      name,
      description: "みんなで払ったお金を、人数で割るよ",
    });
    // The page itself, beside a dialog over it that may still be closing.
    const about = page.getByTestId("mini-app-about");
    await page.goto("/chat");
    await page.getByRole("link", { name: "ミニアプリ" }).click();
    await expect(page).toHaveURL(/\/miniapps$/);
    await expect(page.getByTestId("my-mini-apps")).toHaveCount(0);
    await page.getByTestId("mini-app-search").fill(name);
    const row = page.getByTestId("mini-app-store-item");
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("人数で割るよ");
    await page.screenshot({ path: testInfo.outputPath("store.png") });
    await row.click();

    // What it may be given, in words, before it is opened.
    await expect(page).toHaveURL(new RegExp(`/miniapps/${appId}/about$`));
    const grants = page.getByTestId("mini-app-grants");
    await expect(grants.getByRole("listitem")).toHaveCount(2);
    await expect(grants).toContainText("表示名とアイコン");
    await expect(grants).not.toContainText("許可ずみ");
    await expect(about.getByRole("button", { name: "はずす" })).toBeDisabled();
    await page.screenshot({ path: testInfo.outputPath("about.png") });

    await page.getByTestId("mini-app-open").click();
    await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
    await expect(frameOf(page).locator("#hello")).toContainText("こんにちは");
    await page.getByRole("link", { name: "もどる" }).click();
    await expect(page).toHaveURL(new RegExp(`/miniapps/${appId}/about$`));
    await expect(grants.getByText("許可ずみ")).toHaveCount(2);

    // It is among the person's own now, until they remove it.
    await page.goto("/miniapps");
    const mine = page.getByTestId("my-mini-apps");
    await expect(mine).toContainText(name);
    await page.screenshot({ path: testInfo.outputPath("mine.png") });
    await mine.getByTestId("mini-app-store-item").click();
    await about.getByRole("button", { name: "はずす" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "はずす" }).click();
    await expect(grants.getByText("許可ずみ")).toHaveCount(0);
    await expect(about.getByRole("button", { name: "はずす" })).toBeDisabled();
    await page.goto("/miniapps");
    await expect(page.getByTestId("mini-app-store")).toBeVisible();
    await expect(page.getByTestId("my-mini-apps")).toHaveCount(0);
  });

  test("one for adults only is marked in the store, and is not there under 18", async ({
    page,
    request,
    me: _me,
  }, testInfo) => {
    const name = `おとなのゲーム ${crypto.randomUUID().slice(0, 6)}`;
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["profile"],
      name,
      adultsOnly: true,
    });
    const row = page.getByTestId("mini-app-store-item");
    await page.goto(`/miniapps?q=${encodeURIComponent(name)}`);
    await expect(row).toContainText("18+");
    await page.screenshot({ path: testInfo.outputPath("store.png") });
    await row.click();
    await expect(page.getByTestId("mini-app-about")).toContainText("18+");
    // The RTA label, which parental controls read.
    await expect(page.locator('head meta[name="rating"]')).toHaveAttribute("content", /^RTA-/);
    await page.screenshot({ path: testInfo.outputPath("about.png") });

    const teen = await createAccount(request, "teen", {
      birthdate: `${new Date().getFullYear() - 16}-01-01`,
    });
    await signInAs(page, teen);
    await page.goto(`/miniapps?q=${encodeURIComponent(name)}`);
    await expect(page.getByText("見つからなかったよ")).toBeVisible();
    await expect(row).toHaveCount(0);
    for (const address of [`/miniapps/${appId}/about`, `/miniapps/${appId}`]) {
      await page.goto(address);
      await expect(page.getByText("これは大人向けだから、見られないよ")).toBeVisible();
      await expect(page.getByText(name)).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath(`${address.split("/").length}.png`) });
    }
  });

  test("staff mark one adults only while they review it, and its developer cannot take that off", async ({
    page,
    request,
    me,
  }, testInfo) => {
    const name = `審査 ${crypto.randomUUID().slice(0, 6)}`;
    const { app } = await rpc<{ app: { id: string } }>(
      request,
      "tokuly.dev.v1.AppService/CreateApp",
      {
        name,
        redirectUris: ["https://example.com/callback"],
        scopes: ["notes:read"],
        clientType: "APP_CLIENT_TYPE_PUBLIC",
      },
      me,
    );
    await rpc(
      request,
      `${MINI_APPS}/SetMiniAppManifest`,
      { appId: app.id, name, launchUrl: NEVER_OPENED, scopes: ["profile"] },
      me,
    );
    await rpc(request, `${MINI_APPS}/SubmitMiniApp`, { appId: app.id }, me);
    const mark = page.getByRole("switch", { name: /18歳以上向けにする/ });

    await signInAs(page, await adminAccount(request));
    await page.goto("/admin/mini-apps");
    // Looked for by its name: others wait before it, more than a page of them on a server of many runs.
    await page.getByTestId("mini-app-search").fill(name);
    const card = page.getByTestId("mini-app-review").filter({ hasText: name });
    const switched = card.getByRole("switch", { name: /18歳以上向けにする/ });
    await switched.click();
    await expect(switched).toBeChecked();
    await expect(switched).toBeEnabled();
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("review.png") });

    await signInAs(page, me);
    await page.goto(`/developers/apps/${app.id}`);
    await expect(mark).toBeChecked();
    await expect(mark).toBeDisabled();
    await expect(page.getByText("運営が18歳以上向けにしたよ")).toBeVisible();
    await mark.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("developer.png") });
  });

  test("staff review one in words, and take it down with a reason its developer reads", async ({
    page,
    request,
    me,
  }, testInfo) => {
    const name = `止める ${crypto.randomUUID().slice(0, 6)}`;
    const { app } = await rpc<{ app: { id: string } }>(
      request,
      "tokuly.dev.v1.AppService/CreateApp",
      {
        name,
        redirectUris: ["https://example.com/callback"],
        scopes: ["notes:read"],
        clientType: "APP_CLIENT_TYPE_PUBLIC",
      },
      me,
    );
    const manifest = {
      appId: app.id,
      name,
      launchUrl: NEVER_OPENED,
      scopes: ["profile", "friends"],
    };
    await rpc(request, `${MINI_APPS}/SetMiniAppManifest`, manifest, me);
    await rpc(request, `${MINI_APPS}/SubmitMiniApp`, { appId: app.id }, me);

    await signInAs(page, await adminAccount(request));
    await page.goto("/admin/mini-apps");
    await page.getByTestId("mini-app-search").fill(name);
    const card = page.getByTestId("mini-app-review");
    await expect(card).toHaveCount(1);
    await expect(card).toContainText("あなたの表示名とアイコンを見る");
    await expect(card.getByTestId("review-permissions").getByRole("listitem")).toHaveCount(2);
    await page.screenshot({ path: testInfo.outputPath("waiting.png") });
    await card.getByRole("button", { name: "承認する" }).click();
    await expect(card).toHaveCount(0);

    await page.getByRole("tab", { name: "公開中" }).click();
    await expect(page).toHaveURL(/list=published/);
    await expect(card).toHaveCount(1);
    await expect(card.getByTestId("review-decisions")).toContainText("承認");
    await page.screenshot({ path: testInfo.outputPath("published.png") });
    await card.getByRole("button", { name: "公開を止める" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "公開を止める" })).toBeDisabled();
    await dialog.getByLabel("理由（作者に届くよ）").fill("にせのログイン画面が出るよ");
    await page.screenshot({ path: testInfo.outputPath("dialog.png") });
    await dialog.getByRole("button", { name: "公開を止める" }).click();
    await expect(card).toHaveCount(0);
    await page.getByRole("tab", { name: "停止ずみ" }).click();
    await expect(card.getByTestId("review-decisions")).toContainText("にせのログイン画面が出るよ");
    await page.screenshot({ path: testInfo.outputPath("taken-down.png") });

    await signInAs(page, me);
    await page.goto(`/miniapps/${app.id}`);
    await expect(page.getByRole("heading", { name: "このミニアプリは開けないよ" })).toBeVisible();
    await page.goto(`/developers/apps/${app.id}`);
    await expect(page.getByTestId("mini-app-state")).toHaveText("公開停止");
    await expect(page.getByText(/にせのログイン画面が出るよ/)).toBeVisible();
    await page.getByTestId("mini-app-state").scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("developer.png") });
  });
});
