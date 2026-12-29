import { chat, create, type MessageInitShape, media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { testI18n } from "../testing/i18n";
import { make } from "../testing/make";
import { account } from "../testing/person";
import { whoIs } from "./person";
import { chatSentences, type Reader } from "./preview";
import { conversationTitle } from "./title";

const { callText, miniAppLink, previewText, replyText, systemText } = chatSentences(testI18n());

const ME = "me";
/** Whom the sentences are written for. */
const TO: Reader = { myId: ME, who: whoIs() };
const message = (extra: MessageInitShape<typeof chat.MessageSchema>) =>
  make(
    chat.MessageSchema,
    { id: "m", kind: chat.MessageKind.TEXT, sender: account("aoi", "あおい") },
    extra,
  );
const attachment = (kind: media.AssetKind, fileName = "") =>
  create(media.AttachmentSchema, { kind, fileName });

describe("list previews", () => {
  it("says who wrote the last message: you, or the sender in a group", () => {
    expect(previewText(message({ text: "おはよ" }), TO, false)).toBe("おはよ");
    expect(previewText(message({ text: "おはよ" }), TO, true)).toBe("あおい: おはよ");
    expect(previewText(message({ text: "おはよ", sender: account(ME) }), TO, true)).toBe(
      "あなた: おはよ",
    );
    const gone = account("aoi", "", { deleted: true });
    expect(previewText(message({ text: "おはよ", sender: gone }), TO, true)).toBe(
      "退会したユーザー: おはよ",
    );
    expect(previewText(undefined, TO, false)).toBe("");
  });

  it("names the thing a message links to in place of its address", () => {
    const text = "https://tokuly.example/miniapps/0193f6e2-7a10-7000-8000-000000000001";
    const link = message({ text });
    expect(previewText(link, TO, false, miniAppLink(text, "すごろく"))).toBe(
      "✨ ミニアプリ: すごろく",
    );
    expect(previewText(link, TO, false, miniAppLink(text, ""))).toBe("✨ ミニアプリ");
    expect(
      previewText(message({ text, sender: account(ME) }), TO, true, miniAppLink(text, "すごろく")),
    ).toBe("あなた: ✨ ミニアプリ: すごろく");
    expect(previewText(link, TO, false)).toBe(text);
    expect(
      previewText(message({ text: `みて\n${text}` }), TO, false, miniAppLink(text, "すごろく")),
    ).toBe("みて ✨ ミニアプリ: すごろく");
    expect(
      replyText(
        make(chat.ReplyReferenceSchema, { kind: chat.MessageKind.TEXT, text }),
        TO,
        miniAppLink(text, "すごろく"),
      ),
    ).toBe("✨ ミニアプリ: すごろく");
    expect(
      previewText(message({ text, deleted: true }), TO, false, miniAppLink(text, "すごろく")),
    ).toBe("メッセージの送信を取り消したよ");
  });

  it("puts a message with line breaks on one line", () => {
    expect(previewText(message({ text: "一行目\n\n二行目" }), TO, false)).toBe("一行目 二行目");
  });

  it("describes what cannot be shown as text", () => {
    expect(previewText(message({ kind: chat.MessageKind.STAMP, text: "" }), TO, false)).toBe(
      "スタンプを送信したよ",
    );
    expect(previewText(message({ kind: chat.MessageKind.LOCATION, text: "" }), TO, false)).toBe(
      "📍 位置情報",
    );
    expect(previewText(message({ kind: chat.MessageKind.HELLO, text: "" }), TO, false)).toBe(
      "👋 手を振ったよ",
    );
    expect(previewText(message({ deleted: true, text: "" }), TO, false)).toBe(
      "メッセージの送信を取り消したよ",
    );
  });

  it("says that a photo or video opens once", () => {
    const once = (video: boolean) =>
      previewText(message({ kind: chat.MessageKind.VIEW_ONCE, viewOnce: { video } }), TO, false);
    expect(once(false)).toBe("📷 1回だけの写真");
    expect(once(true)).toBe("🎬 1回だけの動画");
    const quoted = make(chat.ReplyReferenceSchema, { kind: chat.MessageKind.VIEW_ONCE });
    expect(replyText(quoted, TO)).toBe("1回だけの写真・動画");
  });

  it("names the attachments of a media message, with its caption", () => {
    const media1 = (attachments: media.Attachment[], text = "") =>
      previewText(message({ kind: chat.MessageKind.MEDIA, attachments, text }), TO, false);
    expect(media1([attachment(media.AssetKind.IMAGE)])).toBe("📷 写真");
    expect(
      media1([attachment(media.AssetKind.IMAGE), attachment(media.AssetKind.IMAGE)], "きれい"),
    ).toBe("📷 写真 2枚 きれい");
    expect(media1([attachment(media.AssetKind.VIDEO)])).toBe("🎬 動画");
    expect(media1([attachment(media.AssetKind.AUDIO)])).toBe("🎤 ボイスメッセージ");
    expect(media1([attachment(media.AssetKind.FILE, "宿題.pdf")])).toBe("宿題.pdf");
    const mixed = [media.AssetKind.VIDEO, media.AssetKind.IMAGE, media.AssetKind.ANIMATION];
    expect(media1(mixed.map((kind) => attachment(kind)))).toBe("🎬 動画 📷 写真 2枚");
    expect(
      media1([attachment(media.AssetKind.IMAGE), attachment(media.AssetKind.FILE, "宿題.pdf")]),
    ).toBe("📷 写真 📎 ファイル");
  });
});

describe("what a group is called", () => {
  const group = (extra: MessageInitShape<typeof chat.ConversationSchema>) =>
    make(chat.ConversationSchema, { kind: chat.ConversationKind.SECRET_GROUP }, extra);
  const title = (conversation: chat.Conversation) =>
    conversationTitle(testI18n(), conversation, ME, ({ displayName }) => displayName);

  it("is its name, or the others in it with how many more there are", () => {
    const members = [account("aoi", "あおい"), account(ME, "わたし"), account("ren", "れん")];
    expect(title(group({ name: "放課後", members, memberCount: 3 }))).toBe("放課後");
    expect(title(group({ members, memberCount: 3 }))).toBe("あおい、れん");
    expect(title(group({ members, memberCount: 6 }))).toBe("あおい、れん ほか3人");
  });

  it("is what it is once nobody else is in it", () => {
    const members = [account(ME, "わたし")];
    expect(title(group({ members, memberCount: 1 }))).toBe("シークレットグループ");
    expect(title(group({ kind: chat.ConversationKind.GROUP, members, memberCount: 1 }))).toBe(
      "グループ",
    );
  });
});

describe("what a direct talk is called", () => {
  const title = (members: MessageInitShape<typeof chat.ConversationSchema>["members"]) =>
    conversationTitle(
      testI18n(),
      make(chat.ConversationSchema, { kind: chat.ConversationKind.DIRECT }, { members }),
      ME,
      ({ displayName }) => displayName,
    );

  it("is the other person, or an account that is gone", () => {
    expect(title([account("aoi", "あおい"), account(ME, "わたし")])).toBe("あおい");
    expect(title([account(ME, "わたし")])).toMatch(/削除|退会/);
  });
});

describe("system notices", () => {
  const event = (
    type: chat.SystemEventType,
    extra: MessageInitShape<typeof chat.SystemEventSchema> = {},
  ) => make(chat.SystemEventSchema, { type, actor: account("aoi", "あおい") }, extra);

  it("builds the sentence from who did what to whom", () => {
    expect(systemText(event(chat.SystemEventType.GROUP_CREATED), TO)).toMatch(
      /がシークレットグループをつくったよ$/,
    );
    expect(systemText(event(chat.SystemEventType.GROUP_RENAMED), TO)).toBe(
      "あおいがグループ名を変更したよ",
    );
    expect(systemText(event(chat.SystemEventType.GROUP_CREATED, { text: "放課後" }), TO)).toBe(
      "あおいがグループ「放課後」をつくったよ",
    );
    expect(
      systemText(
        event(chat.SystemEventType.MEMBERS_ADDED, {
          targets: [account("ren", "れん"), account(ME)],
        }),
        TO,
      ),
    ).toBe("あおいがれん、あなたを追加したよ");
    const approved = event(chat.SystemEventType.JOIN_APPROVED, { targets: [account(ME)] });
    expect(systemText(approved, TO)).toBe("あおいがあなたの参加を承認したよ");
    const shot = event(chat.SystemEventType.SCREENSHOT_TAKEN, { actor: account("ren", "れん") });
    expect(systemText(shot, TO)).toBe("れんが1回だけの写真・動画をスクリーンショットしたよ");
    expect(systemText(event(chat.SystemEventType.MEMBER_LEFT, { actor: account(ME) }), TO)).toBe(
      "あなたが退出したよ",
    );
    expect(systemText(event(chat.SystemEventType.BOT_INSTRUCTIONS_CHANGED), TO)).toBe(
      "あおいがTokuly Botへの指示を変えたよ",
    );
  });

  it("tells a hand-over from an inherited ownership", () => {
    expect(
      systemText(
        event(chat.SystemEventType.OWNER_CHANGED, { targets: [account("ren", "れん")] }),
        TO,
      ),
    ).toBe("あおいがれんにオーナーをゆずったよ");
    expect(
      systemText(
        event(chat.SystemEventType.OWNER_CHANGED, {
          actor: undefined,
          targets: [account("ren", "れん")],
        }),
        TO,
      ),
    ).toBe("れんがオーナーになったよ");
  });

  it("shows a notice from the server in the app's language", () => {
    const notice = (ja: string, en: string) =>
      systemText(event(chat.SystemEventType.NOTICE, { actor: undefined, notice: { ja, en } }), TO);
    expect(notice("このボットの持ち主が変わったよ", "This bot has a new owner")).toBe(
      "このボットの持ち主が変わったよ",
    );
    expect(notice("", "This bot has a new owner")).toBe("This bot has a new owner");
    expect(systemText(event(chat.SystemEventType.NOTICE, { actor: undefined }), TO)).toBe("");
  });

  it("shortens long lists of people", () => {
    const targets = ["a", "b", "c", "d", "e"].map((id) => account(id));
    expect(systemText(event(chat.SystemEventType.MEMBERS_ADDED, { targets }), TO)).toBe(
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
    expect(replyText(reply({ text: "明日ひま？" }), TO)).toBe("明日ひま？");
    expect(replyText(reply({ kind: chat.MessageKind.STAMP }), TO)).toBe("スタンプを送信したよ");
    expect(replyText(reply({ unavailable: true, text: "" }), TO)).toBe("メッセージは削除されたよ");
  });
});
