import { Code, ConnectError, chat, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { botAgreementPoints, botHint, enableBot, mentionsBot } from "./bot";

describe("mentionsBot", () => {
  it("finds the handle as a mention only", () => {
    expect(mentionsBot("@tokuly_bot 集合何時？", "tokuly_bot")).toBe(true);
    expect(mentionsBot("ねえ @Tokuly_Bot", "tokuly_bot")).toBe(true);
    expect(mentionsBot("@tokuly_bot2 だれ？", "tokuly_bot")).toBe(false);
    expect(mentionsBot("mail@tokuly_bot", "tokuly_bot")).toBe(false);
    expect(mentionsBot("tokuly_bot って何", "tokuly_bot")).toBe(false);
  });
});

describe("botHint", () => {
  const settings = (change: Partial<chat.AssistSettings>): chat.AssistSettings => ({
    ...create(chat.AssistSettingsSchema, {
      bot: { id: "bot", handle: "tokuly_bot", displayName: "Tokuly Bot", bot: true },
      botEnabled: true,
      recipient: { provider: chat.AiProvider.ANTHROPIC, name: "Anthropic" },
      botRecipientAgreed: true,
    }),
    ...change,
  });

  it("says why the bot will not answer a mention, and nothing otherwise", () => {
    expect(botHint(settings({}), "@tokuly_bot やっほー")).toBeNull();
    expect(botHint(settings({ botEnabled: false }), "@tokuly_bot やっほー")).toBe("botOff");
    expect(botHint(settings({ recipient: undefined }), "@tokuly_bot やっほー")).toBe("assistOff");
    expect(botHint(settings({ botRecipientAgreed: false }), "@tokuly_bot やっほー")).toBe(
      "notAgreed",
    );
    expect(botHint(settings({ botEnabled: false }), "やっほー")).toBeNull();
    expect(botHint(settings({ bot: undefined }), "@tokuly_bot やっほー")).toBeNull();
    expect(botHint(undefined, "@tokuly_bot")).toBeNull();
  });
});

describe("enableBot", () => {
  const to = (name: string, ownKey = false) =>
    create(chat.AssistRecipientSchema, { provider: chat.AiProvider.ANTHROPIC, name, ownKey });
  /** A server that sends to `route`, and a person who answers `yes`. */
  const world = (route: chat.AssistRecipient | undefined, yes: boolean, agreed = false) => {
    const state = {
      route,
      asked: [] as string[],
      answered: [] as number[],
      enabled: [] as (string | undefined)[],
    };
    const run = () =>
      enableBot(
        {
          read: async () =>
            create(chat.AssistSettingsSchema, {
              recipient: state.route,
              botRecipientAgreed: agreed,
            }),
          ask: async (recipient, send) => {
            state.asked.push(recipient.name);
            // The operator moves the provider while the question is open.
            if (recipient.name === "old.example") state.route = to("new.example");
            // The question stays until the answer is in, and tells no refusal (`sendYes`).
            if (yes) await send().catch(() => undefined);
            state.answered.push(state.enabled.length);
          },
        },
        async ({ agreedRecipient, agreedWording }) => {
          if (agreedRecipient?.name !== state.route?.name)
            throw new ConnectError("", Code.FailedPrecondition, {
              "x-tokuly-error": "AI_RECIPIENT_NOT_AGREED",
            });
          // The server refuses a yes that does not say to which wording.
          expect(agreedWording).toBe(agreedRecipient && 7);
          state.enabled.push(agreedRecipient?.name);
          return "on";
        },
      );
    return { state, run };
  };

  it("names the recipient the person agreed to, and asks again when it changed meanwhile", async () => {
    const { state, run } = world(to("old.example"), true);
    expect(await run()).toBe("on");
    expect(state.asked).toEqual(["old.example", "new.example"]);
    expect(state.enabled).toEqual(["new.example"]);
    // Each question went with the answer to its own yes, not before it.
    expect(state.answered).toEqual([0, 1]);
  });

  it("changes nothing without a yes", async () => {
    const { state, run } = world(to("Anthropic"), false);
    expect(await run()).toBeUndefined();
    expect(state.enabled).toEqual([]);
  });

  it("asks nothing when it was agreed to, or when nobody would receive it", async () => {
    for (const { state, run } of [world(to("Anthropic"), false, true), world(undefined, false)]) {
      expect(await run()).toBe("on");
      expect(state.asked).toEqual([]);
    }
  });

  it("says when the person's own key is used", () => {
    expect(botAgreementPoints(to("Anthropic"))).not.toContain("assist.consent.ownKey");
    expect(botAgreementPoints(to("Anthropic", true))).toContain("assist.consent.ownKey");
  });
});
