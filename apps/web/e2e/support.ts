import { fromBinary } from "@bufbuild/protobuf";
import {
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  test as base,
  type ConsoleMessage,
  expect,
  type LaunchOptions,
  type Locator,
  type Page,
  type Route,
} from "@playwright/test";
import { identity } from "@tokuly/api";
import { API_VERSION } from "@tokuly/api/version";
import { chromeArgs, fakeDevices } from "./machine-gate";
import { stoppedByMachine } from "./machine-stops";
import { apiOf, isSignUp, noteAccount, notePassword, SIGN_UP } from "./made-accounts";
import { readable, type Server, standIn } from "./server";

export { expect };

/** Every test account uses this password. */
export const PASSWORD = "correct horse battery";

/**
 * Address of the account the server promotes to admin once it is verified
 * (`TOKULY_ADMIN_USER` of the server under test).
 */
const ADMIN_EMAIL = process.env.TOKULY_E2E_ADMIN_EMAIL ?? "e2e-admin@e2e.tokuly.test";
const ADMIN_HANDLE = "e2e_admin";

/** An account created for a test, with a token for calling the API as it. */
/**
 * The first look at a page after `page.goto`: a development server sends its modules one by one,
 * and compiles them on demand, which on a busy machine takes longer than anything a page does later.
 */
export const FIRST_LOAD = { timeout: 30_000 };

export interface Account {
  userId: string;
  handle: string;
  displayName: string;
  email: string;
  accessToken: string;
  roles: string[];
}

/** An API failure: `reason` is the server's error reason (`HANDLE_TAKEN`, ...). */
export class RpcError extends Error {
  constructor(
    readonly procedure: string,
    readonly status: number,
    readonly reason: string,
    detail: string,
  ) {
    super(`${procedure} failed (${status} ${reason}): ${detail}`);
  }
}

/**
 * Calls an RPC with the JSON Connect protocol, as `as` when given. Use it to
 * arrange the state a test needs (friends, messages, purchases) and to check
 * what the UI did. `procedure` is `package.Service/Method`; request and
 * response use the proto JSON field names (camelCase).
 */
export async function rpc<T = Record<string, unknown>>(
  request: APIRequestContext,
  procedure: string,
  body: object = {},
  as?: Account,
): Promise<T> {
  const response = await request.post(`/api/${procedure}`, {
    data: body,
    headers: {
      "content-type": "application/json",
      ...(as ? { authorization: `Bearer ${as.accessToken}` } : {}),
    },
  });
  if (!response.ok()) {
    throw new RpcError(
      procedure,
      response.status(),
      response.headers()["x-tokuly-error"] ?? "",
      (await response.text()).slice(0, 300),
    );
  }
  const answer = (await response.json()) as T;
  if (procedure === SIGN_UP) {
    const { email, password } = body as { email: string; password: string };
    const { accessToken } = answer as AuthResponse;
    // The admin account is the server's, for every run.
    if (email !== ADMIN_EMAIL)
      noteAccount({ api: apiOf(response.url()), email, password, accessToken });
  }
  return answer;
}

interface AuthResponse {
  accessToken: string;
  me: {
    user: { id: string; handle: string; displayName: string };
    email: string;
    roles?: string[];
  };
}

function toAccount(auth: AuthResponse): Account {
  return {
    userId: auth.me.user.id,
    handle: auth.me.user.handle,
    displayName: auth.me.user.displayName,
    email: auth.me.email,
    accessToken: auth.accessToken,
    roles: auth.me.roles ?? [],
  };
}

/** The day `offset` days from now in Tokyo, as `2026-08-01`. */
export function tokyoDay(offset = 0): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
    new Date(Date.now() + offset * 86_400_000),
  );
}

function uniqueSuffix(): string {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Signs up a fresh account. `name` becomes the display name and the start of
 * the handle; `birthdate` (YYYY-MM-DD) defaults to an adult's.
 */
export async function createAccount(
  request: APIRequestContext,
  name: string,
  { birthdate = "2000-04-02" }: { birthdate?: string } = {},
): Promise<Account> {
  const handle = `${name
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 12)}_${uniqueSuffix()}`;
  const auth = await rpc<AuthResponse>(request, "tokuly.identity.v1.AuthService/SignUp", {
    email: `${handle}@e2e.tokuly.test`,
    password: PASSWORD,
    handle,
    displayName: name,
    birthdate,
    acceptTerms: true,
  });
  return toAccount(auth);
}

/** The XP an account has, what it earned up to now included: the server counts what waits before it answers. */
export async function totalXpOf(request: APIRequestContext, as: Account): Promise<number> {
  const { progress } = await rpc<{ progress?: { level?: { totalXp?: string } } }>(
    request,
    "tokuly.quest.v1.QuestService/GetProgress",
    {},
    as,
  );
  return Number(progress?.level?.totalXp ?? 0);
}

/** Turns the account's location on: until somebody does, their friends see nothing of where they are. */
export async function shareLocation(request: APIRequestContext, account: Account): Promise<void> {
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [], mode: "GHOST_MODE_PRECISE" },
    account,
  );
}

/** Signs up a fresh account that shares its location with its friends. */
export async function createSharingAccount(
  request: APIRequestContext,
  name: string,
): Promise<Account> {
  const account = await createAccount(request, name);
  await shareLocation(request, account);
  return account;
}

/** Signs up a fresh account and gives it the verified mark, as staff do. */
export async function createVerifiedAccount(
  request: APIRequestContext,
  name: string,
): Promise<Account> {
  const account = await createAccount(request, name);
  await rpc(
    request,
    "tokuly.admin.v1.UserAdminService/SetUserVerified",
    { userId: account.userId, verified: true, note: "e2e: verified mark" },
    await adminAccount(request),
  );
  return account;
}

/** A fresh access token for an account (roles and other claims are re-read). */
export async function refreshAccount(
  request: APIRequestContext,
  account: Account,
): Promise<Account> {
  return toAccount(
    await rpc<AuthResponse>(request, "tokuly.identity.v1.AuthService/SignIn", {
      identifier: account.handle,
      password: PASSWORD,
    }),
  );
}

/**
 * The deployment's admin account. The server grants the role once the
 * address named by `TOKULY_ADMIN_USER` is verified, so this signs up with it,
 * opens the verification link from Mailpit and waits until a sign-in
 * carries the role.
 */
export async function adminAccount(request: APIRequestContext): Promise<Account> {
  try {
    await rpc(request, "tokuly.identity.v1.AuthService/SignUp", {
      email: ADMIN_EMAIL,
      password: PASSWORD,
      handle: ADMIN_HANDLE,
      displayName: "Admin",
      birthdate: "1990-01-01",
      acceptTerms: true,
    });
  } catch (error) {
    // Another test (or an earlier run) created it already.
    if (!(error instanceof RpcError) || !/TAKEN|EXISTS/.test(error.reason)) throw error;
  }
  const signIn = async () =>
    toAccount(
      await rpc<AuthResponse>(request, "tokuly.identity.v1.AuthService/SignIn", {
        identifier: ADMIN_EMAIL,
        password: PASSWORD,
      }),
    );
  let account = await signIn();
  if (!account.roles.includes("admin")) {
    const { me } = await rpc<{ me: { emailVerified?: boolean } }>(
      request,
      "tokuly.identity.v1.AccountService/GetMe",
      {},
      account,
    );
    if (!me.emailVerified) {
      // Tests running at once may race to open the link; one of them wins.
      await rpc(request, "tokuly.identity.v1.AuthService/VerifyEmail", {
        token: await mailedVerificationToken(request, ADMIN_EMAIL),
      }).catch((error) => {
        if (!(error instanceof RpcError) || error.reason !== "TOKEN_INVALID") throw error;
      });
    }
  }
  await expect(async () => {
    account = await signIn();
    expect(account.roles).toContain("admin");
  }).toPass({ timeout: 20_000 });
  return account;
}

/** Where the development stack delivers mail (Mailpit). */
const MAILPIT = process.env.TOKULY_MAILPIT_URL ?? "http://127.0.0.1:8025";

/** For a test that reads mail: without the mail catcher it fails with the address it looked at. */
export async function needsMailpit(request: APIRequestContext): Promise<void> {
  const up = await request.get(`${MAILPIT}/api/v1/info`, { timeout: 3000 }).then(
    (answer) => answer.ok(),
    () => false,
  );
  expect(up, `no mail catcher (Mailpit) at ${MAILPIT}: TOKULY_MAILPIT_URL names it`).toBe(true);
}

/**
 * Fails a test on a server that is not `started` for it, with what it is to be started with.
 *
 * For a test whose server has to take something from this machine (a feed, a mini app's page, a server
 * of the fediverse) or to go by another name; its title ends in `@stand-in`. The settings for that are
 * refused in production, which CI's stack is, so `pnpm e2e` leaves these tests out and
 * `pnpm e2e:stand-in` runs them (docs/develop/testing.md, "Web").
 */
export function needsStandIn(started: boolean, how: string): void {
  expect(base.info().tags, "a test that needs this is marked @stand-in").toContain("@stand-in");
  expect(started, `this server cannot show what the test is for: start it with ${how}`).toBe(true);
}

/** What an engine that knows less of it than Chrome can allow a page: asked for more, a context is not made. */
const PERMISSIONS: Record<string, readonly string[]> = {
  // Its Linux build has neither devices nor a question to answer; on macOS it makes up both, as Chrome does.
  webkit: process.platform === "linux" ? ["geolocation"] : ["geolocation", "camera", "microphone"],
  firefox: ["geolocation", "notifications"],
};

const knownTo = (engine: string, asked: readonly string[]): string[] =>
  asked.filter((each) => PERMISSIONS[engine]?.includes(each) ?? true);

/** The permissions of a context a test makes itself (`browser.newContext`): those of `asked` its engine knows. */
export const allowed = (browser: Browser, ...asked: string[]): string[] =>
  knownTo(browser.browserType().name(), asked);

type Use<T> = (value: T) => Promise<void>;

/**
 * For `test.use`, in a file some of whose tests use the camera or the microphone. Chrome's fake devices stand in for
 * them (a test pattern, a beep) and no permission prompt appears; the browser reports both as allowed, as it does
 * once someone has allowed them. Another engine starts as its configuration says, with what it knows of this: the
 * tests that use neither run there too, and the others say what they need (`needs`). `args` are all of Chrome's.
 */
export const withDevices = ({
  permissions = ["geolocation", "notifications", "camera", "microphone"],
  args = chromeArgs(...fakeDevices),
}: {
  permissions?: readonly string[];
  args?: string[];
} = {}) => ({
  permissions: ({ browserName }: { browserName: string }, use: Use<string[]>) =>
    use(knownTo(browserName, permissions)),
  launchOptions: (
    { browserName, launchOptions }: { browserName: string; launchOptions: LaunchOptions },
    use: Use<LaunchOptions>,
  ) => use(browserName === "chromium" ? { args } : launchOptions),
});

/** What only Chrome does for a test, wherever it runs. */
const CHROME_ALONE = {
  handWithoutScripting: {
    firefox: "in Firefox a test has no script either in a page that has scripting off",
  },
  finger: {
    webkit: "only Chrome takes a finger that stays down from a test",
    firefox: "only Chrome takes a finger that stays down from a test",
  },
  passkey: {
    webkit: "only Chrome takes a software authenticator from a test",
    firefox: "only Chrome takes a software authenticator from a test",
  },
  emptyBrowserCache: {
    webkit: "only Chrome lets a test empty the browser's own cache of files",
    firefox: "only Chrome lets a test empty the browser's own cache of files",
  },
  worker: {
    webkit: "Playwright hands a test the service worker of Chrome alone",
    firefox: "Playwright hands a test the service worker of Chrome alone",
  },
  askedByWorker: {
    webkit: "Playwright shows a test what a service worker asks the server for in Chrome alone",
    firefox: "Playwright shows a test what a service worker asks the server for in Chrome alone",
  },
  withoutUdp: {
    webkit: "only Chrome is told by an argument to send nothing over UDP",
    firefox: "only Chrome is told by an argument to send nothing over UDP",
  },
  heldCache: {
    webkit: "Playwright's WebKit forgets what a page put in the cache once the next page is opened",
  },
  watchedUpload: {
    webkit: "Playwright's WebKit loses the bytes of a large upload whose request a test looks at",
  },
  push: {
    webkit: "Playwright's WebKit refuses notifications, also where a test has allowed them",
  },
  offlineWorker: {
    firefox: "Playwright takes the connection from a page of Firefox, not from its service worker",
  },
} satisfies Record<string, Record<string, string>>;

/** What an engine's Linux build has not, and the same engine elsewhere may have. */
const LACKING_ON_LINUX = {
  camera: { webkit: "WebKit's Linux build gives a page no camera" },
  microphone: { webkit: "WebKit's Linux build gives a page no microphone" },
  encoder: {
    firefox: "Playwright's Firefox has no H.264 encoder: what it puts on air has sound alone",
  },
  recorder: { webkit: "WebKit's Linux build has no MediaRecorder" },
} satisfies Record<string, Record<string, string>>;

const LACKING: Record<string, Record<string, string>> = {
  ...CHROME_ALONE,
  ...(process.platform === "linux" && LACKING_ON_LINUX),
};

type Lacking = keyof typeof CHROME_ALONE | keyof typeof LACKING_ON_LINUX;

/** Why the engine a page is in has not `what`; nothing where it has. */
const lacks = (page: Page, what: Lacking): string | undefined =>
  LACKING[what]?.[page.context().browser()?.browserType().name() ?? ""];

/** Skips a test that needs what the engine it runs in has not, and says what that is. */
export function needs(page: Page, ...what: Lacking[]): void {
  for (const each of what) {
    const why = lacks(page, each);
    base.skip(why !== undefined, why);
  }
}

/** For one step of a test that holds without it: whether this engine has `what`. The report says where it was left out. */
export function has(page: Page, what: Lacking): boolean {
  const why = lacks(page, what);
  if (why) base.info().annotations.push({ type: "left out", description: why });
  return why === undefined;
}

/** How the app says to allow `name` again in the browser the test runs in (`browser` of the permissions' words). */
export const howToAllow = (browserName: string, name: string): string =>
  ({
    webkit: `「Webサイト」→「${name}」で、このサイトを「許可」にしてね`,
    firefox: `${name}のブロックを外してね`,
  })[browserName] ?? `「サイトの設定」をひらき、${name}を「許可」にしてね`;

/** The browser says `state` of a permission from the page's first moment on, whatever this engine says of one nobody was asked for. */
export async function permissionSays(
  page: Page,
  permission: "camera" | "microphone" | "notifications",
  state: PermissionState,
): Promise<void> {
  await page.addInitScript(
    ([name, said]) => {
      const query = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = (asked) =>
        (asked.name as string) === name
          ? Promise.resolve(Object.assign(new EventTarget(), { state: said }) as PermissionStatus)
          : query(asked);
    },
    [permission, state] as const,
  );
}

/**
 * What the page copies, from its next load on, each time in its turn. Only Chrome lets a test allow and read the
 * clipboard itself: the page's own call is answered here, the same in every engine.
 */
export async function copiesOf(page: Page): Promise<readonly string[]> {
  const copies: string[] = [];
  await page.exposeFunction("keepCopy", (text: string) => void copies.push(text));
  await page.addInitScript(() => {
    const { keepCopy: writeText } = window as unknown as Record<string, unknown>;
    Object.defineProperty(navigator, "clipboard", { value: { writeText } });
  });
  return copies;
}

/** The address the API under test goes by, which it names in links. */
async function ownOrigin(request: APIRequestContext): Promise<string> {
  // The issuer is the API's public address (RFC 8414).
  const metadata = await request.get("/api/.well-known/oauth-authorization-server");
  expect(metadata.ok(), "the API says its public address").toBe(true);
  return new URL(((await metadata.json()) as { issuer: string }).issuer).origin;
}

/**
 * For tests of what the API makes of an address of its own (the cards of links and shares, oEmbed):
 * the origin both the web under test and the API go by. An API started for another web (a
 * development machine's shared one, with a worktree's web before it) takes this web's addresses for
 * another site's and names its own in links, so such a test skips and says which. In CI the two are
 * one, and a test that finds them apart fails.
 */
export async function needsOwnOrigin(request: APIRequestContext): Promise<string> {
  const web = new URL(base.info().project.use.baseURL ?? "").origin;
  const own = await ownOrigin(request);
  if (process.env.CI) expect(own, "the API's public address is the web's").toBe(web);
  base.skip(own !== web, `needs an API started for this web: it goes by ${own}, the web by ${web}`);
  return own;
}

/**
 * The token of the newest link to `path` (a verification link unless told
 * otherwise) mailed to `to`: a mail is known by where it leads, whatever its
 * words are. With `mails`, once at least that many mails arrived: only the newest token
 * of a kind is valid, so a mail sent again is waited for rather than an
 * older one taken.
 */
export async function mailedVerificationToken(
  request: APIRequestContext,
  to: string,
  options: { path?: string; mails?: number } = {},
): Promise<string> {
  return new URL(await mailedLink(request, to, options)).searchParams.get("token") ?? "";
}

/**
 * The newest link to `path` mailed to `to`, whole; as `mailedVerificationToken` finds it. Only a link to the API under
 * test is its mail: several may share one mailbox on a machine, and all of them write to the admin's address.
 */
export async function mailedLink(
  request: APIRequestContext,
  to: string,
  { path = "verify-email", mails = 1 }: { path?: string; mails?: number } = {},
): Promise<string> {
  const own = await ownOrigin(request);
  let address = "";
  await expect(async () => {
    const found = (await (
      await request.get(`${MAILPIT}/api/v1/search`, {
        params: { query: `to:${to}`, limit: 50 },
      })
    ).json()) as { messages: { ID: string }[] };
    expect(found.messages.length, `${mails} mails to ${to}`).toBeGreaterThanOrEqual(mails);
    for (const { ID } of found.messages) {
      const message = (await (await request.get(`${MAILPIT}/api/v1/message/${ID}`)).json()) as {
        Text?: string;
      };
      const link = new RegExp(`https?://[^\\s/]+/${path}\\?token=[\\w.~%-]+`).exec(
        message.Text ?? "",
      );
      if (link && new URL(link[0]).origin === own) {
        address = link[0];
        return;
      }
    }
    expect(address, `a verification mail to ${to}`).not.toBe("");
  }).toPass({ timeout: 20_000 });
  return address;
}

/** Makes two accounts friends (each requests the other; the second request accepts the first). */
export async function befriend(request: APIRequestContext, a: Account, b: Account): Promise<void> {
  await rpc(request, "tokuly.social.v1.FriendService/SendFriendRequest", { userId: b.userId }, a);
  await rpc(request, "tokuly.social.v1.FriendService/SendFriendRequest", { userId: a.userId }, b);
}

/**
 * A たまり場 of `owner`: a group that asks people in, whose links are for friends and whose owner can
 * close it. `asked` are asked; those of them in `joined` are in it.
 */
export async function createHangout(
  request: APIRequestContext,
  owner: Account,
  {
    name,
    emoji = "🛋️",
    asked = [],
    joined = asked,
  }: {
    name: string;
    emoji?: string;
    asked?: Account[];
    joined?: Account[];
  },
): Promise<string> {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/CreateGroup",
    {
      name,
      emoji,
      memberIds: asked.map((person) => person.userId),
      membersCanInvite: true,
      asksFirst: true,
      linksForFriends: true,
      ownerCanClose: true,
    },
    owner,
  );
  for (const person of joined)
    await rpc(
      request,
      "tokuly.chat.v1.GroupInviteService/RespondToGroupInvitation",
      { conversationId: conversation.id, accept: true },
      person,
    );
  return conversation.id;
}

/**
 * The API calls of `page` the server refused for want of an account, from now on, as
 * `<service>/<method>`. A guest's page asks only for what a guest may read, so this stays
 * empty until the guest presses something that takes an account.
 */
export function refusedForGuest(page: Page): string[] {
  const refused: string[] = [];
  page.on("response", (response) => {
    const { pathname } = new URL(response.url());
    if (response.status() === 401 && pathname.startsWith("/api/"))
      refused.push(pathname.slice("/api/".length));
  });
  return refused;
}

/** What a call sent as the web's own says: whoever says it is the web names its version of the API. */
export const OF_THE_WEB = {
  "content-type": "application/json",
  "x-tokuly-client": "web",
  "tokuly-api-version": API_VERSION,
};

/**
 * The dev server reports its own hiccups (a proxied connection reset when
 * some other browser closed) as an overlay on every open page, and the
 * overlay swallows the next click. It says nothing about the app: remove it
 * whenever it is in the way.
 */
export async function dismissDevServerOverlay(page: Page): Promise<void> {
  await page.addLocatorHandler(page.locator("vite-error-overlay"), async (overlay) => {
    await overlay.evaluate((element) => element.remove());
  });
}

/**
 * Signs the browser in as `account` without going through the login form:
 * the web sign-in call leaves the refresh cookie in the browser context, and
 * the app restores the session from it on the next page load.
 */
export async function signInAs(page: Page, account: Account): Promise<void> {
  const response = await page.request.post("/api/tokuly.identity.v1.AuthService/SignIn", {
    data: { identifier: account.handle, password: PASSWORD },
    headers: OF_THE_WEB,
  });
  expect(response.ok(), `sign-in as ${account.handle}`).toBeTruthy();
  // The top frame only: a sandboxed frame (a mini app) has no storage to write to.
  await page.addInitScript(() => {
    if (window.top === window) window.localStorage.setItem("tokuly.signedIn", "1");
  });
}

/** Signs the browser in once: a later page load finds what the app itself left. */
export async function signInOnce(page: Page, account: Account) {
  const response = await page.request.post("/api/tokuly.identity.v1.AuthService/SignIn", {
    data: { identifier: account.handle, password: PASSWORD },
    headers: OF_THE_WEB,
  });
  expect(response.ok()).toBeTruthy();
  await page.goto("/login");
  await page.evaluate(() => window.localStorage.setItem("tokuly.signedIn", "1"));
}

/**
 * Does `change` and waits until the server has answered `method`: a screen shows a change at once,
 * and loading another page before it is saved would cut it off.
 */
export async function saved(page: Page, method: string, change: () => Promise<void>) {
  const answer = page.waitForResponse((response) => response.url().endsWith(`/${method}`));
  await change();
  expect((await answer).ok()).toBe(true);
}

/**
 * Says that nothing moved: every number of `now` is less than half a pixel from its own in `before`, which nobody
 * sees. A line of 15 px text is 24.375 px high, which an engine keeps in steps of its own (Firefox in 60ths of a pixel,
 * the others in 64ths) and gives as the difference of two rounded numbers: laid out again in the same place, it differs
 * in the last digits. Rounded to whole pixels first, two such numbers can be a whole one apart.
 */
export function expectSamePlaces(now: number[] | undefined, before: number[] | undefined): void {
  expect(before, "it was measured before").toBeDefined();
  expect(now).toHaveLength(before!.length);
  const moved = now!.flatMap((at, index) =>
    Math.abs(at - before![index]!) < 0.5 ? [] : [`${index}: ${before![index]} -> ${at}`],
  );
  expect(moved, "what moved").toEqual([]);
}

/**
 * Tells where `button` is laid out, for one that has to stay in its place: a pointer over it lifts it by a pixel, which
 * is not counted. It is the element that is there now which is followed: once another is drawn for it, `shown` is false.
 */
export async function laidOut(button: Locator) {
  const drawn = await button.elementHandle();
  return () =>
    drawn?.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      const lift = new DOMMatrix(getComputedStyle(element).transform);
      const [at, under, wide, high] = [x - lift.e, y - lift.f, width, height].map(Math.round);
      return { shown: element.isConnected, x: at, y: under, width: wide, height: high };
    });
}

/**
 * What slides, rises or fades in `part` has come to its end, itself too: it stands where it stays. What was only
 * just put on the page has yet to begin (`data-starting-style` of Base UI), which is not its end. The typeface its
 * words asked for is there too: they are a pixel or two wider or narrower in the one that stands in for it.
 */
export const atRest = (part: Locator): Promise<void> =>
  expect
    .poll(() =>
      part.evaluate((element) => {
        const above = [element, element.parentElement, ...element.querySelectorAll("*")];
        if (document.fonts.status === "loading") return true;
        return above.some(
          (each) =>
            each?.hasAttribute("data-starting-style") ||
            // A toast just put in, which has yet to start for its place among the others.
            each?.getAttribute("data-mounted") === "false" ||
            each
              ?.getAnimations()
              .some(
                ({ playState, effect }) =>
                  playState === "running" && effect?.getComputedTiming().endTime !== Infinity,
              ),
        );
      }),
    )
    .toBe(false);

/** The live map has found where it opens, drawn it and named it, and is not on its way elsewhere. */
export async function mapAtRest(page: Page): Promise<void> {
  await expect(page.locator("[data-map-frame] .maplibregl-map:not([aria-busy])")).toBeVisible({
    timeout: 20_000,
  });
}

/**
 * Says yes to sharing where the account has not decided in this browser yet (every fresh account is
 * asked once), then waits for the own pin. The app hands a press that meets a toast to the button under
 * it, but Playwright counts it as blocked and goes on looking for the button, which is gone by then: what
 * tells that it was pressed is the pin.
 */
export async function shareHere(page: Page, on = "オンにする"): Promise<void> {
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: on });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  await expect(async () => {
    if (await turnOn.isVisible()) await turnOn.click({ timeout: 6_000 });
    await expect(pin).toBeVisible({ timeout: 6_000 });
  }).toPass({ timeout: 30_000 });
}

/**
 * Presses a control while a toast may lie over it, once, where a finger would. The app hands such a press on to what
 * is under the toast; Playwright counts it as blocked, and then waits for a control whose page is gone or scrolls the
 * page to get at it another way.
 */
export async function pressUnderToast(control: Locator): Promise<void> {
  await expect(control).toBeVisible();
  await control.click({ force: true });
}

/**
 * Presses a control once, where a toast may come over it at any moment and the page's bar may lie on it at first. The
 * trial brings it clear and waits until it stands still; the press itself is not tried again, since one that met a toast
 * has been handed on (`pressUnderToast`).
 */
export async function pressOnce(control: Locator): Promise<void> {
  await control.click({ trial: true });
  await control.click({ force: true });
}

const HOVERED_TOAST = "[data-sonner-toast]:hover";

/**
 * Lets a toast that landed under the pointer leave again. Toasts from any
 * feature can appear at any moment (a badge for the first friend, a message
 * from another test's account), and one may slide in right where a test is
 * about to press. Playwright then keeps its pointer resting on the toast while
 * it retries, and sonner keeps a hovered toast on screen (so that it can be
 * read), so it never leaves and the press times out. A person would look
 * elsewhere: here the pointer moves off the toast. When the same toast is under
 * the pointer again, a press is being retried at a point the toast covers: the
 * retry put the pointer straight back, and sonner's clock only runs while
 * nothing rests on the toast, so the press waits with the pointer away until
 * that toast has gone. (Waiting at once would let other toasts a test is about
 * to look for run out while it points at one on purpose.)
 * A toast's own buttons are pressed with `pressInToast`.
 */
export async function letHoveredToastsGo(page: Page): Promise<void> {
  await page.addLocatorHandler(
    page.locator(HOVERED_TOAST),
    async (hovered) => {
      const toast = await hovered
        .first()
        .elementHandle({ timeout: 1_000 })
        .catch(() => null);
      await page.mouse.move(0, 0);
      if (!toast) return;
      const again = await toast
        .evaluate((element: HTMLElement) => {
          const seen = element.dataset.e2ePointerMovedOff === "1";
          element.dataset.e2ePointerMovedOff = "1";
          return seen;
        })
        .catch(() => false);
      // A toast lasts four seconds, one with a press in it up to ten; one that stays (a call
      // ringing) is left to the press's own timeout.
      if (again)
        await page
          .waitForFunction((element) => !element.isConnected, toast, { timeout: 12_000 })
          .catch(() => {});
      await toast.dispose().catch(() => {});
    },
    { noWaitAfter: true },
  );
}

/**
 * Presses a button inside a toast. `letHoveredToastsGo` is set aside for that press: the toast
 * expands under the pointer, and while it moves Playwright retries; the handler would move the
 * pointer away again each time, and the two would take turns until the toast timed out. A mouse
 * rests on the toast first, as a person's does: that opens the stack when a newer toast (the XP of
 * the day) lies in front, which a click alone never does, since it looks for what covers the
 * button before it moves the mouse.
 */
export async function pressInToast(button: Locator): Promise<void> {
  const page = button.page();
  await page.removeLocatorHandler(page.locator(HOVERED_TOAST));
  try {
    const byMouse = await page.evaluate(() => navigator.maxTouchPoints === 0);
    if (byMouse) await restOnToast(button.locator("xpath=ancestor::li[@data-sonner-toast]"));
    await button.click();
  } finally {
    await letHoveredToastsGo(page);
  }
}

/** Sets `letHoveredToastsGo` aside: from here on nothing but the test moves the mouse. */
export async function keepTheMouse(page: Page): Promise<void> {
  await page.removeLocatorHandler(page.locator(HOVERED_TOAST));
}

/** Rests the mouse on a toast on purpose, for as long as the test leaves it there. */
export async function restOnToast(toast: Locator): Promise<void> {
  const page = toast.page();
  await keepTheMouse(page);
  // One that slides in is not yet where it was measured.
  await expect(async () => {
    const box = (await toast.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(100);
    expect(await toast.evaluate((element) => element.matches(":hover"))).toBe(true);
  }).toPass({ timeout: 5_000, intervals: [100] });
}

/**
 * How far toasts move or fold on their way out from now on, each from where it stands: as far as an edge of any did
 * in any frame. One that was stepping forward in its stack as its time was over stands where that step ends, and is
 * measured from there.
 */
export async function movesOnTheWayOut(page: Page): Promise<() => Promise<number>> {
  await page.evaluate(() => {
    const out = { furthest: 0, followed: 0 };
    Object.assign(window, { out });
    const follow = (toast: HTMLElement) => {
      if (!toast.isConnected) return;
      out.followed += 1;
      const from = toast.getBoundingClientRect();
      const look = () => {
        if (!toast.isConnected) return;
        const now = toast.getBoundingClientRect();
        out.furthest = Math.max(
          out.furthest,
          Math.abs(now.top - from.top),
          Math.abs(now.bottom - from.bottom),
        );
        requestAnimationFrame(look);
      };
      look();
    };
    new MutationObserver((changes) => {
      for (const { target } of changes) {
        const toast = target as HTMLElement;
        if (toast.dataset.removed !== "true") continue;
        // A move that its leaving begins has not started yet.
        const step = toast
          .getAnimations()
          .find(
            (move) =>
              move instanceof CSSTransition &&
              move.transitionProperty === "transform" &&
              move.startTime !== null,
          );
        if (step)
          void step.finished.then(
            () => follow(toast),
            () => follow(toast),
          );
        else follow(toast);
      }
    }).observe(document, { subtree: true, attributeFilter: ["data-removed"] });
  });
  return async () => {
    const { furthest, followed } = await page.evaluate(
      () => (window as unknown as { out: { furthest: number; followed: number } }).out,
    );
    expect(followed, "toasts seen on their way out").toBeGreaterThan(0);
    return furthest;
  };
}

/** A browser that cannot draw a map: it has no WebGL to give, until the returned function is called. */
export async function withoutWebGl(page: Page): Promise<() => Promise<unknown>> {
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    Object.assign(window, { noWebGl: true });
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...asked: never) {
      const [kind] = asked as string[];
      if ("noWebGl" in window && kind?.startsWith("webgl")) return null;
      return context.apply(this, asked);
    } as typeof context;
  });
  return () => page.evaluate(() => delete (window as { noWebGl?: boolean }).noWebGl);
}

/**
 * Makes the code the app splits off for `features/<area>/<file>` fail to
 * arrive, as when the connection drops right as it is needed (`area`
 * defaults to every area). The development server serves the file under its
 * own path; a build gives it a chunk whose name says nothing (and other
 * chunks share that name), so the chunk is found where the app's glob map
 * imports it, in the code the page loads before it. Returns what lets the
 * code through again, once the app has tried to load it and failed.
 */
export async function failToLoad(
  server: Server,
  file: string,
  area = '[^/"]+',
): Promise<() => Promise<void>> {
  const name = file.replaceAll(".", "\\.");
  const source = new RegExp(`/src/features/${area}/${name}(\\?|$)`);
  const globEntry = new RegExp(
    `"\\.\\./features/${area}/${name}":[^\`"']*[\`"']\\./([^\`"']+\\.js)[\`"']`,
    "g",
  );
  const chunks = new Set<string>();
  return blockCode(
    server,
    file,
    (path) => source.test(path) || chunks.has(path),
    (body) => {
      for (const [, chunk] of body.matchAll(globEntry)) chunks.add(`/assets/${chunk}`);
    },
  );
}

/**
 * Makes the Japanese strings of one namespace (`src/i18n/ja/<namespace>.ts`
 * or `packages/i18n/src/ja/<namespace>.ts`) fail to arrive. As with
 * `failToLoad`, a build's chunk is found where the strings' glob map imports
 * it. Returns what lets them through again, once the app has asked for them.
 */
export async function failToLoadStrings(
  server: Server,
  namespace: string,
): Promise<() => Promise<void>> {
  const source = new RegExp(`/i18n/(src/)?ja/${namespace}\\.ts(\\?|$)`);
  const globEntry = new RegExp(
    `"(?:\\.\\./i18n|\\.)/ja/${namespace}\\.ts":[^\`"']*[\`"']\\./([^\`"']+\\.js)[\`"']`,
    "g",
  );
  const chunks = new Set<string>();
  return blockCode(
    server,
    `the ${namespace} strings`,
    (path) => source.test(path) || chunks.has(path),
    (body) => {
      for (const [, chunk] of body.matchAll(globEntry)) chunks.add(`/assets/${chunk}`);
    },
  );
}

/**
 * Makes a file of a dependency that the app imports on demand
 * (`emojibase-data/en/shortcodes/github.json`) fail to arrive. The
 * development server serves it under its path in `node_modules`; a build
 * names its chunk after the file (`github-<hash>.js`), so pick a file whose
 * name nothing else has.
 * Returns what lets it through again.
 */
export async function failToLoadDependency(server: Server, file: string): Promise<LetThrough> {
  const base =
    file
      .split("/")
      .pop()
      ?.replace(/\.\w+$/, "") ?? file;
  const chunk = new RegExp(`^/assets/${base}-[\\w-]{8}\\.js$`);
  return blockCode(server, file, (path) => path.includes(`/${file}`) || chunk.test(path));
}

/**
 * Makes the code of an `onDemand` part, `features/<area>/<file>`, fail to
 * arrive. The development server serves the file under its own path; a
 * build names the part's chunk after the file (`<name>-<hash>.js`), so pick
 * a file whose name no other module has. Returns what lets it through again.
 */
export async function failToLoadPart(
  server: Server,
  area: string,
  file: string,
): Promise<() => Promise<void>> {
  const source = `/src/features/${area}/${file}`;
  const chunk = new RegExp(`^/assets/${file.replace(/\.tsx?$/, "")}-[\\w-]{8}\\.js$`);
  return blockCode(server, file, (path) => path === source || chunk.test(path));
}

/**
 * Lets the blocked code through, once the app has asked for it. From then on the app may have it at
 * any moment, since it asks again by itself: what is shown without the code is looked at before,
 * after `failed`, which waits for the first try to fail.
 */
type LetThrough = (() => Promise<void>) & { failed(): Promise<void> };

/** What is still to be waited for before a context is closed under it, when its test is over. */
const endings = new WeakMap<BrowserContext, (() => Promise<unknown>)[]>();

/** Fails every script `blocked` names (`learn` reads the others first), until let through. */
async function blockCode(
  server: Server,
  file: string,
  blocked: (path: string) => boolean,
  learn?: (body: string) => void,
): Promise<LetThrough> {
  let failed = 0;
  let released = false;
  const answer = async (route: Route) => {
    const path = new URL(route.request().url()).pathname;
    if (!released && blocked(path)) {
      failed += 1;
      return route.abort("internetdisconnected");
    }
    if (released || !learn || !path.startsWith("/assets/")) return route.fallback();
    const response = await readable(route)
      .fetch()
      .catch(() => null);
    // A connection the server dropped: the browser asks again by itself.
    if (!response) return route.fallback();
    const body = await response.text();
    learn(body);
    return route.fulfill({ response, body });
  };
  const answering = new Set<Promise<void>>();
  await server.page.context().route(/\.(js|ts|tsx)(\?|$)/, (route) => {
    const answered = answer(route).finally(() => answering.delete(answered));
    answering.add(answered);
    return answered;
  });
  // The service worker fetches the whole build through here, long after the page has all it needs: the
  // chunk being read when the test ends is read to its end, and those after it go straight through.
  const ending = () => {
    released = true;
    return Promise.allSettled(answering);
  };
  endings.set(server.page.context(), [...(endings.get(server.page.context()) ?? []), ending]);
  // Let through by switching the block off, not by removing the handler: a chunk it is reading
  // for `learn` right then would be answered twice ("Route is already handled", #1016).
  const asked = () =>
    expect.poll(() => failed, { message: `the app asks for ${file}` }).toBeGreaterThan(0);
  const letThrough = async () => {
    await asked();
    released = true;
  };
  return Object.assign(letThrough, { failed: asked });
}

/**
 * Leaves code that did not arrive to the button that tries again. By itself the app asks first
 * whether the server is there (a `HEAD`, `serves` in `lib/deploy.ts`), within a second and then more
 * rarely: it finds it away, so it cannot be quicker than the press a test is about.
 */
export async function onlyTriedByHand(server: Server): Promise<void> {
  await server.route("**/*", (route) =>
    route.request().method() === "HEAD" ? route.abort("internetdisconnected") : route.fallback(),
  );
}

/**
 * Waits until the app's code runs `part` of a page the server drew. Before, a link in it is an
 * ordinary one: following it asks the server for the next page, instead of the app drawing it.
 * React says so by the properties it leaves on each element it takes over.
 */
export async function takenOver(part: Locator): Promise<void> {
  await expect
    .poll(
      () => part.evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps$"))),
      { message: "the app's code runs this part of the page" },
    )
    .toBe(true);
}

/**
 * What a device says when its connection comes back: the `online` event.
 * Not `context.setOffline(false)`: that reaches the service worker a moment
 * after the page, so what the page loads right on the event can still fail
 * there.
 */
export async function backOnline(page: Page): Promise<void> {
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
}

/**
 * Makes the code of the page `routes/_app/<file>` fail to arrive. The
 * development server serves the page's code under the file's path; a build
 * names its chunk after the file (`announcements.index-<hash>.js`). Returns what lets it through again, once the app
 * has asked for it.
 */
export async function failToLoadPage(server: Server, file: string): Promise<() => Promise<void>> {
  const source = `/src/routes/_app/${file}`;
  const chunk = new RegExp(
    `^/assets/${file.replace(/\.tsx$/, "").replaceAll(".", "\\.")}-[\\w-]{8}\\.js$`,
  );
  let failed = 0;
  const handler = (route: Route) => {
    const path = new URL(route.request().url()).pathname;
    if (path !== source && !chunk.test(path)) return route.fallback();
    failed += 1;
    return route.abort("internetdisconnected");
  };
  await server.page.context().route(/\.(js|tsx)(\?|$)/, handler);
  return async () => {
    await expect.poll(() => failed, { message: `the app asks for ${file}` }).toBeGreaterThan(0);
    await server.page.context().unroute(/\.(js|tsx)(\?|$)/, handler);
  };
}

/**
 * The app is deployed while the page is open: the server no longer has this
 * page's build, so its entry answers 404 to the app's check (a `HEAD`, which
 * the service worker leaves to the network). With `until: "reload"`, the page
 * that loads next is the new build and the check passes again; with
 * `"never"` the build stays gone. Counts the page's loads from now on.
 */
export async function deployWhileOpen(
  page: Page,
  until: "reload" | "never",
): Promise<{ loads(): number }> {
  let loads = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) loads += 1;
  });
  await page
    .context()
    .route(/\/assets\/.+\.js$/, (route) =>
      route.request().method() === "HEAD" && (until === "never" || loads === 0)
        ? route.fulfill({ status: 404 })
        : route.fallback(),
    );
  return { loads: () => loads };
}

/**
 * Loads the page again under the service worker's control, as for anyone
 * who has used the app before: its scripts, the entry too, are then in the
 * worker's cache.
 */
export async function asReturningVisitor(page: Page): Promise<void> {
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);
  await page.reload();
}

/**
 * What the browser refused (or, under a report-only policy, would have) because of the
 * Content-Security-Policy or the Permissions-Policy while the current test ran. One is not the app's:
 * Playwright's trace reads a chosen picture again when the browser cannot decode it (a HEIC), which
 * is `connect-src` refusing a `blob:`; with `--trace=off` it is not there.
 */
const policyViolations: string[] = [];

/**
 * Whether Chrome asked for it by itself: now and then, as it throws a page away after the test, it reads a
 * `data:` picture of the page once more, which `connect-src` refuses. The message names the page and no
 * script; what the app asks for names the script, and while the page lives the event below tells of it too.
 */
const askedByChrome = (page: Page, message: ConsoleMessage) =>
  /^Connecting to 'data:image\/.*"connect-src /s.test(message.text()) &&
  message.location().url === page.url();

/**
 * Takes the violations matching `pattern` out of the current test's list: for
 * a test that provokes a refusal on purpose (a hostile frame) and checks it.
 */
export function takePolicyViolations(pattern: RegExp): string[] {
  const taken = policyViolations.filter((violation) => pattern.test(violation));
  const kept = policyViolations.filter((violation) => !pattern.test(violation));
  policyViolations.splice(0, policyViolations.length, ...kept);
  return taken;
}

/**
 * A frame's `allow="autoplay"` is a feature the HTML standard defines. An engine that has no policy for it says so in
 * the console at every such frame, which breaks no policy of ours.
 */
const AUTOPLAY_UNKNOWN = /unsupported feature name .?autoplay\b/i;

/** Whether the browser has a policy for `autoplay`; one that lists no features to a page has said so itself. */
async function hasAutoplayPolicy(browser: Browser): Promise<boolean> {
  const page = await browser.newPage();
  try {
    return await page.evaluate(() => {
      const { featurePolicy } = document as { featurePolicy?: { features(): string[] } };
      return featurePolicy?.features().includes("autoplay") ?? false;
    });
  } finally {
    await page.close();
  }
}

/** Whoever signs up on a page is one of the run's accounts too, and may be given another password there. */
function noteAccounts(context: BrowserContext): void {
  context.on("response", (response) => {
    const url = response.url();
    const signedUp = isSignUp(url);
    if (!response.ok() || !(signedUp || /\/(ChangePassword|ResetPassword)$/.test(url))) return;
    const sent = response.request().postDataBuffer();
    if (!sent) return;
    if (signedUp) {
      const { email, password } = fromBinary(identity.SignUpRequestSchema, sent);
      noteAccount({ api: apiOf(url), email, password });
    } else if (url.endsWith("ChangePassword"))
      notePassword(fromBinary(identity.ChangePasswordRequestSchema, sent).newPassword);
    else notePassword(fromBinary(identity.ResetPasswordRequestSchema, sent).newPassword);
  });
}

/**
 * The emulated position says when it was taken in another unit in WebKit (a thousand times as much) and a day ahead
 * in Firefox (Playwright 1.66), and the server refuses a position from the future: the pages get the time it is.
 */
function positionsOnTime(context: BrowserContext): void {
  const engine = context.browser()?.browserType().name();
  if (engine !== "webkit" && engine !== "firefox") return;
  void context.addInitScript((inWebKit) => {
    const onTime =
      (success: PositionCallback): PositionCallback =>
      ({ coords, timestamp }) =>
        success({
          coords,
          timestamp: inWebKit ? timestamp / 1000 : timestamp - 86_400_000,
        } as GeolocationPosition);
    const { getCurrentPosition, watchPosition } = Geolocation.prototype;
    Geolocation.prototype.getCurrentPosition = function (success, ...rest) {
      getCurrentPosition.call(this, onTime(success), ...rest);
    };
    Geolocation.prototype.watchPosition = function (success, ...rest) {
      return watchPosition.call(this, onTime(success), ...rest);
    };
  }, engine === "webkit");
}

/** WebKit on macOS, which goes about the keyboard's focus as Safari does. */
const likeSafari = (page: Page): boolean =>
  process.platform === "darwin" && page.context().browser()?.browserType().name() === "webkit";

/** The key that goes from control to control. In Safari Tab alone stops at fields, and with Option at buttons and links too. */
export const tabKey = (page: Page): string => (likeSafari(page) ? "Alt+Tab" : "Tab");

/** What has the focus once `button` was pressed with the mouse: in Safari not the button, but the dialog it is in. */
export const focusOfPress = (button: Locator, dialog: Locator): Locator =>
  likeSafari(button.page()) ? dialog : button;

/** Presses `button` so that it has the focus: with the mouse, and in Safari, where that leaves it none, with a key. */
export const pressFocused = (button: Locator): Promise<void> =>
  likeSafari(button.page()) ? button.press("Enter") : button.click();

/**
 * Another speaker, chosen in the open dialog of a call's devices: its name. WebKit plays a call on the device's own
 * speaker alone; there that is said and no choice is offered, and the answer is `undefined`.
 */
export async function chooseSpeaker(page: Page): Promise<string | undefined> {
  const speaker = page.getByRole("combobox", { name: "スピーカー" });
  if (page.context().browser()?.browserType().name() === "webkit") {
    await expect(page.getByText("音はデバイスで決めたスピーカーから出るよ")).toBeVisible();
    await expect(speaker).toHaveCount(0);
    return undefined;
  }
  await speaker.click();
  const other = page.getByRole("option").last();
  const chosen = (await other.textContent()) ?? "";
  await other.click();
  await expect(speaker).toContainText(chosen);
  return chosen;
}

/**
 * Playwright's WebKit on macOS finds no address for a page that uses no microphone or camera: its connections wait for
 * ever, two of one page to each other too, so that nobody is heard and no live picture comes over WebRTC. Safari
 * hands such a page a name instead (mDNS), which nothing answers for here. A page that may use the made-up microphone
 * has it on from its first moment: it is found as a page is whose person talks.
 */
function foundByOthers(context: BrowserContext): void {
  if (process.platform !== "darwin" || context.browser()?.browserType().name() !== "webkit") return;
  void context.addInitScript(async () => {
    // The empty page a context begins with belongs to nobody who could be asked.
    if (!location.protocol.startsWith("http")) return;
    // The browser's own, which a test may put another in the place of.
    const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    const { state } = await navigator.permissions.query({ name: "microphone" as PermissionName });
    if (state === "granted") Object.assign(window, { on: await open({ audio: true }) });
  });
}

function guardPages(context: BrowserContext): void {
  noteAccounts(context);
  positionsOnTime(context);
  foundByOthers(context);
  // Chrome does not log every refusal to the console (a blocked frame, a WebRTC peer); the
  // event fires for all of them.
  void context.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      console.warn(
        `Content Security Policy: ${event.effectiveDirective} refused ${event.blockedURI || "(inline)"}`,
      );
    });
  });
  // Whether a desktop Chromium can hand a link to other apps depends on the system it runs on (macOS
  // can, Linux cannot), and with it the entries of every sharing menu: the tests have the shorter one.
  void context.addInitScript(() => {
    Reflect.deleteProperty(Navigator.prototype, "share");
    Reflect.deleteProperty(Navigator.prototype, "canShare");
  });
  context.on("page", (page) => {
    void letHoveredToastsGo(page);
    page.on("console", (message) => {
      const text = message.text();
      if (
        /content security policy|permissions[- ]policy/i.test(text) &&
        !askedByChrome(page, message)
      )
        policyViolations.push(`${page.url()}: ${text}`);
    });
  });
}

const leftRunning: (() => void)[] = [];

/** Has `stop` called when the running test is over, however it ends: for what a helper starts beside the browser. */
export const stopAfterTest = (stop: () => void) => void leftRunning.push(stop);

/**
 * `test` with a signed-in browser: `me` is a fresh account and `page` is
 * already signed in as it. Every page it opens, in its own context or in one
 * a test makes with `browser.newContext()`, lets hovered toasts go (see
 * `letHoveredToastsGo`), and the test fails when one of them broke the
 * app's Content-Security-Policy or Permissions-Policy. `server` is for a test that answers in the
 * server's place on `page` (`server.ts`). A test whose browser the
 * machine's memory guard stopped says so, whatever reporter prints it.
 */
export const test = base.extend<{
  me: Account;
  server: Server;
  policies: undefined;
  machine: undefined;
  stopped: undefined;
}>({
  stopped: [
    // biome-ignore lint/correctness/noEmptyPattern: as below.
    async ({}, use) => {
      await use(undefined);
      for (const stop of leftRunning.splice(0)) stop();
    },
    { auto: true },
  ],
  machine: [
    // biome-ignore lint/correctness/noEmptyPattern: as below.
    async ({}, use, testInfo) => {
      const began = Date.now();
      await use(undefined);
      const why = stoppedByMachine(
        testInfo.errors.map(({ message }) => message),
        began,
      );
      if (why) throw new Error(why);
    },
    { auto: true },
  ],
  policies: [
    async ({ browser }, use) => {
      policyViolations.length = 0;
      await use(undefined);
      const unknown = takePolicyViolations(AUTOPLAY_UNKNOWN);
      if (unknown.length > 0 && (await hasAutoplayPolicy(browser)))
        policyViolations.push(...unknown);
      expect(policyViolations, "violations of the security policies").toEqual([]);
    },
    { auto: true },
  ],
  context: async ({ context }, use) => {
    await use(context);
    await Promise.all((endings.get(context) ?? []).map((ending) => ending()));
  },
  browser: [
    async ({ browser }, use) => {
      const newContext = browser.newContext.bind(browser);
      browser.newContext = async (options) => {
        const context = await newContext(options);
        // The test's own context (`context`) comes from here too.
        guardPages(context);
        return context;
      };
      await use(browser);
    },
    { scope: "worker" },
  ],
  me: async ({ page, request }, use) => {
    const account = await createAccount(request, "me");
    await signInAs(page, account);
    await use(account);
  },
  server: async ({ page }, use) => use(await standIn(page)),
});

/**
 * A finger dragging the element down from its top edge, slowly, by more than half its height
 * (or by `distance` pixels): what dismisses a sheet without relying on the speed of a flick.
 * With `rests` it stops there before it lets go, so that only how far it went counts.
 * The finger goes down only once that point is the element's: a touch belongs to whatever is
 * under it when it starts, and something passing over the spot (a badge's card and its button)
 * would take the whole drag. Playwright checks the same before a click.
 */
export async function dragDown(
  page: Page,
  target: Locator,
  distance?: number,
  { rests = false } = {},
): Promise<void> {
  // Standing still: measured while it slides up, it would be dragged too short a way to close.
  await target.hover({ trial: true });
  let box = await target.boundingBox();
  if (!box) throw new Error("nothing to drag");
  distance ??= Math.min(box.height * 0.6 + 20, (page.viewportSize()?.height ?? 800) - box.y - 20);
  /** Its top edge, once nothing lies over it there: a toast slides past it as it comes. */
  const free = async () => {
    let start = { x: 0, y: 0 };
    await expect
      .poll(
        async () => {
          box = await target.boundingBox();
          if (!box) return "nothing to drag";
          start = { x: box.x + box.width / 2, y: box.y + 12 };
          return target.evaluate((element, { x, y }) => {
            const hit = document.elementFromPoint(x, y);
            return hit && element.contains(hit) ? "free" : `under ${hit?.outerHTML.slice(0, 120)}`;
          }, start);
        },
        { message: "the point the drag starts from is the element's own" },
      )
      .toBe("free");
    return start;
  };
  await pointerDrag(page, "finger", free, { x: 0, y: distance }, rests ? 20 : 1);
}

/**
 * A finger, or a mouse with its button down, from `at` by `by` pixels in steps a frame apart. A
 * function finds the place when everything else is ready, right before the press.
 *
 * Every step is sent on its time and carries it, as a device sends what a hand does: a page that
 * is busy hears of the steps late, but learns when they were made. Waiting for the page's answer
 * to each step instead made the finger rest wherever the page was busy, and a swipe became a hold.
 * Only Chrome takes steps with their time: elsewhere a mouse goes by Playwright's own, and a test that takes a
 * finger says that it `needs` one.
 */
async function pointerDrag(
  page: Page,
  pointer: "finger" | "mouse",
  at: { x: number; y: number } | (() => Promise<{ x: number; y: number }>),
  by: { x: number; y: number },
  /** Frames between the last step and letting go. */
  held = 1,
): Promise<void> {
  const steps = 12;
  if (pointer === "mouse" && page.context().browser()?.browserType().name() !== "chromium") {
    const from = typeof at === "function" ? await at() : at;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + by.x, from.y + by.y, { steps });
    await page.waitForTimeout(held * FRAME_MS);
    await page.mouse.up();
    return;
  }
  const cdp = await page.context().newCDPSession(page);
  const from = typeof at === "function" ? await at() : at;
  const start = Date.now();
  const sent: Promise<unknown>[] = [];
  const send = (phase: "down" | "move" | "up", step: number) => {
    const point = {
      x: Math.round(from.x + (by.x * step) / steps),
      y: Math.round(from.y + (by.y * step) / steps),
    };
    const timestamp = (start + (step + (phase === "up" ? held : 0)) * FRAME_MS) / 1000;
    sent.push(
      pointer === "finger"
        ? cdp.send("Input.dispatchTouchEvent", {
            type: { down: "touchStart", move: "touchMove", up: "touchEnd" }[phase] as "touchStart",
            touchPoints: phase === "up" ? [] : [{ ...point, id: 1 }],
            timestamp,
          })
        : cdp.send("Input.dispatchMouseEvent", {
            type: { down: "mousePressed", move: "mouseMoved", up: "mouseReleased" }[
              phase
            ] as "mousePressed",
            ...point,
            button: "left",
            buttons: phase === "up" ? 0 : 1,
            clickCount: 1,
            timestamp,
          }),
    );
  };
  if (pointer === "mouse") await page.mouse.move(from.x, from.y);
  send("down", 0);
  for (let step = 1; step <= steps; step++) {
    await page.waitForTimeout(FRAME_MS);
    send("move", step);
  }
  await page.waitForTimeout(held * FRAME_MS);
  send("up", steps);
  await Promise.all(sent);
  await cdp.detach();
}

/** Takes `grip` to the middle of `target`, by a finger (where the page has a touch screen) or the mouse. */
export async function dragOver(
  page: Page,
  grip: Locator,
  target: Locator,
  pointer: "finger" | "mouse",
): Promise<void> {
  // Standing still, and nothing over it.
  await grip.hover({ trial: true });
  const [from, to] = await Promise.all([grip.boundingBox(), target.boundingBox()]);
  if (!from || !to) throw new Error("nothing to drag");
  const at = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  await pointerDrag(page, pointer, at, { x: 0, y: to.y + to.height / 2 - at.y }, 10);
}

/** One frame of a 60 Hz screen, in whole milliseconds. */
const FRAME_MS = 16;

/**
 * A swipe the way the device does it: a finger through the browser's touch input where the page
 * has a touch screen (the phone project), a mouse drag otherwise. From `from` (a point on the
 * page) by `by` pixels.
 */
async function swipe(
  page: Page,
  from: { x: number; y: number },
  by: { x: number; y: number },
): Promise<void> {
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  await pointerDrag(page, touch ? "finger" : "mouse", from, by);
}

/** A swipe sideways across the element by `distance` pixels (negative: to the left). */
export async function swipeAcross(page: Page, target: Locator, distance: number): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error("nothing to swipe");
  const x = distance < 0 ? box.x + box.width - 40 : box.x + 40;
  await swipe(page, { x, y: box.y + box.height / 2 }, { x: distance, y: 0 });
}

/** A swipe down the element by `distance` pixels, from a third of the way down its middle. */
export async function swipeDown(page: Page, target: Locator, distance: number): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error("nothing to swipe");
  await swipe(page, { x: box.x + box.width / 2, y: box.y + box.height / 3 }, { x: 0, y: distance });
}

/**
 * Opens a page of the settings from the settings list on screen: its group
 * first (`group` is the group's id), then the page in that group's list.
 */
export async function openSettingsRow(page: Page, group: string, name: RegExp): Promise<void> {
  await page
    .getByRole("navigation", { name: "設定" })
    .locator(`a[href="/settings/group/${group}"]`)
    .click();
  await expect(page).toHaveURL(new RegExp(`/settings/group/${group}$`));
  // The group's own rows. Until they are there, only the groups themselves have links, and some of
  // those have the same words.
  await page
    .locator('main nav:not(:has(a[href^="/settings/group/"]))')
    .getByRole("link", { name })
    .click();
}

/** The create button of the frame: in the rail on a wide screen, beside the tabs on a phone. */
export const createButton = (page: Page): Locator =>
  page.getByTestId("create").filter({ visible: true });

/** Starts something from the create sheet, by the name it has there. */
export async function make(page: Page, name: string): Promise<void> {
  await createButton(page).click();
  await page.getByRole("menuitem", { name, exact: true }).click();
}

/** Which sign-out is meant: of this account, here. Asked in the settings and on "Your data". */
export const answerSignOut = (page: Page): Promise<void> =>
  pressOnce(page.getByRole("dialog").getByRole("button", { name: "ログアウト", exact: true }));

/** Signs this account out here, from the settings. */
export async function signOut(page: Page): Promise<void> {
  await pressOnce(page.getByRole("button", { name: "ログアウト", exact: true }).first());
  await answerSignOut(page);
}

/** A tap on a notification of the device, as the service worker tells the page of it. */
export const tapNotification = (page: Page, path: string): Promise<void> =>
  page.evaluate((to) => {
    const { port1 } = new MessageChannel();
    navigator.serviceWorker.dispatchEvent(
      new MessageEvent("message", {
        data: { type: "tokuly:notification-click", id: "", path: to },
        ports: [port1],
      }),
    );
  }, path);
