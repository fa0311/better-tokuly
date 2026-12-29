import { QueryClient } from "@tanstack/query-core";
import { engagement } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { heldCountKey, heldCountQuery } from "./moderation";

it("asks how many comments wait, not for the comments", async () => {
  const listReceivedComments = vi.fn(async () => ({ heldCount: 3n }));
  const queryClient = new QueryClient();
  const count = await queryClient.fetchQuery(
    heldCountQuery(() => ({ listReceivedComments }) as never),
  );
  expect(count).toBe(3);
  expect(queryClient.getQueryData(heldCountKey)).toBe(3);
  expect(listReceivedComments).toHaveBeenCalledWith(
    { status: engagement.CommentStatus.HELD, page: { limit: 1 } },
    expect.anything(),
  );
});
