import { QueryClient } from "@tanstack/query-core";
import { chat, create } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { chatKeys } from "./keys";
import type { LiveActions } from "./live";
import { readTimeline } from "./message-cache";
import { povActions } from "./pov";
import { timelineOf } from "./timeline";

const answered = create(chat.PovRequestSchema, {
  id: "r1",
  conversationId: "c1",
  requestMessageId: "m1",
  replyMessageId: "m2",
  state: chat.PovState.ANSWERED,
  saved: true,
});
const messages = [
  create(chat.MessageSchema, { id: "m1", conversationId: "c1", seq: 1n }),
  create(chat.MessageSchema, { id: "m2", conversationId: "c1", seq: 2n, povReply: {} }),
];

function host() {
  const queryClient = new QueryClient();
  queryClient.setQueryData(chatKeys.timeline("c1"), timelineOf({ messages } as never));
  const setOpenPov = vi.fn();
  return {
    queryClient,
    setOpenPov,
    live: { setOpenPov } as unknown as LiveActions,
    client: () => ({ savePov: async () => ({ request: answered }) }) as never,
  };
}

it("shows an answer that was saved without waiting for the event", async () => {
  const { setOpenPov, ...rest } = host();
  await povActions({ ...rest, send: (write) => write() }, "r1").save();
  const held = readTimeline(rest.queryClient, "c1")?.messages;
  expect(held?.[0]?.povRequest?.id).toBe("r1");
  expect(held?.[1]?.povReply?.saved).toBe(true);
  expect(setOpenPov).toHaveBeenCalledWith("c1", answered);
});

it("stores nothing when there is no answer to go by", async () => {
  const { setOpenPov, ...rest } = host();
  await povActions({ ...rest, send: async () => undefined }, "r1").save();
  expect(setOpenPov).not.toHaveBeenCalled();
});
