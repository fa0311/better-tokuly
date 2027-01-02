import { fromBinary, toBinary } from "@bufbuild/protobuf";
import { identity } from "@tokuly/api";
import { type SampleServer, serveSample } from "../../miniapp-sample/serve";
import { createCommunity, createThread, firstChannelId, join } from "./communities";
import {
  allowsLoopback,
  approvedMiniApp,
  asSeen,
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

/** The example pair of RFC 7636, appendix B. */
const VERIFIER = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

/**
 * A page that uses the API without the SDK: authorises one scope, redeems the
 * code and calls with the token, from its frame's origin (`null`). It writes
 * into `#log` what each call answered, by the reason a page of any site can read.
 */
const PLAIN = `<!doctype html><meta charset="utf-8"><title>plain</title>
<pre id="log"></pre><button id="go">go</button>
<script>
const log = (line) => { document.getElementById("log").textContent += line + "\\n"; };
const ask = (method, params) => new Promise((resolve, reject) => {
  const id = method;
  const listener = (event) => {
    if (!event.data || event.data.id !== id) return;
    removeEventListener("message", listener);
    if (event.data.error) reject(new Error(event.data.error.data.reason)); else resolve(event.data.result);
  };
  addEventListener("message", listener);
  parent.postMessage({ jsonrpc: "2.0", id, method: "tokuly/" + method, params }, "*");
});
document.getElementById("go").onclick = async () => {
  try {
    const { api, clientId } = await ask("hello", { protocol: 2 });
    const { code } = await ask("authorize", { scopes: ["plans:read"], codeChallenge: "${CHALLENGE}" });
    const redeem = () => fetch(api.baseUrl + "/oauth/token", { method: "POST", body: new URLSearchParams({
      grant_type: "authorization_code", client_id: clientId, code, code_verifier: "${VERIFIER}" }) });
    const token = await (await redeem()).json();
    log("origin " + origin + ", " + token.token_type + ", " + token.scope + ", refresh " + ("refresh_token" in token));
    const call = async (name, rpc, headers) => {
      const response = await fetch(api.baseUrl + "/" + rpc, {
        method: "POST", headers: { "content-type": "application/json", ...headers }, body: "{}" });
      log(name + " " + (response.ok ? "ok" : response.headers.get("x-tokuly-error")));
    };
    const held = { authorization: "Bearer " + token.access_token };
    await call("read", "tokuly.plans.v1.PlanService/ListPlans", held);
    await call("write", "tokuly.plans.v1.PlanService/CreatePlan", held);
    await call("wallet", "tokuly.wallet.v1.WalletService/GetBalance", held);
    await call("session only", "tokuly.dev.v1.AuthorizationService/ListAuthorizedApps", held);
    await call("no token", "tokuly.plans.v1.PlanService/ListPlans", {});
    log("again " + (await (await redeem()).json()).error);
    await call("after", "tokuly.plans.v1.PlanService/ListPlans", held);
  } catch (error) { log("failed " + error.message); }
  log("done");
};
</script>`;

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
    ["authorize", { method: "authorize", scopes: ["wallet:write"], codeChallenge: "${CHALLENGE}" }],
  ]) {
    const answer = await ask(call, name);
    log(name + " " + (answer.error ? answer.error.data.reason : "ok"));
  }
  try { void parent.document.title; log("parent open"); } catch { log("parent closed"); }
  try { top.location.href = "https://example.com/"; log("top moved"); } catch { log("top stays"); }
  try { localStorage.setItem("x", "1"); log("storage open"); } catch { log("storage closed"); }
  log("done");
})();
document.getElementById("leave").onclick = () => { location.href = "http://127.0.0.2:8999/"; };
</script>`;

test.describe("mini apps", () => {
  let sample: SampleServer;
  test.beforeEach(async ({ baseURL }) => {
    sample = asSeen(
      await serveSample({
        hostOrigins: [new URL(baseURL ?? "").origin],
        pages: { "/hostile.html": HOSTILE, "/plain.html": PLAIN },
      }),
    );
  });
  test.afterEach(async () => {
    await sample.close();
  });

  test("opens from a chat card, asks once, and shares a card back @stand-in", async ({
    page,
    server,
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
    await server.route("**/tokuly.chat.v1.ConversationService/GetConversation", async (route) => {
      await conversationNamed;
      await route.continue();
    });
    await page.reload();
    await expect(frameOf(page).locator("#hello")).toHaveText(`こんにちは、${me.displayName}さん！`);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Friends: only the ones the person picks.
    await frameTakesInput(page);
    await frameOf(page).getByRole("button", { name: "ともだちをえらぶ" }).click();
    // Asked for only now, and it is the one thing on the sheet: the profile is allowed already.
    const second = page.getByRole("dialog").filter({ hasText: "に許可する？" });
    await expect(second.getByTestId("mini-app-scopes").getByRole("listitem")).toHaveCount(1);
    await expect(second.getByTestId("mini-app-scopes")).not.toContainText(
      "あなたの表示名とアイコン",
    );
    await second.getByRole("button", { name: "許可する" }).click();
    const picker = page.getByRole("dialog").filter({ hasText: "ともだちをえらぼう" });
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
    await frameOf(page).getByRole("button", { name: "みんなに送る" }).click();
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
    await expect(frameOf(page).locator("#status")).toHaveText("送ったよ！");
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
    await expect(page.getByTestId("mini-app-card")).toHaveCount(1);
    await page.screenshot({ path: testInfo.outputPath("chat.png") });
    await page.getByTestId("mini-app-posted-card").getByRole("link").click();
    await expect(frameOf(page).locator("#total")).toHaveValue("12000");
  });

  test("a sheet stays while its yes is on its way; a card sent again after a lost answer posts once @stand-in", async ({
    page,
    server,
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
    await server.route("**/tokuly.dev.v1.MiniAppService/GrantMiniApp", async (route) => {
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
    await server.route("**/tokuly.chat.v1.MessageService/SendMessage", async (route) => {
      sends += 1;
      if (sends > 1) return route.continue();
      await route.fetch();
      await route.abort("failed");
    });
    await frameOf(page).getByRole("button", { name: "みんなに送る" }).click();
    const share = page.getByRole("dialog");
    const send = share.getByRole("button", { name: "送る" });
    await send.click();
    await expect.poll(() => sends).toBe(1);
    await expect(share).toBeVisible();
    await send.click();
    await expect(frameOf(page).locator("#status")).toHaveText("送ったよ！");
    const { messages = [] } = await rpc<{ messages?: { text: string }[] }>(
      request,
      `${MESSAGES}/ListMessages`,
      { conversationId, limit: 20 },
      yui,
    );
    expect(messages.filter((message) => message.text.startsWith("割り勘:"))).toHaveLength(1);
  });

  test("uses the API with what the person allows, asking for more only when a call needs it @stand-in", async ({
    page,
    request,
    me,
  }, testInfo) => {
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["profile", "plans:read", "plans:write"],
    });
    const { plan } = await rpc<{ plan: { id: string } }>(
      request,
      "tokuly.plans.v1.PlanService/CreatePlan",
      { title: "焼肉", emoji: "🍖" },
      me,
    );
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    const consent = page.getByRole("dialog");
    const scopes = consent.getByTestId("mini-app-scopes").getByRole("listitem");
    await consent.getByRole("button", { name: "許可する" }).click();
    const mini = frameOf(page);
    await expect(mini.locator("#hello")).toContainText(me.displayName);

    // Reading the plans: a sheet with that one scope, in the consent screen's words.
    await frameTakesInput(page);
    await mini.getByRole("button", { name: "予定のひとと割る" }).click();
    await expect(scopes).toHaveCount(1);
    await expect(consent).toContainText("TokulyのIDやユーザー名");
    await page.screenshot({ path: testInfo.outputPath("read.png") });
    await consent.getByRole("button", { name: "許可する" }).click();
    await mini.getByRole("button", { name: /焼肉/ }).click();
    await page.screenshot({ path: testInfo.outputPath("plans.png") });

    // Writing: a sheet of its own. A "no" is an answer the mini app reads.
    await mini.getByRole("button", { name: "予定の支払いに書く" }).click();
    await expect(scopes).toHaveCount(1);
    await page.screenshot({ path: testInfo.outputPath("write.png") });
    await consent.getByRole("button", { name: "今はしない" }).click();
    await expect(mini.locator("#status")).toHaveText("許可されなかったよ");
    const expenses = async () =>
      (
        await rpc<{ expenses?: { title: string; amount: string }[] }>(
          request,
          "tokuly.plans.v1.PlanService/ListExpenses",
          { planId: plan.id },
          me,
        )
      ).expenses ?? [];
    expect(await expenses()).toHaveLength(0);
    // No sheet opens for a moment after a "no" (`QUIET_AFTER_NO_MS`).
    await page.waitForTimeout(3_100);
    await mini.getByRole("button", { name: "予定の支払いに書く" }).click();
    await consent.getByRole("button", { name: "許可する" }).click();
    await expect(mini.locator("#status")).toHaveText("予定の支払いに書いたよ！");
    expect(await expenses()).toMatchObject([{ title: "割り勘", amount: "12000" }]);

    // It is one of the applications the person authorised; ending it there ends the token too.
    await page.goto("/developers/authorized");
    await expect(page.getByRole("main")).toContainText("割り勘");
    await page.screenshot({ path: testInfo.outputPath("authorized.png") });
    await rpc(request, "tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp", { appId }, me);
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    await expect(consent).toContainText("表示名とアイコン");
  });

  test("any page redeems a code and calls the API over plain HTTP, and reads why a call is refused @stand-in", async ({
    page,
    request,
    me,
  }) => {
    const appId = await approvedMiniApp(request, sample, {
      path: "/plain.html",
      scopes: ["plans:read"],
    });
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    await frameTakesInput(page);
    const log = frameOf(page).locator("#log");
    await frameOf(page).getByRole("button", { name: "go" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
    await expect(log).toContainText("done");
    expect((await log.textContent())?.trim().split("\n")).toEqual([
      "origin null, Bearer, plans:read, refresh false",
      "read ok",
      "write INSUFFICIENT_SCOPE",
      "wallet INSUFFICIENT_SCOPE",
      "session only SESSION_REQUIRED",
      "no token SIGN_IN_REQUIRED",
      // A code used twice was read by somebody else: what it gave ends too (RFC 6749, section 4.1.2).
      "again invalid_grant",
      "after TOKEN_INVALID",
      "done",
    ]);
    await rpc(request, `${MINI_APPS}/RevokeMiniAppGrant`, { appId }, me);
  });

  test("the bridge answers its own frame only, and only within the manifest @stand-in", async ({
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
      "authorize SCOPE_NOT_REQUESTED",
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
        params: { protocol: 2 },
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

  test("asked for without a network it says so in its place, and comes by itself once there is one; its own error page stays @stand-in", async ({
    page,
    context,
    request,
    me: _me,
  }) => {
    // A page that never speaks to Tokuly: nothing but the network tells of it.
    const appId = await approvedMiniApp(request, sample, { path: "/plain.html", scopes: [] });
    await page.goto(`/miniapps/${appId}?o=${encodeURIComponent(sample.origin)}`);
    const go = frameOf(page).getByRole("button", { name: "go" });
    await expect(go).toBeVisible();
    const frame = page.getByTestId("mini-app-frame");
    const place = await frame.boundingBox();
    const back = page.getByRole("link", { name: "もどる" }).first();
    const way = await back.boundingBox();
    const reload = async () => {
      await page.getByRole("button", { name: "メニュー" }).click();
      await page.getByText("読みこみなおす").click();
    };

    // What is there stays there as the network goes.
    await context.setOffline(true);
    await expect(page.getByTestId("offline-line")).toBeVisible();
    await expect(go).toBeVisible();

    await reload();
    const failed = page.getByTestId("mini-app-failed");
    await expect(failed.getByRole("alert")).toContainText("オフラインだよ");
    expect(await failed.boundingBox()).toEqual(place);
    expect(await back.boundingBox()).toEqual(way);
    await failed.getByRole("button", { name: "もう一度" }).click();
    await expect(failed).toBeVisible();

    await context.setOffline(false);
    await expect(go).toBeVisible();
    await expect(failed).toHaveCount(0);
    expect(await frame.boundingBox()).toEqual(place);

    // Its own page for an error is its own to show.
    const answer = page.waitForResponse(
      (response) => new URL(response.url()).pathname === "/not-there",
    );
    await page.goto(`/miniapps/${appId}?p=%2Fnot-there&o=${encodeURIComponent(sample.origin)}`);
    expect((await answer).status()).toBe(404);
    await expect(frame).toBeVisible();
    await expect(failed).toHaveCount(0);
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
    // A command, which the form checks as the server does.
    const commands = page.getByTestId("command-fields");
    await commands.getByRole("button", { name: "コマンドを追加" }).click();
    await commands.getByLabel("コマンド（/ のあと）").fill("割り勘");
    await commands.getByLabel("説明").fill("金額をみんなで割る");
    await expect(
      commands.getByText("コマンドは a-z、0-9、- の1〜32文字で入力してね"),
    ).toBeVisible();
    await commands.getByLabel("コマンド（/ のあと）").fill("warikan");
    await commands.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("command-form.png") });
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

    // Its command is tried as it is typed in a chat.
    const tried = page.getByRole("textbox", { name: "下書きのコマンドをためす" });
    await tried.fill("/");
    await expect(page.getByRole("option", { name: "/warikan" })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("draft-command.png") });
    await tried.fill("/warikan 3000");
    await page.getByRole("option", { name: "/warikan" }).click();
    await expect(page).toHaveURL(/draft=1/);
    await expect(frameOf(page).locator("#total")).toHaveValue("3000");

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
    await expect(page.getByTestId("gone")).toBeVisible();
    await expect(page.getByTestId("mini-app-frame")).toHaveCount(0);
  });

  test("a command typed in a chat opens the mini app there with what was typed; any other text is a message @stand-in", async ({
    page,
    request,
    me,
  }, testInfo) => {
    const appId = await approvedMiniApp(request, sample, {
      path: "/",
      scopes: ["profile"],
      commands: [
        { name: "warikan", description: "金額をみんなで割る", path: "/" },
        { name: "warimashi", description: "ちょっと多めに", path: "/" },
      ],
    });
    const yui = await createAccount(request, "yui");
    await befriend(request, me, yui);
    const conversationId = await directWith(request, me, yui);
    const posted = async () => {
      const { messages = [] } = await rpc<{ messages?: { text: string }[] }>(
        request,
        `${MESSAGES}/ListMessages`,
        { conversationId, limit: 20 },
        yui,
      );
      return messages.map(({ text }) => text).sort();
    };
    await page.goto(`/chat/${conversationId}`);
    const field = page.getByTestId("composer").getByRole("textbox");
    const send = page.getByTestId("composer").getByRole("button", { name: "送信" });
    const offers = page.getByRole("listbox", { name: "候補" }).getByRole("option");

    // It is not among theirs yet: what looks like a command is what it says.
    await field.fill("/warikan 100");
    await send.click();
    await expect.poll(posted).toEqual(["/warikan 100"]);
    await rpc(request, `${MINI_APPS}/OpenMiniApp`, { appId }, me);
    await page.reload();

    await field.pressSequentially("/");
    await expect(offers).toHaveCount(2);
    const place = await page.getByTestId("composer").boundingBox();
    await page.screenshot({ path: testInfo.outputPath("offered.png") });
    await field.pressSequentially("warik");
    await expect(offers).toHaveCount(1);
    await expect(offers).toContainText("割り勘 · 金額をみんなで割る");
    await field.pressSequentially("an 焼肉 3000");
    await expect(offers).toHaveCount(1);
    expect(await page.getByTestId("composer").boundingBox()).toEqual(place);
    // Enter that ends a conversion chooses nothing.
    await field.evaluate((element) =>
      element.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }),
      ),
    );
    await expect(offers).toHaveCount(1);
    await field.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/miniapps/${appId}\\?.*c=${conversationId}`));
    await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
    await expect(frameOf(page).locator("#total")).toHaveValue("3000");
    await expect(frameOf(page).getByRole("button", { name: "みんなに送る" })).toBeEnabled();
    await page.screenshot({ path: testInfo.outputPath("opened.png") });
    await page.getByRole("link", { name: "もどる" }).click();
    await expect(field).toHaveValue("");

    // Another text with a slash is sent, also where a longer name begins like it.
    for (const text of ["/shrug もう", "/wari"]) {
      await field.fill(text);
      await send.click();
      await expect(field).toHaveValue("");
    }
    await expect.poll(posted).toEqual(["/shrug もう", "/wari", "/warikan 100"]);

    // Sent with the button it opens too, with the list closed.
    await field.fill("/warimashi 500");
    await field.press("Escape");
    await expect(offers).toHaveCount(0);
    await send.click();
    await expect(frameOf(page).locator("#total")).toHaveValue("500");
    expect(await posted()).toHaveLength(3);

    // The page about it lists them.
    await page.goto(`/miniapps/${appId}/about`);
    await expect(page.getByTestId("mini-app-commands").getByRole("listitem")).toHaveCount(2);
    await page.getByTestId("mini-app-commands").scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("about.png") });
  });

  test("a text with a slash is sent when the commands cannot be read", async ({
    page,
    server,
    request,
    me,
  }) => {
    const yui = await createAccount(request, "yui");
    await befriend(request, me, yui);
    const conversationId = await directWith(request, me, yui);
    await server.route("**/*.MiniAppService/ListMyMiniApps*", (route) => route.abort());
    await page.goto(`/chat/${conversationId}`);
    const field = page.getByTestId("composer").getByRole("textbox");
    await field.fill("/warikan 3000");
    await page.getByTestId("composer").getByRole("button", { name: "送信" }).click();
    await expect(page.getByTestId("message").filter({ hasText: "/warikan 3000" })).toBeVisible();
    await expect(field).toHaveValue("");
  });

  test("the chat's + finds an approved mini app in the store and sends its card @stand-in", async ({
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

  test("the store: from the chats to the page about a mini app, opened and removed again @stand-in", async ({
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
    await expect(grants.getByText("許可ずみ")).toHaveCount(1);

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

  test("one for adults only is marked in the store, and is not there under 18 @stand-in", async ({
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
    // What it did is written down at the end of the card: nothing to press moves.
    // Both places are read in one step: the list above is still narrowed by the search meanwhile.
    const approve = await card.getByRole("button", { name: "承認する" }).elementHandle();
    const from = () =>
      switched.evaluate(
        (element, other) => other!.getBoundingClientRect().y - element.getBoundingClientRect().y,
        approve,
      );
    const before = await from();
    await switched.click();
    await expect(card.getByTestId("review-decisions")).toContainText("18歳以上向けにした");
    expect(await from()).toBe(before);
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
    await expect(card.getByTestId("decided")).toHaveText("承認");

    await page.getByRole("radio", { name: "公開中" }).click();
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
    await expect(card.getByTestId("decided")).toHaveText("公開停止");
    await page.getByRole("radio", { name: "停止ずみ" }).click();
    await expect(card.getByTestId("review-decisions")).toContainText("にせのログイン画面が出るよ");
    await page.screenshot({ path: testInfo.outputPath("taken-down.png") });

    await signInAs(page, me);
    await page.goto(`/miniapps/${app.id}`);
    await expect(page.getByTestId("gone")).toBeVisible();
    await page.goto(`/developers/apps/${app.id}`);
    await expect(page.getByTestId("mini-app-state")).toHaveText("公開停止");
    await expect(page.getByText(/にせのログイン画面が出るよ/)).toBeVisible();
    await page.getByTestId("mini-app-state").scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath("developer.png") });
  });
});

test("a community draws a mini app's card as a chat does, in its room from the start, and comes back to the post @stand-in", async ({
  page,
  server,
  request,
  me,
  baseURL,
}, testInfo) => {
  const name = `割り勘 ${crypto.randomUUID().slice(0, 6)}`;
  const site = { origin: new URL(NEVER_OPENED).origin };
  const appId = await approvedMiniApp(request, site, { path: "/", scopes: [], name });
  const grown = await approvedMiniApp(request, site, {
    path: "/",
    scopes: [],
    name: `おとな ${name}`,
    adultsOnly: true,
  });
  const community = await createCommunity(request, me);
  const teen = await createAccount(request, "teen", {
    birthdate: `${new Date().getFullYear() - 16}-01-01`,
  });
  await join(request, community, me, teen);
  const link = (id: string) => `${new URL(baseURL ?? "").origin}/miniapps/${id}`;
  const thread = await createThread(
    request,
    await firstChannelId(request, community, me),
    me,
    "旅行のお金",
    `これで割ろう！ ${link(appId)}?p=%2Ftrip`,
  );
  const board = "tokuly.community.v1.CommunityBoardService";
  for (const body of [link(grown), "そのあとの返信"])
    await rpc(request, `${board}/CreateReply`, { threadId: thread.id, body }, me);

  // Where everything stands while the cards are read, and once they are there.
  let answer = () => {};
  const held = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await server.route("**/tokuly.dev.v1.MiniAppService/GetMiniApp*", async (route) => {
    await held;
    await route.continue();
  });
  const address = `/g/${community.handle}/t/${thread.shortId}`;
  await page.goto(address);
  const after = page.getByText("そのあとの返信");
  await expect(after).toBeVisible();
  await expect(page.locator(".animate-spin")).toHaveCount(0);
  const top = () => after.evaluate((it) => Math.round(it.getBoundingClientRect().top + scrollY));
  await page.waitForTimeout(500);
  const before = await top();
  answer();
  const card = page.getByTestId("mini-app-card");
  await expect(card).toHaveCount(2);
  expect(await top()).toBe(before);
  await page.screenshot({ path: testInfo.outputPath("community.png") });

  await expect(card.first()).toContainText(name);
  await card.first().click();
  await expect(page).toHaveURL(
    new RegExp(`/miniapps/${appId}\\?p=%2Ftrip&t=${thread.id}&b=.+&o=https`),
  );
  await page.getByRole("link", { name: "もどる" }).click();
  await expect(page).toHaveURL(new RegExp(`${address}$`));
  // Back is a page load with a session to refresh: done before another account signs in, or its answer puts this one's back.
  await expect(card).toHaveCount(2);

  // Under 18, and once it is taken down: an address like any other, in the same room, without the name.
  await rpc(
    request,
    "tokuly.dev.v1.MiniAppReviewService/TakeDownMiniApp",
    { appId, reason: "テスト" },
    await adminAccount(request),
  );
  await signInAs(page, teen);
  await page.goto(address);
  const plain = page.getByTestId("own-page-card");
  await expect(plain).toHaveCount(2);
  await expect(card).toHaveCount(0);
  await expect(page.getByText(name)).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("not-there.png") });
  await plain.last().click();
  await expect(page.getByText("これは大人向けだから、見られないよ")).toBeVisible();
  await page.getByRole("link", { name: "もどる" }).click();
  await expect(page).toHaveURL(new RegExp(`${address}$`));
});

test("a profile draws a mini app's card for its bio and its links, in its room from the start, and comes back to it @stand-in", async ({
  page,
  server,
  request,
  me,
  baseURL,
}, testInfo) => {
  const name = `日程調整 ${crypto.randomUUID().slice(0, 6)}`;
  const site = { origin: new URL(NEVER_OPENED).origin };
  const appId = await approvedMiniApp(request, site, { path: "/", scopes: [], name });
  const link = `${new URL(baseURL ?? "").origin}/miniapps/${appId}`;
  const account = "tokuly.identity.v1.AccountService";
  const person = await createAccount(request, "maker");
  await rpc(
    request,
    `${account}/UpdateProfile`,
    { bio: `あそぶ日はここで決めよう ${link}?p=%2Fbio` },
    person,
  );
  // The list takes no address of this machine, so the page gets this server's in place of another's.
  const elsewhere = `https://tokuly.invalid/miniapps/${appId}`;
  const links = [
    { title: "ブログ", url: NEVER_OPENED },
    { title: "日程調整", url: `${elsewhere}?p=%2Flist` },
    { title: "もうひとつ", url: `${elsewhere}?p=%2Fsecond` },
  ];
  await server.route("**/tokuly.identity.v1.ProfileService/GetProfile*", async (route) => {
    const response = await route.fetch();
    const read = fromBinary(identity.GetProfileResponseSchema, await response.body());
    for (const each of read.profile?.extras?.links ?? [])
      each.url = each.url.replace(elsewhere, link);
    await route.fulfill({
      response,
      body: Buffer.from(toBinary(identity.GetProfileResponseSchema, read)),
    });
  });
  await rpc(request, `${account}/UpdateProfileExtras`, { links: { items: links } }, person);

  let answer = () => {};
  const held = new Promise<void>((resolve) => {
    answer = resolve;
  });
  await server.route("**/tokuly.dev.v1.MiniAppService/GetMiniApp*", async (route) => {
    await held;
    await route.continue();
  });
  const address = `/u/${person.handle}`;
  await page.goto(address);
  const book = page.getByRole("link", { name: "もうひとつ" });
  await expect(book).toBeVisible();
  await expect(page.locator(".animate-spin")).toHaveCount(0);
  const whole = page.getByRole("region", { name: "プロフ帳" });
  const height = () => whole.evaluate((it) => it.getBoundingClientRect().height);
  const top = () => book.evaluate((it) => Math.round(it.getBoundingClientRect().top + scrollY));
  await page.waitForTimeout(500);
  const before = [await top(), await height()];
  answer();
  const card = page.getByTestId("mini-app-card");
  await expect(card).toHaveCount(2);
  expect([await top(), await height()]).toEqual(before);
  await page.screenshot({ path: testInfo.outputPath("profile.png") });
  await card.last().scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("profile-links.png") });

  // Of the list, the first; opened, it knows no conversation and leads back here.
  await expect(card.last()).toHaveAttribute("href", new RegExp(`${appId}\\?p=%2Flist&b=`));
  await expect(card.first()).toContainText(name);
  await card.first().click();
  await expect(page).toHaveURL(new RegExp(`/miniapps/${appId}\\?p=%2Fbio&b=.+&o=https`));
  await page.getByRole("link", { name: "もどる" }).click();
  await expect(page).toHaveURL(new RegExp(`${address}$`));

  await rpc(
    request,
    "tokuly.dev.v1.MiniAppReviewService/TakeDownMiniApp",
    { appId, reason: "テスト" },
    await adminAccount(request),
  );
  await signInAs(page, me);
  await page.goto(address);
  await expect(page.getByTestId("own-page-card")).toHaveCount(2);
  await expect(card).toHaveCount(0);
});
