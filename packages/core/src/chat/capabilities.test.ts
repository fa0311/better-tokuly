import { chat, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { capabilitiesOf, DEFAULT_CAPABILITIES, featureOf } from "./capabilities";

describe("capabilitiesOf", () => {
  it("has the defaults until the server answered", () => {
    expect(capabilitiesOf(undefined)).toEqual(DEFAULT_CAPABILITIES);
  });

  it("takes the server's limits and its defaults where it set none", () => {
    const caps = capabilitiesOf(create(chat.CapabilitiesSchema, { maxTextLength: 2000 }));
    expect(caps.maxTextLength).toBe(2000);
    expect(caps.maxAttachments).toBe(DEFAULT_CAPABILITIES.maxAttachments);
  });
});

describe("featureOf", () => {
  it("says that nobody knows while the answer is missing, not that there are none", () => {
    expect(featureOf(undefined, "callsEnabled")).toBe("unknown");
    for (const callsEnabled of [true, false])
      expect(featureOf(create(chat.CapabilitiesSchema, { callsEnabled }), "callsEnabled")).toBe(
        callsEnabled,
      );
  });
});
