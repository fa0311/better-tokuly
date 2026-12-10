import { describe, expect, it, vi } from "vitest";
import {
  type ClientErrorContext,
  clientErrorReport,
  createClientErrorReporter,
  scrubMessage,
  scrubStack,
} from "./client-report";

const context: ClientErrorContext = {
  release: "index-AbC_12.js",
  route: "/u/$handle",
  os: "Android 15",
  deviceClass: "phone",
};

describe("what a client error report carries", () => {
  it("takes out of a message what could name someone or somewhere", () => {
    expect(scrubMessage("Cannot read properties of undefined (reading 'displayName')")).toBe(
      "Cannot read properties of undefined (reading '…')",
    );
    expect(scrubMessage("failed for hana@example.org at https://tokuly.example/u/hana?x=1")).toBe(
      "failed for <redacted> at <redacted>",
    );
    expect(scrubMessage("@hana at 35.6812, 139.7671 「ひみつの はなし」")).toBe(
      "<redacted> at 0.0, 0.0 「…」",
    );
  });

  it("keeps the frames of a stack, without origins and queries", () => {
    const stack = [
      "TypeError: hana@example.org is not a function",
      "    at render (https://tokuly.example/assets/index-0a1b.js?v=3:12:3401)",
      "    at async load (app:///main.jsbundle:1:99)",
      "show@https://tokuly.example/assets/a.js:4:5",
      "  note: something",
    ].join("\n");
    expect(scrubStack(stack)).toBe(
      [
        "at render (/assets/index-0a1b.js:12:3401)",
        "at async load (/main.jsbundle:1:99)",
        "show@/assets/a.js:4:5",
      ].join("\n"),
    );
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
    return {
      send,
      ...createClientErrorReporter({ context: () => context, enabled: () => enabled, send, limit }),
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
      context: () => context,
      enabled: () => true,
      send: () => Promise.reject(new Error("offline")),
    });
    expect(() => failing.report(new Error("boom"), "uncaught")).not.toThrow();
    await Promise.resolve();
  });
});
