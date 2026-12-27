import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { common, create, engagement } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { journal } from "../query";
import { applyCounters, rereadCounters } from "./cache";
import { engagementKeys } from "./keys";
import { type Engagement, toEngagement } from "./model";

const NOTE = common.SubjectType.NOTE;
const subject = { type: NOTE, id: "n1" };
const engagementWith = (comments: number) =>
  toEngagement(
    create(engagement.SubjectEngagementSchema, {
      subject: { type: NOTE, id: "n1" },
      commentCount: BigInt(comments),
    }),
  );

describe("pushed counters", () => {
  it("are not lost to a read of the subject that was on its way", async () => {
    const queryClient = new QueryClient();
    let answer: (value: Engagement) => void = () => {};
    // The engagement is read again (a reconnect); a comment is counted before the answer, made earlier, lands.
    const reading = queryClient.fetchQuery({
      queryKey: engagementKeys.subject(subject),
      queryFn: () => new Promise<Engagement>((resolve) => (answer = resolve)),
      persister: journal,
    });
    applyCounters(
      queryClient,
      NOTE,
      "n1",
      create(engagement.CountersChangedSchema, { commentCount: 4n }),
    );
    answer(engagementWith(3));
    await reading;
    expect(
      queryClient.getQueryData<Engagement>(engagementKeys.subject(subject))?.commentCount,
    ).toBe(4);
  });

  it("that moved otherwise for the viewer are read again, and only those of that subject", async () => {
    const queryClient = new QueryClient();
    let comments = 2;
    const read = vi.fn(async () => engagementWith(comments));
    const other = vi.fn(async () => ({ ...engagementWith(7), subjectId: "other" }));
    const watch = (id: string, queryFn: () => Promise<Engagement>, held: Engagement) => {
      const queryKey = engagementKeys.subject({ type: NOTE, id });
      queryClient.setQueryData(queryKey, held);
      new QueryObserver(queryClient, { queryKey, queryFn, staleTime: 60_000 }).subscribe(() => {});
    };
    watch("n1-short", read, engagementWith(1));
    watch("other", other, { ...engagementWith(7), subjectId: "other" });
    const reading = rereadCounters(queryClient, NOTE, "n1");
    const shown = () =>
      queryClient.getQueryData<Engagement>(engagementKeys.subject({ type: NOTE, id: "n1-short" }));
    // Everybody's totals, pushed meanwhile, are not put together with the distance that is out of date.
    applyCounters(
      queryClient,
      NOTE,
      "n1",
      create(engagement.CountersChangedSchema, { commentCount: 9n }),
    );
    expect(shown()?.commentCount).toBe(1);
    comments = 8;
    await reading;
    expect(shown()?.commentCount).toBe(8);
    expect(read).toHaveBeenCalledTimes(2);
    expect(other).not.toHaveBeenCalled();
    queryClient.clear();
  });

  it("reach only the subject they are about", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(engagementKeys.subject({ type: NOTE, id: "other" }), {
      ...engagementWith(1),
      subjectId: "other",
    });
    applyCounters(
      queryClient,
      NOTE,
      "n1",
      create(engagement.CountersChangedSchema, { commentCount: 9n }),
    );
    expect(
      queryClient.getQueryData<Engagement>(engagementKeys.subject({ type: NOTE, id: "other" }))
        ?.commentCount,
    ).toBe(1);
  });
});
