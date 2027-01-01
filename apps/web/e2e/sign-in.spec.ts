import type { Browser, Page } from "@playwright/test";
import type { Server } from "./server";
import { createAccount, expect, has, PASSWORD, rpc, takePolicyViolations, test } from "./support";

/**
 * What is typed into the sign-in and sign-up forms leaves the page only through its code: never in an
 * address, whether scripting is off or the code has not arrived yet.
 */

/** Every address the page asks for from now on. */
function addresses(page: Page): string[] {
  const seen: string[] = [];
  page.on("request", (request) => seen.push(request.url()));
  return seen;
}

/** Holds the page's scripts back until the returned function is called. */
async function delayCode(server: Server): Promise<() => Promise<void>> {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  const scripts = "**/assets/*.js";
  await server.route(scripts, async (route) => {
    await released;
    await route.continue();
  });
  return async () => release();
}

/** Where the form's parts are laid out (whatever moves over it: the card's entry, a pressed button). */
const places = (page: Page) =>
  page.locator("form input, form button[type=submit]").evaluateAll((all) =>
    (all as HTMLElement[]).map((each) => {
      const { offsetTop, offsetLeft, offsetWidth, offsetHeight } = each;
      return `${each.getAttribute("name") ?? "submit"} ${offsetTop} ${offsetLeft} ${offsetWidth} ${offsetHeight}`;
    }),
  );

async function withoutScripting(browser: Browser, use: (page: Page) => Promise<void>) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    await use(await context.newPage());
  } finally {
    await context.close();
  }
}

for (const path of ["/login", "/signup", "/reset-password?token=not-a-token"]) {
  test(`with scripting off ${path} says so, and its form goes nowhere`, async ({ browser }) => {
    await withoutScripting(browser, async (page) => {
      await page.goto(path);
      await expect(page.getByTestId("needs-script")).toBeVisible();
      const form = page.locator("form");
      await expect(form).toBeHidden();
      await expect(form).toHaveAttribute("method", "post");

      if (!has(page, "handWithoutScripting")) return;
      // Sent all the same (a browser's extension, a password manager): the page's policy refuses it.
      const seen = addresses(page);
      const refused: string[] = [];
      const before = page.url();
      await form.evaluate((element: HTMLFormElement, password) => {
        for (const input of element.querySelectorAll<HTMLInputElement>("input"))
          if (input.type === "password") input.value = password;
        element.submit();
      }, PASSWORD);
      await expect.poll(() => refused.push(...takePolicyViolations(/form-action/))).toBe(1);
      expect(page.url()).toBe(before);
      expect(seen).toEqual([]);
    });
  });
}

test("a sign-in pressed before the page's code arrives waits for it, and nothing moves", async ({
  page,
  server,
  request,
}) => {
  const account = await createAccount(request, "devtest-in");
  const codeArrives = await delayCode(server);
  const seen = addresses(page);
  await page.goto("/login", { waitUntil: "commit" });
  await page.locator("input[name=identifier]").fill(account.handle);
  await page.locator("input[name=password]").fill(PASSWORD);
  const before = await places(page);
  await page.locator("form button[type=submit]").click();
  await page.waitForTimeout(500);
  expect(new URL(page.url()).search).toBe("");
  expect(await places(page)).toEqual(before);

  await codeArrives();
  await page.waitForURL("**/map");
  for (const address of seen) expect(address).not.toContain("horse");
});

test("a sign-in whose code never arrives says so and keeps what was typed", async ({
  page,
  server,
}) => {
  await server.route("**/assets/*.js", (route) => route.abort());
  const seen = addresses(page);
  await page.goto("/login", { waitUntil: "commit" });
  await page.locator("input[name=identifier]").fill("mio");
  await page.locator("input[name=password]").fill(PASSWORD);
  const before = await places(page);
  const says = page.locator("[data-still-loading]");
  await expect(says).toBeHidden();
  await page.locator("form button[type=submit]").click();
  await expect(says).toBeVisible();
  expect(await places(page)).toEqual(before);
  await expect(page.locator("input[name=password]")).toHaveValue(PASSWORD);
  expect(new URL(page.url()).search).toBe("");
  for (const address of seen) expect(address).not.toContain("horse");
});

test("a sign-up pressed before the page's code arrives waits for it, and nothing moves", async ({
  page,
  server,
  request,
}) => {
  const handle = `devtest_up_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const codeArrives = await delayCode(server);
  const seen = addresses(page);
  await page.goto("/signup", { waitUntil: "commit" });
  await page.locator("input[name=displayName]").fill("devtest-up");
  await page.locator("input[name=handle]").fill(handle);
  await page.locator("input[name=email]").fill(`${handle}@e2e.tokuly.test`);
  await page.locator("input[name=password]").fill(PASSWORD);
  await page.locator("input[name=birthdate]").fill("2000-04-02");
  await page.locator("input[name=acceptTerms]").check();
  const before = await places(page);
  await page.locator("form button[type=submit]").click();
  await page.waitForTimeout(500);
  expect(new URL(page.url()).search).toBe("");
  expect(await places(page)).toEqual(before);

  await codeArrives();
  await page.waitForURL("**/map");
  for (const address of seen) expect(address).not.toContain("horse");
  // The account is there: it signs in with what was typed.
  await rpc(request, "tokuly.identity.v1.AuthService/SignIn", {
    identifier: handle,
    password: PASSWORD,
  });
});

test("an address with a password in it is left before the page is rendered", async ({
  page,
  request,
  baseURL,
}) => {
  for (const method of ["GET", "POST"]) {
    const response = await request.fetch(
      "/login?identifier=mio&password=in-the-address&redirect=%2Fq%2Fmio",
      { method, maxRedirects: 0 },
    );
    expect(response.status()).toBe(303);
    expect(response.headers().location).toBe("/login?redirect=%2Fq%2Fmio");
    expect(await response.text()).toBe("");
  }
  // Two slashes at its start (the framework sends that on by itself), and one inside the address.
  const slashes = `${new URL(baseURL ?? "").origin}//login?identifier=mio&password=in-the-address`;
  const first = await request.fetch(slashes, { maxRedirects: 0 });
  expect([first.status(), first.headers().location]).toEqual([303, "/login"]);
  const nested = await request.fetch("/login?redirect=%2Fq%2Fmio%3Fpassword%3Din-the-address", {
    maxRedirects: 0,
  });
  expect([nested.status(), nested.headers().location]).toEqual([303, "/login?redirect=%2Fq%2Fmio"]);
  await page.goto("/signup?email=a%40e2e.tokuly.test&password=in-the-address&invite=ABC");
  expect(new URL(page.url()).search).toBe("?invite=ABC");
  await expect(page.locator("input[name=password]")).toHaveValue("");
  // Nor does the API take a sign-in from an address.
  const asked = await request.get(
    `/api/tokuly.identity.v1.AuthService/SignIn?encoding=json&message=${encodeURIComponent(
      JSON.stringify({ identifier: "mio", password: "in-the-address" }),
    )}`,
  );
  expect(asked.status()).toBe(405);
});
