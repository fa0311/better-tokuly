import type { Page } from "@playwright/test";
import type { Server } from "./server";

/**
 * Holds back the answers to `procedure` that the page asks for from now on.
 * Each request reaches the server at once, so its answer is made then; the
 * page receives it only on `release()`, after whatever is pushed meanwhile:
 * a slow read, answered before the push it then arrives after.
 */
export async function holdAnswers(server: Server, procedure: string) {
  const held: (() => Promise<void>)[] = [];
  let holding = true;
  await server.route(`**/api/${procedure}`, async (route) => {
    const response = await route.fetch();
    // A read the page gave up on (replaced, or nobody watches it) has nobody to answer.
    const answer = () => route.fulfill({ response }).catch(() => {});
    if (holding) held.push(answer);
    else await answer();
  });
  return {
    /** How many answers the server made and the page has not received. */
    held: () => held.length,
    /** Hands the page what was held and stops holding; resolves once the page has had a moment with it. */
    async release() {
      holding = false;
      await Promise.all(held.splice(0).map((answer) => answer()));
      // The answer is in the page; give it a moment to land in the cache and on screen.
      await server.page.waitForTimeout(500);
    },
  };
}

/** Keeps what the page asks of `procedure` from the server, and refuses it once the test says so. */
export async function refuseLater(server: Server, procedure: string): Promise<() => void> {
  let refuse = () => {};
  const held = new Promise<void>((resolve) => {
    refuse = resolve;
  });
  await server.route(`**/api/${procedure}`, async (route) => {
    await held;
    await route.fulfill({ status: 403, json: { code: "permission_denied", message: "no" } });
  });
  return refuse;
}

/**
 * Waits until everything that moves on the page has come to its place, to measure where it stands: a dialog slides in.
 * What is cancelled on the way (a menu going away) rejects, and is over too. What has only just come stands where it
 * starts from, with nothing moving yet, for as long as Base UI marks it so.
 */
export async function atRest(page: Page): Promise<void> {
  await page.evaluate(async () => {
    while (document.querySelector("[data-starting-style]"))
      await new Promise(requestAnimationFrame);
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((moving) => moving.effect?.getComputedTiming().endTime !== Infinity)
        .map((moving) => moving.finished),
    );
  });
}
