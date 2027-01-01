import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { common, create, engagement } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { engagementKeys } from "./keys";
import { followSubject } from "./live";
import { type Engagement, toEngagement } from "./model";

const NOTE = common.SubjectType.NOTE;

it("reads the numbers again once the topic takes effect, and what else the card asks for", async () => {
  const queryClient = new QueryClient();
  let comments = 1;
  const read = async () =>
    toEngagement(
      create(engagement.SubjectEngagementSchema, {
        subject: { type: NOTE, id: "n1" },
        commentCount: BigInt(comments),
      }),
    );
  const queryKey = engagementKeys.subject({ type: NOTE, id: "n1" });
  queryClient.setQueryData(queryKey, await read());
  new QueryObserver(queryClient, { queryKey, queryFn: read, staleTime: 60_000 }).subscribe(
    () => {},
  );
  let takesEffect = () => {};
  const release = vi.fn();
  const follow = vi.fn((_topic: string, readAgain: () => void) => {
    takesEffect = readAgain;
    return release;
  });
  const readAgain = vi.fn();
  const stop = followSubject({ follow }, queryClient, { type: NOTE, id: "n1" }, readAgain);
  expect(follow.mock.calls[0]?.[0]).toContain("n1");

  // Commented on before anybody here followed the note: nothing was pushed.
  comments = 2;
  expect(readAgain).not.toHaveBeenCalled();
  takesEffect();
  expect(readAgain).toHaveBeenCalledOnce();
  await vi.waitFor(() =>
    expect(queryClient.getQueryData<Engagement>(queryKey)?.commentCount).toBe(2),
  );
  stop();
  expect(release).toHaveBeenCalledOnce();
  queryClient.clear();
});
