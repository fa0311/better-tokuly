import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { chat, common, create, media, toMillis } from "@tokuly/api";
import { accountOf, accountPerson, personId } from "@tokuly/core/chat";
import { describe, expect, it } from "vitest";
import type { Plain, TalkDevices } from "./state";
import { arriving, showSecret } from "./view";

const ME = "me";
const AOI = "aoi";

const message = (id: string, seq: number, sender: string, control = false) =>
  create(chat.MessageSchema, {
    id,
    seq: BigInt(seq),
    sender: accountPerson(create(common.UserSummarySchema, { id: sender })),
    kind: chat.MessageKind.ENCRYPTED,
    createdAt: timestampFromMs(seq * 1000),
    encrypted: create(chat.EncryptedContentSchema, { epoch: 1n, deviceId: "d", control }),
  });

const words = {
  unreadable: "unreadable",
  before: "before",
  decrypting: "decrypting",
  attachments: (files: media.Attachment[]) => `${files.length} files`,
  device: (change: string, person?: chat.Person) => `${accountOf(person)?.displayName} ${change}`,
};
const show = (
  messages: chat.Message[],
  plain: Record<string, Plain>,
  status: Parameters<typeof showSecret>[1]["status"] = "ready",
  more: Partial<Parameters<typeof showSecret>[1]> = {},
) =>
  showSecret(messages, {
    plain,
    status,
    myId: ME,
    people: [accountPerson(create(common.UserSummarySchema, { id: AOI, displayName: "Aoi" }))],
    words,
    origins: ["https://tokuly.test"],
    devices: undefined,
    hasOlder: false,
    hasNewer: false,
    waitedFor: 100n,
    ...more,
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
    expect(shown[1]?.replyTo).toMatchObject({ messageId: "a", text: "hi!" });
    expect(personId(shown[1]?.replyTo?.sender)).toBe(AOI);
  });

  it("gives files their room before they are there, and quotes them by what they are", () => {
    const part = (url: string, contentType: string, filename = "") => ({
      contentType,
      url,
      expires: 0 as const,
      size: 1234,
      encAlg: 1 as const,
      key: "",
      nonce: "",
      aad: "" as const,
      hashAlg: 1 as const,
      contentHash: "",
      description: "" as const,
      filename,
    });
    const photos: Plain = {
      kind: "message",
      sender: AOI,
      seq: 1,
      payload: {
        t: "media",
        text: "",
        items: [
          { kind: "image", file: part("p", "image/jpeg"), width: 400, height: 300 },
          { kind: "video", file: part("v", "video/mp4"), width: 90, height: 160, duration: 3 },
          { kind: "audio", file: part("a", "audio/webm"), duration: 2, waveform: "AP8=" },
          { kind: "file", file: part("f", "application/pdf", "plan.pdf") },
        ],
      },
    };
    const answer: Plain = {
      kind: "message",
      sender: ME,
      seq: 2,
      payload: { t: "text", text: "nice", reply: "a" },
    };
    const caption: Plain = {
      kind: "message",
      sender: AOI,
      seq: 3,
      payload: { t: "edit", target: "a", text: "Kyoto" },
    };
    const messages = [message("a", 1, AOI), message("b", 2, ME), message("c", 3, AOI, true)];
    const [first, second] = show(messages.slice(0, 2), { a: photos, b: answer });
    expect(first).toMatchObject({ kind: chat.MessageKind.MEDIA, text: "" });
    expect(first?.attachments).toMatchObject([
      { assetId: "p", url: "", kind: media.AssetKind.IMAGE, image: { width: 400, height: 300 } },
      { assetId: "v", kind: media.AssetKind.VIDEO, video: { height: 160, durationSeconds: 3 } },
      { assetId: "a", kind: media.AssetKind.AUDIO, waveform: new Uint8Array([0, 255]) },
      { assetId: "f", kind: media.AssetKind.FILE, fileName: "plan.pdf", sizeBytes: 1234n },
    ]);
    expect(second?.replyTo).toMatchObject({
      kind: chat.MessageKind.MEDIA,
      text: "4 files",
      thumbnailUrl: "",
    });
    const [edited, quoting] = show(messages, { a: photos, b: answer, c: caption });
    expect(edited).toMatchObject({ kind: chat.MessageKind.MEDIA, text: "Kyoto" });
    expect(quoting?.replyTo?.text).toBe("Kyoto");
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

  it("holds back what arrives until it is read, for as long as it is worth waiting", () => {
    const text = (seq: number, sender = AOI): Plain => ({
      kind: "message",
      sender,
      seq,
      payload: { t: "text", text: `${seq}` },
    });
    const messages = [message("a", 1, AOI), message("b", 2, AOI), message("c", 3, AOI)];
    const texts = (...[of, plain, status, more]: Parameters<typeof show>) =>
      show(of, plain, status, { waitedFor: -1n, ...more }).map((m) => m.text);
    expect(texts(messages, { a: text(1) })).toEqual(["1"]);
    expect(texts(messages, { a: text(1), b: text(2) })).toEqual(["1", "2"]);
    expect(texts(messages, { a: text(1) }, "ready", { waitedFor: 2n })).toEqual([
      "1",
      "decrypting",
    ]);
    // The keys are not there, or reading failed: nothing is on its way that would be worth it.
    expect(texts(messages, { a: text(1) }, "loading")).toEqual(["1", "decrypting", "decrypting"]);
    expect(texts(messages, { a: text(1) }, "failed")).toEqual(["1", "unreadable", "unreadable"]);
    // What this device sent it knows at once: what came just ahead of it is still being read.
    const own = [message("a", 1, AOI), message("b", 2, AOI), message("mine", 3, ME)];
    expect(texts(own, { a: text(1), mine: text(3, ME) })).toEqual(["1", "3"]);
    // A stretch of the history has nothing that arrives.
    expect(texts(messages, {}, "ready", { hasNewer: true })).toEqual([
      "before",
      "before",
      "before",
    ]);
    // A reaction is no message to wait for.
    const reacted = [message("a", 1, AOI), message("r", 2, AOI, true)];
    const live = { plain: { a: text(1) }, status: "ready", myId: ME, hasNewer: false } as const;
    expect(arriving(reacted, live)).toEqual([]);
    expect(arriving(messages, live).map((m) => m.id)).toEqual(["b", "c"]);
  });

  it("says where a device came or went, once the messages around it are loaded", () => {
    const at = (id: string, seq: number, epoch: number) => {
      const it = message(id, seq, AOI);
      if (it.encrypted) it.encrypted.epoch = BigInt(epoch);
      return it;
    };
    const devices: TalkDevices = {
      now: [],
      changes: [
        { deviceId: "d1", userId: AOI, epoch: 2, change: "joined", at: 1 },
        { deviceId: "d1", userId: AOI, epoch: 4, change: "left", at: 1 },
      ],
    };
    const lines = (messages: chat.Message[], hasOlder: boolean, hasNewer: boolean) =>
      show(messages, {}, "ready", { devices, hasOlder, hasNewer }).map((m) =>
        m.kind === chat.MessageKind.SYSTEM ? m.text : m.id,
      );
    const [a, b, c] = [at("a", 1, 1), at("b", 2, 3), at("c", 3, 3)];
    expect(lines([a, b, c], false, false)).toEqual(["a", "Aoi joined", "b", "c", "Aoi left"]);
    // Older or newer messages are still to come: a line that may belong among them waits.
    expect(lines([b, c], true, false)).toEqual(["b", "c", "Aoi left"]);
    expect(lines([a, b], true, true)).toEqual(["a", "Aoi joined", "b"]);
    expect(lines([], false, false)).toEqual(["Aoi joined", "Aoi left"]);
    // Nothing is marked as read by it.
    expect(show([a], {}, "ready", { devices }).at(-1)?.seq).toBe(0n);
  });

  it("names whose device went also when they are no member any more", () => {
    const removed = create(chat.MessageSchema, {
      id: "s",
      seq: 1n,
      kind: chat.MessageKind.SYSTEM,
      createdAt: timestampFromMs(1000),
      system: {
        type: chat.SystemEventType.MEMBER_REMOVED,
        targets: [
          accountPerson(create(common.UserSummarySchema, { id: "ren", displayName: "Ren" })),
        ],
      },
    });
    const devices: TalkDevices = {
      now: [],
      changes: [{ deviceId: "d1", userId: "ren", epoch: 2, change: "left", at: 1 }],
    };
    expect(show([removed], {}, "ready", { devices }).at(-1)?.text).toBe("Ren left");
  });

  it("dates a device's line by when it was seen, also once a later message stands below it", () => {
    const DAY = 24 * 3600 * 1000;
    const at = (id: string, seq: number, epoch: number, day: number) => {
      const it = message(id, seq, AOI);
      it.createdAt = timestampFromMs(day * DAY);
      if (it.encrypted) it.encrypted.epoch = BigInt(epoch);
      return it;
    };
    const line = (messages: chat.Message[], seenOn: number) => {
      const change = { deviceId: "d1", userId: AOI, epoch: 2, change: "joined" as const };
      const devices: TalkDevices = { now: [], changes: [{ ...change, at: seenOn * DAY }] };
      const shown = show(messages, {}, "ready", { devices });
      return toMillis(shown.find((m) => m.kind === chat.MessageKind.SYSTEM)?.createdAt) / DAY;
    };
    const [a, b] = [at("a", 1, 1, 10), at("b", 2, 2, 14)];
    expect([line([a], 11), line([a, b], 11)]).toEqual([11, 11]);
    // Seen only after what came later, or by a clock that is behind: it stays between the two.
    expect(line([a, b], 20)).toBe(14);
    expect([line([a], 5), line([a, b], 5)]).toEqual([10, 10]);
  });
});
