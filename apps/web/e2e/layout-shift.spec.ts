import type { APIRequestContext, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

/**
 * Nothing on the main pages moves while they load: their loading states take the room of what
 * comes, so the Cumulative Layout Shift of opening each, with something on it, stays under 0.05.
 */

const NOTES = "tokuly.notes.v1.NoteService";

async function post(request: APIRequestContext, account: Account, text: string): Promise<void> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, account);
  await rpc(request, `${NOTES}/CreateNote`, { text }, account);
}

/** Every shift the page made since it started loading that no input caused, summed. */
async function layoutShift(page: Page): Promise<{ total: number; sources: string[] }> {
  await page.waitForLoadState("networkidle");
  // What arrives after the requests settle: fonts, images, the parts loaded when idle.
  await page.waitForTimeout(1500);
  return page.evaluate(
    () => (window as unknown as { __shift: { total: number; sources: string[] } }).__shift,
  );
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const shift = { total: 0, sources: [] as string[] };
    (window as unknown as { __shift: typeof shift }).__shift = shift;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: { node?: Node }[];
      })[]) {
        if (entry.hadRecentInput) continue;
        shift.total += entry.value;
        for (const source of entry.sources ?? []) {
          const node = source.node;
          const element = node instanceof Element ? node : node?.parentElement;
          if (!element) continue;
          const label =
            element.getAttribute("data-testid") ??
            `${element.tagName.toLowerCase()}.${String(element.className).split(" ").slice(0, 4).join(".")}`;
          shift.sources.push(`${entry.value.toFixed(4)} ${label}`);
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
});

const PAGES = ["/map", "/chat", "/notes", "/watch", "/shorts", "/settings", "/me"] as const;

test("the main pages do not move while they load", async ({ page, request, me }) => {
  test.setTimeout(120_000);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await post(request, friend, "きょうは晴れ！");
  await post(request, me, "こんにちは");

  const shifts: Record<string, { total: number; sources: string[] }> = {};
  for (const path of [...PAGES, `/u/${me.handle}`]) {
    await page.goto(path);
    shifts[path] = await layoutShift(page);
  }
  for (const [path, shift] of Object.entries(shifts))
    expect(shift.total, `layout shift of ${path}: ${shift.sources.join(", ")}`).toBeLessThan(0.05);
});
