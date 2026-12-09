import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { type Account, befriend, createVerifiedAccount, expect, rpc, test } from "./support";

/**
 * People are shown by one set of components everywhere (`docs/develop/ui.md`): a verified
 * person's name carries the verified mark, and the name opens their profile.
 */

const PLAN = "tokuly.plans.v1.PlanService";
const COMMENTS = "tokuly.engagement.v1.CommentService";
const SEARCH = "tokuly.search.v1.SearchService";

const unique = (prefix: string) =>
  `${prefix}${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

/** The name of `person` inside `scope`, as a link. */
const nameLink = (scope: Locator | Page, person: Account) =>
  scope.getByTestId("user-name").filter({ hasText: person.displayName }).first();

/** The name carries the one verified mark, and opens the profile. */
async function expectVerifiedName(page: Page, scope: Locator | Page, person: Account) {
  const name = nameLink(scope, person);
  await expect(name.getByTestId("verified-mark")).toBeVisible();
  await expect(name.getByRole("img", { name: "認証済み" })).toBeVisible();
  await name.click();
  await expect(page).toHaveURL(new RegExp(`/u/${person.handle}$`));
}

function tokyoDay(offset = 0): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
    new Date(Date.now() + offset * 86_400_000),
  );
}

async function verifiedPerson(request: APIRequestContext): Promise<Account> {
  return createVerifiedAccount(request, unique("Vera"));
}

test("a profile shows the verified mark after the name", async ({ page, request, me: _me }) => {
  const vera = await verifiedPerson(request);
  await page.goto(`/u/${vera.handle}`);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText(vera.displayName);
  await expect(heading.getByRole("img", { name: "認証済み" })).toBeVisible();
});

test("a comment by a verified person carries the mark, and the name opens the profile", async ({
  page,
  request,
  me,
}) => {
  const vera = await verifiedPerson(request);
  await befriend(request, vera, me);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    {
      title: "みんなでごはん",
      emoji: "🍜",
      time: { startDate: tokyoDay(2), timeZone: "Asia/Tokyo" },
      inviteeIds: [me.userId],
    },
    vera,
  );
  const text = unique("たのしみ");
  await rpc(
    request,
    `${COMMENTS}/CreateComment`,
    { subject: { type: "SUBJECT_TYPE_PLAN", id: plan.id }, text },
    vera,
  );

  await page.goto(`/plans/${plan.id}`);
  const comment = page.getByTestId("comment").filter({ hasText: text });
  await expectVerifiedName(page, comment, vera);
});

test("a search hit for a verified person carries the mark", async ({ page, request, me }) => {
  const vera = await verifiedPerson(request);
  await expect
    .poll(
      async () =>
        (
          await rpc<{ hits?: unknown[] }>(
            request,
            `${SEARCH}/Search`,
            { query: vera.displayName, skipHistory: true },
            me,
          )
        ).hits?.length ?? 0,
      { timeout: 30_000, message: "the person becomes searchable" },
    )
    .toBeGreaterThan(0);

  await page.goto(`/search?q=${vera.displayName}`);
  const hit = page.getByTestId("search-hit").filter({ hasText: `@${vera.handle}` });
  await expect(hit.getByRole("img", { name: "認証済み" })).toBeVisible();
  await hit.click();
  await expect(page).toHaveURL(new RegExp(`/u/${vera.handle}$`));
});
