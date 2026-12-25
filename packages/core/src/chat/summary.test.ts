import { create, type MessageInitShape } from "@bufbuild/protobuf";
import { Code, ConnectError, chat, common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { mayAskAgain, offersSummary, readSummary, SUMMARY_FROM, type Summary } from "./summary";

const settings = (init: MessageInitShape<typeof chat.AssistSettingsSchema> = {}) =>
  create(chat.AssistSettingsSchema, {
    bot: create(common.UserSummarySchema, { id: "bot" }),
    botEnabled: true,
    recipient: create(chat.AssistRecipientSchema, { name: "local" }),
    ...init,
  });

const conversation = (kind: chat.ConversationKind, requestState = chat.RequestState.ACCEPTED) =>
  create(chat.ConversationSchema, { id: "c", kind, viewer: { requestState } });

const { GROUP, DIRECT, SECRET, ANONYMOUS_GROUP } = chat.ConversationKind;

describe("offersSummary", () => {
  it("is offered in a group once enough was missed", () => {
    expect(offersSummary(conversation(GROUP), settings(), SUMMARY_FROM)).toBe(true);
    expect(offersSummary(conversation(GROUP), settings(), SUMMARY_FROM - 1)).toBe(false);
  });

  it("is not offered where the server refuses it", () => {
    for (const kind of [DIRECT, SECRET, ANONYMOUS_GROUP])
      expect(offersSummary(conversation(kind), settings(), 100)).toBe(false);
    expect(offersSummary(conversation(GROUP, chat.RequestState.PENDING), settings(), 100)).toBe(
      false,
    );
  });

  it("is not there without the bot, its switch or somebody who receives it", () => {
    const group = conversation(GROUP);
    expect(offersSummary(group, undefined, 100)).toBe(false);
    expect(offersSummary(group, settings({ bot: undefined }), 100)).toBe(false);
    expect(offersSummary(group, settings({ botEnabled: false }), 100)).toBe(false);
    expect(offersSummary(group, settings({ recipient: undefined }), 100)).toBe(false);
  });
});

const part = (text: string, messagesLeftOut = false) =>
  create(chat.SummarizeUnreadResponseSchema, { text, messagesLeftOut });

/** Reads a summary to its end, and gives back all that was shown. */
function shownOf(open: (signal: AbortSignal) => AsyncIterable<chat.SummarizeUnreadResponse>) {
  const shown: Summary[] = [];
  return new Promise<Summary[]>((resolve) => {
    readSummary(open, (summary) => {
      shown.push(summary);
      if (summary.state !== "writing") resolve(shown);
    });
  });
}

const refusal = (reason: string, code: Code) =>
  new ConnectError(reason, code, { "x-tokuly-error": reason });

describe("readSummary", () => {
  it("grows and ends whole", async () => {
    const shown = await shownOf(async function* () {
      yield part("", true);
      yield part("・10時に駅", true);
    });
    expect(shown.map(({ state, text, leftOut }) => [state, text, leftOut])).toEqual([
      ["writing", "", true],
      ["writing", "・10時に駅", true],
      ["whole", "・10時に駅", true],
    ]);
  });

  it("says that there was nothing when it ends without a word", async () => {
    const shown = await shownOf(async function* () {
      yield part("", true);
    });
    expect(shown.at(-1)).toMatchObject({ state: "nothing", leftOut: true });
  });

  it("keeps what was written when it breaks off, but nothing of what the AI declined", async () => {
    const failing = (reason: string) =>
      shownOf(async function* () {
        yield part("・10時に");
        throw refusal(reason, Code.Unavailable);
      });
    expect((await failing("AI_UNAVAILABLE")).at(-1)).toMatchObject({
      state: "failed",
      text: "・10時に",
    });
    expect((await failing("AI_REFUSED")).at(-1)).toMatchObject({ state: "failed", text: "" });
  });

  it("tells nothing more once it was stopped or left", async () => {
    for (const end of ["stop", "leave"] as const) {
      const shown: Summary[] = [];
      let signal: AbortSignal | undefined;
      let more = () => {};
      const waiting = new Promise<void>((resolve) => {
        more = resolve;
      });
      const reading = readSummary(
        async function* (given) {
          signal = given;
          yield part("・10時に");
          await waiting;
          yield part("・10時に駅");
        },
        (summary) => shown.push(summary),
      );
      await new Promise((resolve) => setTimeout(resolve));
      reading[end]();
      more();
      await new Promise((resolve) => setTimeout(resolve));
      expect(signal?.aborted).toBe(true);
      expect(shown.map(({ state, text }) => [state, text])).toEqual([
        ["writing", "・10時に"],
        ...(end === "stop" ? [["stopped", "・10時に"]] : []),
      ]);
    }
  });
});

describe("mayAskAgain", () => {
  it("is no use before the limit is over, or in a group one left", () => {
    expect(mayAskAgain(refusal("SUMMARY_LIMIT", Code.ResourceExhausted))).toBe(false);
    expect(mayAskAgain(refusal("CONVERSATION_NOT_FOUND", Code.NotFound))).toBe(false);
    expect(mayAskAgain(refusal("AI_UNAVAILABLE", Code.Unavailable))).toBe(true);
  });
});
