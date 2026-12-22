import { Code, ConnectError, chat, create } from "@tokuly/api";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type AgreementHost,
  agreementPoints,
  NotAgreed,
  repeatAgreed,
  withAgreement,
} from "./assist";

const { ANTHROPIC, OPENAI } = chat.AiProvider;
const recipient = (provider: chat.AiProvider, name: string, ownKey = false) =>
  create(chat.AssistRecipientSchema, { provider, name, ownKey });
const refusal = (reason: string) =>
  new ConnectError("refused", Code.FailedPrecondition, { "x-tokuly-error": reason });

/** Where the server sends the text now. */
let route: chat.AssistRecipient | undefined;
let kept: string | null;
let answers: boolean[];
let asked: string[];
let received: string[];
let host: AgreementHost;

/** The server: refuses unless its route was agreed to. */
const send = async (agreed: chat.AssistRecipient) => {
  if (!route) throw refusal("AI_TURNED_OFF");
  if (
    agreed.provider !== route.provider ||
    agreed.name !== route.name ||
    agreed.ownKey !== route.ownKey
  )
    throw refusal("AI_RECIPIENT_NOT_AGREED");
  received.push(agreed.name);
  return "answer";
};

beforeEach(() => {
  route = recipient(ANTHROPIC, "Anthropic");
  kept = null;
  answers = [];
  asked = [];
  received = [];
  host = {
    read: vi.fn(async () => route),
    kept: () => kept,
    keep: (text) => {
      kept = text;
    },
    ask: async (to) => {
      asked.push(to.name);
      return answers.shift() ?? false;
    },
    nobody: vi.fn(),
  };
});

describe("withAgreement", () => {
  it("asks once, keeps a yes, and reads nothing again while it holds", async () => {
    expect(await withAgreement(host, send)).toBeUndefined();
    expect(received).toEqual([]);
    answers = [true];
    expect(await withAgreement(host, send)).toBe("answer");
    expect(await withAgreement(host, send)).toBe("answer");
    expect(asked).toEqual(["Anthropic", "Anthropic"]);
    expect(host.read).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["provider", recipient(OPENAI, "Anthropic")],
    ["host", recipient(ANTHROPIC, "proxy.example")],
    ["key", recipient(ANTHROPIC, "Anthropic", true)],
  ])("asks again when the server refuses for another %s", async (_, next) => {
    answers = [true];
    await withAgreement(host, send);
    route = next;
    expect(await withAgreement(host, send)).toBeUndefined();
    expect(asked).toEqual(["Anthropic", next.name]);
    expect(received).toHaveLength(1);
    answers = [true];
    expect(await withAgreement(host, send)).toBe("answer");
    expect(received).toHaveLength(2);
  });

  it("goes back to a recipient agreed to before without asking", async () => {
    answers = [true, true];
    await withAgreement(host, send);
    route = recipient(OPENAI, "OpenAI");
    await withAgreement(host, send);
    route = recipient(ANTHROPIC, "Anthropic");
    expect(await withAgreement(host, send)).toBe("answer");
    expect(asked).toEqual(["Anthropic", "OpenAI"]);
  });

  it("says when nobody would receive the text", async () => {
    route = undefined;
    expect(await withAgreement(host, send)).toBeUndefined();
    expect(host.nobody).toHaveBeenCalled();
    expect(asked).toEqual([]);
  });

  it("gives up on a server that keeps refusing, and passes other errors on", async () => {
    answers = [true];
    const refuse = vi.fn(async () => {
      throw refusal("AI_RECIPIENT_NOT_AGREED");
    });
    await expect(withAgreement(host, refuse)).rejects.toThrow("refused");
    expect(refuse).toHaveBeenCalledTimes(3);
    const fail = vi.fn(async () => {
      throw refusal("AI_UNAVAILABLE");
    });
    await expect(withAgreement(host, fail)).rejects.toThrow("refused");
    expect(fail).toHaveBeenCalledTimes(1);
  });

  it("asks again when what was kept is of an older form", async () => {
    kept = JSON.stringify(["tokuly.chat.assistConsent:1:anthropic", { name: "" }, 3]);
    await withAgreement(host, send);
    expect(asked).toEqual(["Anthropic"]);
    kept = "not json";
    await withAgreement(host, send);
    expect(asked).toHaveLength(2);
  });
});

describe("repeatAgreed", () => {
  it("sends to an agreed recipient only, and never asks", async () => {
    await expect(repeatAgreed(host, send)).rejects.toBeInstanceOf(NotAgreed);
    answers = [true];
    await withAgreement(host, send);
    expect(await repeatAgreed(host, send)).toBe("answer");
    route = recipient(OPENAI, "OpenAI");
    await expect(repeatAgreed(host, send)).rejects.toBeInstanceOf(NotAgreed);
    expect(asked).toEqual(["Anthropic"]);
    expect(received).toHaveLength(2);
  });
});

it("says so when the text goes with the person's own key", () => {
  expect(agreementPoints(recipient(ANTHROPIC, "Anthropic"))).not.toContain("assist.consent.ownKey");
  expect(agreementPoints(recipient(ANTHROPIC, "Anthropic", true))).toContain(
    "assist.consent.ownKey",
  );
});
