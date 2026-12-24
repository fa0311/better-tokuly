import { describe, expect, it, vi } from "vitest";
import type { ClientErrorKind } from "./kinds";
import { type ClientErrorContext, clientErrorReport, createClientErrorReporter } from "./report";
import { scrubMessage, scrubName, scrubOs, scrubStack } from "./scrub";
import cases from "./scrub-cases.json";

const context: ClientErrorContext = {
  release: "index-AbC_12.js",
  route: "/u/$handle",
  os: "Android 15",
  deviceClass: "phone",
};

describe("what a client error report carries", () => {
  it.each([
    ["a message", scrubMessage, cases.messages],
    ["a name", scrubName, cases.names],
    ["a system", scrubOs, cases.systems],
    ["a stack", scrubStack, cases.stacks],
  ] as const)("takes out of %s what could name someone or somewhere", (_, scrub, of) => {
    for (const [given = "", kept] of of) expect(scrub(given)).toBe(kept);
  });

  it("cleans what it cleaned once more without a change", () => {
    for (const [, kept = ""] of cases.messages) expect(scrubMessage(kept)).toBe(kept);
    for (const [, kept = ""] of cases.stacks) expect(scrubStack(kept)).toBe(kept);
  });

  it("reads the start of a very long message only, and no half of a word", () => {
    const words = `${"no ".repeat(660)}for hana@example.org`;
    expect(scrubMessage(`${"x ".repeat(996)}hana_tanaka@example.org`)).not.toContain("hana");
    expect(scrubMessage(words)).toHaveLength(500);
    expect(scrubMessage(`data:image/png;base64,${"iVBOR/w0KGgo".repeat(100_000)}`)).toBe("");
  });

  it("describes anything thrown, and never passes an address for a route", () => {
    const report = clientErrorReport(new TypeError("x is 42"), "render", {
      ...context,
      route: "/u/hana?tab=1",
    });
    expect(report).toMatchObject({
      name: "TypeError",
      message: "x is 0",
      route: "",
      kind: "render",
    });
    expect(clientErrorReport("just a string", "uncaught", context)).toMatchObject({
      name: "string",
      os: "Android 15",
      message: "just a string",
      stack: "",
      route: "/u/$handle",
      release: "index-AbC_12.js",
    });
  });
});

describe("the reporter", () => {
  const reporter = (enabled = true, limit = 2) => {
    const send = vi.fn(async () => {});
    const { report } = createClientErrorReporter({ enabled: () => enabled, send, limit });
    return {
      send,
      report: (thrown: unknown, kind: ClientErrorKind) => report(thrown, kind, context),
    };
  };

  it("sends each different error once, and no more than its limit", () => {
    const { send, report } = reporter();
    const error = new Error("boom");
    report(error, "uncaught");
    report(error, "uncaught");
    expect(send).toHaveBeenCalledTimes(1);
    // A refusal of the API or a lost connection is not the client's error.
    report(
      Object.assign(new Error("[unavailable]"), { name: "ConnectError" }),
      "unhandledRejection",
    );
    expect(send).toHaveBeenCalledTimes(1);
    report(new Error("another"), "uncaught");
    report(new Error("a third"), "uncaught");
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("sends nothing when the person turned reports off, and survives a failing send", async () => {
    const off = reporter(false);
    off.report(new Error("boom"), "uncaught");
    expect(off.send).not.toHaveBeenCalled();
    const failing = createClientErrorReporter({
      enabled: () => true,
      send: () => Promise.reject(new Error("offline")),
    });
    expect(() => failing.report(new Error("boom"), "uncaught", context)).not.toThrow();
    await Promise.resolve();
  });
});
