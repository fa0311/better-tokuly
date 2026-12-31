import { QueryClient } from "@tanstack/query-core";
import { ask, create, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { askKeys } from "./keys";
import { dropPrompt, promptTimeLeft, responseTabs } from "./prompts";

describe("prompts", () => {
  it("show the held responses' tab only while there are some", () => {
    const prompt = create(ask.PromptSchema, { heldCount: 0 });
    expect(responseTabs(prompt, "received")).toEqual(["received", "published"]);
    expect(responseTabs(create(ask.PromptSchema, { heldCount: 2 }), "received")).toEqual([
      "received",
      "published",
      "held",
    ]);
    // Emptied while it is open: the tab stays until another is chosen.
    expect(responseTabs(prompt, "held")).toHaveLength(3);
  });

  it("deleted are out of every list at once", () => {
    const queryClient = new QueryClient();
    const mine = [...askKeys.promptsAll, "mine"];
    const prompts = ["p1", "p2"].map((id) => create(ask.PromptSchema, { id }));
    queryClient.setQueryData(mine, { pages: [{ prompts }], pageParams: [""] });
    dropPrompt(queryClient, "p1");
    expect(queryClient.getQueryData(mine)).toMatchObject({ pages: [{ prompts: [{ id: "p2" }] }] });
  });

  it("take responses until they close", () => {
    const now = 1_800_000_000_000;
    const closesAt = fromDate(new Date(now + 3_600_000));
    expect(promptTimeLeft(create(ask.PromptSchema, { open: true, closesAt }), now)).toBe(3_600_000);
    expect(promptTimeLeft(create(ask.PromptSchema, { open: false, closesAt }), now)).toBe(0);
    expect(
      promptTimeLeft(
        create(ask.PromptSchema, { open: true, closesAt: fromDate(new Date(now - 1)) }),
        now,
      ),
    ).toBe(0);
  });
});
