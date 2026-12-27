import { chat, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { capabilitiesOf, DEFAULT_CAPABILITIES, featureOf, memberLimitOf } from "./capabilities";
import { canInvite } from "./invites";

describe("capabilitiesOf", () => {
  it("has the defaults until the server answered", () => {
    expect(capabilitiesOf(undefined)).toEqual(DEFAULT_CAPABILITIES);
  });

  it("takes the server's limits and its defaults where it set none", () => {
    const caps = capabilitiesOf(create(chat.CapabilitiesSchema, { maxTextLength: 2000 }));
    expect(caps.maxTextLength).toBe(2000);
    expect(caps.maxAttachments).toBe(DEFAULT_CAPABILITIES.maxAttachments);
    // A server from before secret talks carried files says nothing of them.
    expect(caps.maxSecretFileBytes).toBe(0);
  });

  it("leaves room for a secret talk's previews and for what encryption adds", () => {
    const caps = capabilitiesOf(
      create(chat.CapabilitiesSchema, { maxAttachments: 7, maxSecretAttachmentBytes: 1000n }),
    );
    expect(caps).toMatchObject({ maxSecretFiles: 3, maxSecretFileBytes: 984 });
  });
});

describe("a secret group", () => {
  it("has a limit of its own, and no invite links for its owner either", () => {
    const caps = capabilitiesOf(create(chat.CapabilitiesSchema, { maxGroupMembers: 50 }));
    const of = (kind: chat.ConversationKind) =>
      create(chat.ConversationSchema, {
        kind,
        viewer: { role: chat.MemberRole.OWNER },
        membersCanInvite: true,
      });
    const { GROUP, SECRET_GROUP } = chat.ConversationKind;
    expect([memberLimitOf(of(GROUP), caps), canInvite(of(GROUP))]).toEqual([50, true]);
    expect([memberLimitOf(of(SECRET_GROUP), caps), canInvite(of(SECRET_GROUP))]).toEqual([
      DEFAULT_CAPABILITIES.maxSecretGroupMembers,
      false,
    ]);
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
