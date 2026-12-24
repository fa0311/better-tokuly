import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { chat, common, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import type { Plain } from "./talk";
import { showSecret } from "./view";

const ME = "me";
const AOI = "aoi";

const message = (id: string, seq: number, sender: string, control = false) =>
  create(chat.MessageSchema, {
    id,
    seq: BigInt(seq),
    sender: create(common.UserSummarySchema, { id: sender }),
    kind: chat.MessageKind.ENCRYPTED,
    createdAt: timestampFromMs(seq * 1000),
    encrypted: create(chat.EncryptedContentSchema, { epoch: 1n, deviceId: "d", control }),
  });

const words = { unreadable: "unreadable", before: "before", decrypting: "decrypting" };
const show = (
  messages: chat.Message[],
  plain: Record<string, Plain>,
  status: "ready" | "loading" = "ready",
) =>
  showSecret(messages, {
    plain,
    status,
    myId: ME,
    people: [create(common.UserSummarySchema, { id: AOI, displayName: "Aoi" })],
    words,
    origins: ["https://tokuly.test"],
  });

describe("a secret talk's messages on screen", () => {
  it("shows what they say, with edits and reactions folded in and the changes themselves hidden", () => {
    const shown = show(
      [
        message("a", 1, AOI),
        message("b", 2, ME),
        message("c", 3, AOI, true),
        message("d", 4, ME, true),
      ],
      {
        a: { kind: "message", sender: AOI, seq: 1, payload: { t: "text", text: "hi" } },
        b: { kind: "message", sender: ME, seq: 2, payload: { t: "text", text: "yo", reply: "a" } },
        c: {
          kind: "message",
          sender: AOI,
          seq: 3,
          payload: { t: "edit", target: "a", text: "hi!" },
        },
        d: {
          kind: "message",
          sender: ME,
          seq: 4,
          payload: { t: "react", target: "a", emoji: "👍", add: true },
        },
      },
    );
    expect(shown.map((m) => m.id)).toEqual(["a", "b"]);
    expect(shown[0]).toMatchObject({ kind: chat.MessageKind.TEXT, text: "hi!" });
    expect(shown[0]?.editedAt).toBeDefined();
    expect(shown[1]?.editedAt).toBeUndefined();
    expect(shown[0]?.reactions).toMatchObject([{ emoji: "👍", count: 1, reactedByMe: true }]);
    expect(shown[1]?.replyTo).toMatchObject({ messageId: "a", text: "hi!", sender: { id: AOI } });
  });

  it("ignores an edit by someone else than the sender", () => {
    const [first] = show([message("a", 1, AOI), message("c", 2, ME, true)], {
      a: { kind: "message", sender: AOI, seq: 1, payload: { t: "text", text: "mine" } },
      c: {
        kind: "message",
        sender: ME,
        seq: 2,
        payload: { t: "edit", target: "a", text: "yours" },
      },
    });
    expect(first?.text).toBe("mine");
  });

  it("never quotes an unsent message in a reply, loaded or not", () => {
    const reply = (loaded: boolean) => {
      const unsent = create(chat.MessageSchema, { ...message("a", 1, AOI), deleted: true });
      const answer: Plain = {
        kind: "message",
        sender: ME,
        seq: 2,
        payload: { t: "text", text: "really?", reply: "a" },
      };
      return show([...(loaded ? [unsent] : []), message("b", 2, ME)], { b: answer }).at(-1);
    };
    for (const loaded of [true, false]) {
      expect(reply(loaded)?.text).toBe("really?");
      expect(reply(loaded)?.replyTo).toMatchObject({ unavailable: true, text: "" });
    }
  });

  it("keeps stamp pictures to this app's own origin", () => {
    const stamp = (imageUrl: string) =>
      ({
        kind: "message",
        sender: AOI,
        seq: 1,
        payload: {
          t: "stamp",
          stamp: {
            id: "s",
            packId: "p",
            name: "wave",
            imageUrl,
            animationUrl: "",
            format: 1,
            width: 1,
            height: 1,
          },
        },
      }) satisfies Plain;
    const [ours] = show([message("a", 1, AOI)], { a: stamp("https://tokuly.test/media/s.webp") });
    const [theirs] = show([message("a", 1, AOI)], { a: stamp("https://tracker.test/pixel.webp") });
    expect(ours?.stamp?.imageUrl).toBe("https://tokuly.test/media/s.webp");
    expect(theirs?.stamp?.imageUrl).toBe("");
    expect(theirs?.kind).toBe(chat.MessageKind.STAMP);
  });

  it("says why a message cannot be read", () => {
    const shown = show(
      [message("old", 1, AOI), message("x", 2, AOI), message("y", 3, AOI), message("new", 4, AOI)],
      {
        x: { kind: "unreadable", why: "before" },
        y: { kind: "unreadable", why: "failed" },
      },
    );
    expect(shown.map((m) => m.text)).toEqual(["before", "before", "unreadable", "decrypting"]);
    expect(show([message("a", 1, AOI)], {}, "loading")[0]?.text).toBe("decrypting");
  });
});
