import { chat, create, type MessageInitShape, media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { testI18n } from "../testing/i18n";
import { make } from "../testing/make";
import { chatSentences } from "./preview";

const { callText, miniAppLink, previewText, replyText, systemText } = chatSentences(testI18n());

const ME = "me";
const user = (id: string, displayName = id) => ({ id, handle: id, displayName });
const message = (extra: MessageInitShape<typeof chat.MessageSchema>) =>
  make(
    chat.MessageSchema,
    { id: "m", kind: chat.MessageKind.TEXT, sender: user("aoi", "あおい") },
    extra,
  );
const attachment = (kind: media.AssetKind, fileName = "") =>
  create(media.AttachmentSchema, { kind, fileName });

describe("list previews", () => {
  it("says who wrote the last message: you, or the sender in a group", () => {
    expect(previewText(message({ text: "おはよ" }), ME, false)).toBe("おはよ");
    expect(previewText(message({ text: "おはよ" }), ME, true)).toBe("あおい: おはよ");
    expect(previewText(message({ text: "おはよ", sender: user(ME) }), ME, true)).toBe(
      "あなた: おはよ",
    );
    expect(previewText(undefined, ME, false)).toBe("");
  });

  it("names the thing a message links to in place of its address", () => {
    const text = "https://tokuly.example/miniapps/0193f6e2-7a10-7000-8000-000000000001";
    const link = message({ text });
    expect(previewText(link, ME, false, miniAppLink(text, "すごろく"))).toBe(
      "✨ ミニアプリ: すごろく",
    );
    expect(previewText(link, ME, false, miniAppLink(text, ""))).toBe("✨ ミニアプリ");
    expect(
      previewText(message({ text, sender: user(ME) }), ME, true, miniAppLink(text, "すごろく")),
    ).toBe("あなた: ✨ ミニアプリ: すごろく");
    expect(previewText(link, ME, false)).toBe(text);
    expect(
      previewText(message({ text: `みて\n${text}` }), ME, false, miniAppLink(text, "すごろく")),
    ).toBe("みて ✨ ミニアプリ: すごろく");
    expect(
      replyText(
        make(chat.ReplyReferenceSchema, { kind: chat.MessageKind.TEXT, text }),
        ME,
        miniAppLink(text, "すごろく"),
      ),
    ).toBe("✨ ミニアプリ: すごろく");
    expect(
      previewText(message({ text, deleted: true }), ME, false, miniAppLink(text, "すごろく")),
    ).toBe("メッセージの送信を取り消したよ");
  });

  it("puts a message with line breaks on one line", () => {
    expect(previewText(message({ text: "一行目\n\n二行目" }), ME, false)).toBe("一行目 二行目");
  });

  it("describes what cannot be shown as text", () => {
    expect(previewText(message({ kind: chat.MessageKind.STAMP, text: "" }), ME, false)).toBe(
      "スタンプを送信したよ",
    );
    expect(previewText(message({ kind: chat.MessageKind.LOCATION, text: "" }), ME, false)).toBe(
      "📍 位置情報",
    );
    expect(previewText(message({ kind: chat.MessageKind.HELLO, text: "" }), ME, false)).toBe(
      "👋 手を振ったよ",
    );
    expect(previewText(message({ deleted: true, text: "" }), ME, false)).toBe(
      "メッセージの送信を取り消したよ",
    );
  });

  it("says that a photo or video opens once", () => {
    const once = (video: boolean) =>
      previewText(message({ kind: chat.MessageKind.VIEW_ONCE, viewOnce: { video } }), ME, false);
    expect(once(false)).toBe("📷 1回だけの写真");
    expect(once(true)).toBe("🎬 1回だけの動画");
    const quoted = make(chat.ReplyReferenceSchema, { kind: chat.MessageKind.VIEW_ONCE });
    expect(replyText(quoted, ME)).toBe("1回だけの写真・動画");
  });

  it("names the attachments of a media message, with its caption", () => {
    const media1 = (attachments: media.Attachment[], text = "") =>
      previewText(message({ kind: chat.MessageKind.MEDIA, attachments, text }), ME, false);
    expect(media1([attachment(media.AssetKind.IMAGE)])).toBe("📷 写真");
    expect(
      media1([attachment(media.AssetKind.IMAGE), attachment(media.AssetKind.IMAGE)], "きれい"),
    ).toBe("📷 写真 2枚 きれい");
    expect(media1([attachment(media.AssetKind.VIDEO)])).toBe("🎬 動画");
    expect(media1([attachment(media.AssetKind.AUDIO)])).toBe("🎤 ボイスメッセージ");
    expect(media1([attachment(media.AssetKind.FILE, "宿題.pdf")])).toBe("宿題.pdf");
  });
});

describe("system notices", () => {
  const event = (
    type: chat.SystemEventType,
    extra: MessageInitShape<typeof chat.SystemEventSchema> = {},
  ) => make(chat.SystemEventSchema, { type, actor: user("aoi", "あおい") }, extra);

  it("builds the sentence from who did what to whom", () => {
    expect(systemText(event(chat.SystemEventType.GROUP_CREATED, { text: "放課後" }), ME)).toBe(
      "あおいがグループ「放課後」をつくったよ",
    );
    expect(
      systemText(
        event(chat.SystemEventType.MEMBERS_ADDED, { targets: [user("ren", "れん"), user(ME)] }),
        ME,
      ),
    ).toBe("あおいがれん、あなたを追加したよ");
    const approved = event(chat.SystemEventType.JOIN_APPROVED, { targets: [user(ME)] });
    expect(systemText(approved, ME)).toBe("あおいがあなたの参加を承認したよ");
    const shot = event(chat.SystemEventType.SCREENSHOT_TAKEN, { actor: user("ren", "れん") });
    expect(systemText(shot, ME)).toBe("れんが1回だけの写真・動画をスクリーンショットしたよ");
    expect(systemText(event(chat.SystemEventType.MEMBER_LEFT, { actor: user(ME) }), ME)).toBe(
      "あなたが退出したよ",
    );
    expect(systemText(event(chat.SystemEventType.BOT_INSTRUCTIONS_CHANGED), ME)).toBe(
      "あおいがTokuly Botへの指示を変えたよ",
    );
  });

  it("tells a hand-over from an inherited ownership", () => {
    expect(
      systemText(event(chat.SystemEventType.OWNER_CHANGED, { targets: [user("ren", "れん")] }), ME),
    ).toBe("あおいがれんにオーナーをゆずったよ");
    expect(
      systemText(
        event(chat.SystemEventType.OWNER_CHANGED, {
          actor: undefined,
          targets: [user("ren", "れん")],
        }),
        ME,
      ),
    ).toBe("れんがオーナーになったよ");
  });

  it("shows a notice from the server in the app's language", () => {
    const notice = (ja: string, en: string) =>
      systemText(event(chat.SystemEventType.NOTICE, { actor: undefined, notice: { ja, en } }), ME);
    expect(notice("このボットの持ち主が変わったよ", "This bot has a new owner")).toBe(
      "このボットの持ち主が変わったよ",
    );
    expect(notice("", "This bot has a new owner")).toBe("This bot has a new owner");
    expect(systemText(event(chat.SystemEventType.NOTICE, { actor: undefined }), ME)).toBe("");
  });

  it("shortens long lists of people", () => {
    const targets = ["a", "b", "c", "d", "e"].map((id) => user(id));
    expect(systemText(event(chat.SystemEventType.MEMBERS_ADDED, { targets }), ME)).toBe(
      "あおいがa、b ほか3人を追加したよ",
    );
  });
});

describe("call outcomes", () => {
  const call = (
    endReason: chat.CallEndReason,
    startedById: string,
    extra: MessageInitShape<typeof chat.CallSummarySchema> = {},
  ) => make(chat.CallSummarySchema, { state: chat.CallState.ENDED, endReason, startedById }, extra);

  it("reads differently for the caller and the person called", () => {
    expect(callText(call(chat.CallEndReason.MISSED, "aoi"), ME)).toBe("不在着信");
    expect(callText(call(chat.CallEndReason.MISSED, ME), ME)).toBe("応答なし");
    expect(callText(call(chat.CallEndReason.CANCELLED, "aoi"), ME)).toBe("不在着信");
    expect(callText(call(chat.CallEndReason.CANCELLED, ME), ME)).toBe("キャンセルした通話");
  });

  it("gives the length of a call that happened", () => {
    expect(callText(call(chat.CallEndReason.COMPLETED, ME, { durationSeconds: 205 }), ME)).toBe(
      "音声通話 3:25",
    );
    expect(
      callText(call(chat.CallEndReason.COMPLETED, ME, { durationSeconds: 65, video: true }), ME),
    ).toBe("ビデオ通話 1:05");
    expect(
      callText(create(chat.CallSummarySchema, { state: chat.CallState.ACTIVE, video: true }), ME),
    ).toBe("ビデオ通話中");
  });
});

describe("reply quotes", () => {
  const reply = (extra: MessageInitShape<typeof chat.ReplyReferenceSchema>) =>
    make(chat.ReplyReferenceSchema, { messageId: "m", kind: chat.MessageKind.TEXT }, extra);

  it("quotes the text, or says what the message was", () => {
    expect(replyText(reply({ text: "明日ひま？" }), ME)).toBe("明日ひま？");
    expect(replyText(reply({ kind: chat.MessageKind.STAMP }), ME)).toBe("スタンプを送信したよ");
    expect(replyText(reply({ unavailable: true, text: "" }), ME)).toBe("メッセージは削除されたよ");
  });
});
