import { chat, create } from "@tokuly/api";
import { expect, it } from "vitest";
import { aiMessageUseAnswer, asksAiMessageUse } from "./ai-message-use";

const conversation = (askAiMessageUse: boolean) =>
  create(chat.ConversationSchema, { id: "c1", viewer: { askAiMessageUse } });
const settings = (messageUseAnswered: boolean) =>
  create(chat.AssistSettingsSchema, { messageUseAnswered });

it("asks where the server says, until there is an answer", () => {
  expect(asksAiMessageUse(conversation(true), settings(false))).toBe(true);
  expect(asksAiMessageUse(conversation(true), settings(true))).toBe(false);
  expect(asksAiMessageUse(conversation(false), settings(false))).toBe(false);
  // Not known yet, or a conversation in an event for everyone: not asked.
  expect(asksAiMessageUse(conversation(true), undefined)).toBe(false);
  expect(asksAiMessageUse(create(chat.ConversationSchema, { id: "c1" }), settings(false))).toBe(
    false,
  );
});

it("names the wording that was shown", () => {
  expect(aiMessageUseAnswer(true)).toEqual({ allow: true, wording: 2 });
});
