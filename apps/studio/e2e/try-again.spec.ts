import { expect } from "@playwright/test";
import { createAccount, createChannel, signIn, test } from "./helpers";

/** As `apps/web/e2e/try-again.spec.ts`: the studio's `LoadFailed` keeps its button until there is an answer. */
test("the button for another try stays where it is, busy, until the streams are there", async ({
  page,
  context,
  request,
}) => {
  const streamer = await createAccount(request, "retry");
  await createChannel(request, streamer, "もう一度てすと");
  let refuses = true;
  let asked = 0;
  let held = Promise.withResolvers<void>();
  held.resolve();
  await page.route("**/ListChannelStreams", async (route) => {
    asked++;
    await held.promise;
    return (refuses ? route.abort() : route.continue()).catch(() => {});
  });
  await signIn(page, request, streamer);
  const list = page.getByTestId("stream-list");
  const button = list.getByRole("button", { name: "もう一度" });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await expect(button).not.toHaveAttribute("aria-busy");
  await button.hover();
  const drawn = await button.elementHandle();
  /** It is the same button throughout. */
  const box = () =>
    drawn?.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { shown: element.isConnected, x, y, width, height };
    });
  const failed = await box();
  expect(failed?.shown).toBe(true);

  held = Promise.withResolvers();
  asked = 0;
  await button.click();
  await expect(button).toHaveAttribute("aria-busy", "true");
  await button.click();
  expect(await box()).toEqual(failed);
  expect(asked).toBe(1);
  held.resolve();
  await expect(button).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
  expect(await box()).toEqual(failed);

  // The network goes and is back: the studio reads again by itself, and the button is there all the while.
  await context.setOffline(true);
  const offline = await box();
  held = Promise.withResolvers();
  await context.setOffline(false);
  await button.click();
  await expect(button).toHaveAttribute("aria-busy", "true");
  expect(await box()).toEqual(offline);
  refuses = false;
  held.resolve();
  await expect(list.getByText("まだ配信はないよ")).toBeVisible();
  await expect(button).toHaveCount(0);
});
