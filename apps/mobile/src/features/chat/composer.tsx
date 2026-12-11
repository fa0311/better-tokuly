import { useQueryClient } from "@tanstack/react-query";
import { chat, type common, create } from "@tokuly/api";
import { classifyAttachment, mentionAt, needsConversion, playTime } from "@tokuly/core/chat";
import { miniAppMessage } from "@tokuly/core/miniapps";
import { Image } from "expo-image";
import {
  Clapperboard,
  FileText,
  ImagePlus,
  SendHorizontal,
  Smile,
  Sticker,
  X,
} from "lucide-react-native";
import { type ComponentRef, Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { nameOf, UserFace, UserName } from "#/components/identity";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { useAddMedia, useLimitsText } from "#/features/media/add-media";
import { pickFile } from "#/features/media/files";
import type { LocalMedia } from "#/features/media/posts";
import { MiniAppPicker } from "#/features/miniapps/store-picker";
import { useHanded } from "#/features/share/shared";
import { StampPicker } from "#/features/stamps/picker";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import { useTheme } from "#/lib/theme";
import { BotMentionHint } from "./bot";
import { editMessage, useCapabilities } from "./data";
import { loadDraft, saveDraft, useDrafts } from "./drafts";
import { useMembers } from "./members";
import { type OutgoingFile, send } from "./outbox";
import { PlaceShare } from "./place-card";
import { replyText } from "./text";

/** A typing indicator is repeated this often while typing goes on (others drop it after 6 s). */
const TYPING_EVERY_MS = 3_000;

/** As many members as the web's list offers at once. */
const MENTION_CHOICES = 6;

interface MentionChoice {
  key: string;
  handle: string;
  user?: common.UserSummary;
}

function fileOf(media: LocalMedia): OutgoingFile {
  return {
    kind: media.kind,
    uri: media.uri,
    name: media.name,
    type: media.contentType,
    width: media.width,
    height: media.height,
    durationSeconds: media.duration,
  };
}

/**
 * Writing in a conversation: text with custom emoji, photos and videos from the library or the
 * camera (through `useAddMedia`), a file from the system's chooser, a place, a stamp, a mini app
 * from the store (its card), asking for a POV, a reply to a message, or editing one of the viewer's own messages.
 * In a group, an `@` being typed lists the members (and everyone) to pick from. What is typed
 * and not sent is the conversation's draft (`./drafts`): it is back when the conversation opens
 * again and after an edit. Others see "typing" while it goes on.
 */
export function Composer({
  conversationId,
  myId,
  replyTo,
  editing,
  onDone,
  textOnly,
  group,
  onRequestPov,
}: {
  conversationId: string;
  myId: string;
  replyTo: chat.Message | null;
  editing: chat.Message | null;
  /** Clears the reply or the edit. */
  onDone(): void;
  /** A message request still waiting: text and stamps only. */
  textOnly: boolean;
  /** Opens "ask for a POV" (a friend in a direct conversation, or everyone in a group). */
  onRequestPov?(): void;
  /** A group: an `@` lists its members, and a mention of Tokuly Bot it will not answer gets a hint. */
  group: boolean;
}) {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { t: tmedia } = useTranslation("media");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { maxTextLength, maxAttachments } = useCapabilities();
  const [text, setText] = useState(() => loadDraft(conversationId));
  const [files, setFiles] = useState<OutgoingFile[]>([]);
  const [place, setPlace] = useState(false);
  const [picking, setPicking] = useState(false);
  const [stamps, setStamps] = useState(false);
  const [miniApps, setMiniApps] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const [caret, setCaret] = useState(text.length);
  /** Where the caret belongs once an inserted mention or emoji is in the field. */
  const caretAfterInsert = useRef<number | null>(null);
  const typedAt = useRef(0);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: when the text with the insertion is in the field.
  useEffect(() => {
    const position = caretAfterInsert.current;
    if (position === null) return;
    caretAfterInsert.current = null;
    input.current?.setSelection?.(position, position);
  }, [text]);

  // What the device kept arrives a moment after a cold start: a field still empty takes its draft.
  const draftsReady = useDrafts((state) => state.ready);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the kept drafts are in.
  useEffect(() => {
    if (draftsReady && !editing) setText((current) => current || loadDraft(conversationId));
  }, [draftsReady]);

  // What the share chooser handed to this conversation: the text and the files are here to be
  // looked at and sent, as if they had been written and picked.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the conversation opens.
  useEffect(() => {
    const handed = useHanded.getState().take(`chat:${conversationId}`);
    if (!handed) return;
    const handedText = handed.text;
    if (handedText)
      setText((current) =>
        (current ? `${current}\n${handedText}` : handedText).slice(0, maxTextLength),
      );
    if (!textOnly && handed.files.length > 0) {
      if (handed.files.length > maxAttachments)
        toast.error(t("composer.tooManyFiles", { count: maxAttachments }));
      setFiles(
        handed.files.slice(0, maxAttachments).map((file) => ({
          kind: file.kind,
          uri: file.uri,
          name: file.name,
          type: file.contentType,
          size: file.size,
        })),
      );
    }
  }, [conversationId]);

  // Editing takes over the field; the draft comes back afterwards.
  const editingId = editing?.id;
  const wasEditing = useRef(editingId);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only switching into or out of editing resets the field.
  useEffect(() => {
    if (wasEditing.current === editingId) return;
    wasEditing.current = editingId;
    setText(editing ? editing.text : loadDraft(conversationId));
    if (editing) input.current?.focus();
  }, [editingId]);
  useEffect(() => {
    if (replyTo) input.current?.focus();
  }, [replyTo]);

  const stopTyping = () => {
    if (typedAt.current === 0) return;
    typedAt.current = 0;
    realtime().sendTyping(conversationId, false);
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: only on leaving the conversation.
  useEffect(() => stopTyping, []);

  const change = (value: string) => {
    setText(value);
    if (editing) return;
    saveDraft(conversationId, value);
    if (!value.trim()) stopTyping();
    else if (Date.now() - typedAt.current > TYPING_EVERY_MS) {
      typedAt.current = Date.now();
      realtime().sendTyping(conversationId, true);
    }
  };

  // Photos and videos through the camera or the library, and the editor, as everywhere (useAddMedia).
  const room = Math.max(0, maxAttachments - files.length);
  const mediaRules = { kinds: ["image", "video"] as const, max: room };
  const adder = useAddMedia({
    rules: mediaRules,
    onAdd: (added) => setFiles((held) => [...held, ...added.map(fileOf)].slice(0, maxAttachments)),
  });
  const limits = useLimitsText(mediaRules);

  // Anything else through the system's chooser. A photo never goes out as a file (a file keeps
  // its bytes, the place it was taken included): one the server can read goes as a picture, and
  // one it cannot (HEIC) is sent from the library, which hands it over as JPEG.
  const addFile = async () => {
    const picked = await pickFile().catch((error: unknown) => {
      toast.error(errorMessage(error));
      return null;
    });
    if (!picked) return;
    const type = picked.contentType ?? "";
    if (needsConversion(type)) {
      toast.error(tm("chat.photoFromLibrary"));
      return;
    }
    setFiles((held) =>
      held.length >= maxAttachments
        ? held
        : [
            ...held,
            {
              kind: classifyAttachment(type),
              uri: picked.uri,
              name: picked.name,
              type,
              size: picked.size,
            },
          ],
    );
  };

  const trimmed = text.trim();
  const canSend = editing ? trimmed.length > 0 : trimmed.length > 0 || files.length > 0;
  const submit = () => {
    if (!canSend) return;
    if (editing) {
      editMessage(queryClient, editing, trimmed).catch((error) =>
        toast.error(errorMessage(error, { namespace: "chat" })),
      );
    } else {
      send(queryClient, conversationId, {
        text: trimmed,
        files,
        replyTo: replyTo ?? undefined,
      });
      typedAt.current = 0;
      saveDraft(conversationId, "");
    }
    setText("");
    setFiles([]);
    onDone();
  };

  // ── Mentions ──
  const mention = group ? mentionAt(text, Math.min(caret, text.length)) : null;
  const members = useMembers(conversationId, mention !== null);
  const asked = mention?.query.toLowerCase() ?? "";
  const choices: MentionChoice[] = mention
    ? [
        ...("all".startsWith(asked) ? [{ key: "all", handle: "all" }] : []),
        ...(members.data?.pages ?? [])
          .flatMap((page) => page.members)
          .flatMap((member) =>
            member.user && member.user.id !== myId && !member.user.deleted ? [member.user] : [],
          )
          .filter(
            (user) =>
              user.handle.toLowerCase().startsWith(asked) ||
              nameOf({ user }).toLowerCase().includes(asked),
          )
          .map((user) => ({ key: user.id, handle: user.handle, user })),
      ].slice(0, MENTION_CHOICES)
    : [];
  const pickMention = (choice: MentionChoice) => {
    if (!mention) return;
    const inserted = `@${choice.handle} `;
    const next = text.slice(0, mention.start) + inserted + text.slice(caret);
    if (next.length > maxTextLength) return;
    const position = mention.start + inserted.length;
    caretAfterInsert.current = position;
    setCaret(position);
    change(next);
  };

  // A stamp goes out on its own, as the answer to the message being replied to.
  const sendStamp = (stamp: common.StampRef) => {
    send(queryClient, conversationId, { text: "", stamp, replyTo: replyTo ?? undefined });
    onDone();
  };

  // An emoji goes in where the caret is (a custom one as its `:name:`, between spaces), while the message has room for it.
  const insertEmoji = (code: string) => {
    const at = Math.min(caret, text.length);
    const before = text.slice(0, at);
    const spaced = code.startsWith(":")
      ? `${before && !/\s$/.test(before) ? " " : ""}${code} `
      : code;
    const next = before + spaced + text.slice(at);
    if (next.length > maxTextLength) return;
    caretAfterInsert.current = at + spaced.length;
    setCaret(at + spaced.length);
    change(next);
  };

  const banner = editing
    ? { title: t("composer.editing"), body: editing.text }
    : replyTo
      ? {
          title: t("composer.replyingTo", { name: nameOf({ user: replyTo.sender }) }),
          body: replyText(
            create(chat.ReplyReferenceSchema, {
              messageId: replyTo.id,
              seq: replyTo.seq,
              sender: replyTo.sender,
              kind: replyTo.kind,
              text: replyTo.text,
            }),
            myId,
          ),
        }
      : null;

  return (
    <View className="gap-2 border-t border-line bg-surface px-3 pt-2 pb-2">
      {group && <BotMentionHint text={text} />}
      {choices.length > 0 && (
        <View
          testID="mention-list"
          accessibilityLabel={t("composer.mentions")}
          className="rounded-2xl border-2 border-line bg-surface p-1.5"
        >
          {choices.map((choice) => (
            <Pressable
              key={choice.key}
              testID={`mention-${choice.handle}`}
              accessibilityRole="button"
              accessibilityLabel={`${choice.user ? nameOf({ user: choice.user }) : t("composer.everyone")} @${choice.handle}`}
              onPress={() => pickMention(choice)}
              className="flex-row items-center gap-2.5 rounded-xl px-2.5 py-1.5 active:bg-surface-2"
            >
              {choice.user ? (
                <UserFace user={choice.user} size="sm" />
              ) : (
                <View className="size-8 items-center justify-center rounded-[10px] bg-sun">
                  <Text className="text-sm font-black text-[#17122b]">@</Text>
                </View>
              )}
              <View className="min-w-0 flex-1">
                {choice.user ? (
                  <UserName user={choice.user} size="sm" link={false} />
                ) : (
                  <Text numberOfLines={1} className="text-sm font-black text-ink">
                    {t("composer.everyone")}
                  </Text>
                )}
                <Text numberOfLines={1} className="text-xs text-ink-soft">
                  @{choice.handle}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
      {banner && (
        <View className="flex-row items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2">
          <View className="min-w-0 flex-1">
            <Text className="text-xs font-black text-brand">{banner.title}</Text>
            <Text numberOfLines={1} className="text-sm text-ink-soft">
              {banner.body}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("actions.cancel")}
            onPress={() => {
              if (editing) setText("");
              onDone();
            }}
          >
            <X size={18} color={colors["ink-soft"]} />
          </Pressable>
        </View>
      )}
      {files.length > 0 && (
        <View testID="composer-files" className="flex-row flex-wrap gap-2">
          {files.map((file, index) => (
            <View key={file.uri}>
              {file.kind === "image" ? (
                <Image source={file.uri} style={{ width: 64, height: 64, borderRadius: 12 }} />
              ) : file.kind === "video" ? (
                <View
                  testID="composer-video"
                  className="size-16 items-center justify-center gap-0.5 rounded-xl bg-ink"
                >
                  <Clapperboard size={22} color={colors.surface} />
                  {file.durationSeconds ? (
                    <Text className="text-[11px] font-bold text-surface">
                      {playTime(file.durationSeconds)}
                    </Text>
                  ) : null}
                </View>
              ) : (
                <View
                  testID="composer-file"
                  className="h-16 max-w-48 flex-row items-center gap-2 rounded-xl bg-surface-2 px-3"
                >
                  <FileText size={20} color={colors["ink-soft"]} />
                  <Text numberOfLines={2} className="shrink text-xs font-bold text-ink">
                    {file.name}
                  </Text>
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("composer.removeFile", { name: file.name })}
                onPress={() => setFiles((held) => held.filter((_, at) => at !== index))}
                className="absolute -top-1.5 -right-1.5 rounded-full bg-ink p-1"
              >
                <X size={12} color={colors.surface} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      <View className="flex-row items-end gap-2">
        {!editing && !textOnly && (
          <Pressable
            testID="composer-photo"
            accessibilityRole="button"
            accessibilityLabel={t("composer.photo")}
            onPress={() => setPicking(true)}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface-2"
          >
            <ImagePlus size={22} color={colors.ink} />
          </Pressable>
        )}
        {!editing && (
          <Pressable
            testID="composer-stamp"
            accessibilityRole="button"
            accessibilityLabel={tm("stamps.pick")}
            onPress={() => setStamps(true)}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface-2"
          >
            <Sticker size={22} color={colors.ink} />
          </Pressable>
        )}
        <TextInput
          ref={input}
          testID="composer-input"
          accessibilityLabel={editing ? t("composer.editPlaceholder") : t("composer.placeholder")}
          placeholder={editing ? t("composer.editPlaceholder") : t("composer.placeholder")}
          placeholderTextColor={colors["ink-faint"]}
          value={text}
          onChangeText={change}
          onSelectionChange={(event) => setCaret(event.nativeEvent.selection.end)}
          onBlur={stopTyping}
          multiline
          maxLength={maxTextLength}
          className="max-h-32 min-h-11 flex-1 rounded-3xl bg-surface-2 px-4 py-2.5 text-base text-ink"
        />
        <Pressable
          testID="composer-emoji"
          accessibilityRole="button"
          accessibilityLabel={tm("emoji.pick")}
          onPress={() => setEmoji(true)}
          className="h-11 w-9 items-center justify-center"
        >
          <Smile size={22} color={colors["ink-soft"]} />
        </Pressable>
        <Pressable
          testID="composer-send"
          accessibilityRole="button"
          accessibilityLabel={editing ? t("composer.save") : t("composer.send")}
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          onPress={submit}
          className={`h-11 w-11 items-center justify-center rounded-full ${canSend ? "bg-brand" : "bg-surface-3"}`}
        >
          <SendHorizontal size={20} color={canSend ? colors["on-brand"] : colors["ink-faint"]} />
        </Pressable>
      </View>
      <EmojiPicker visible={emoji} onPick={insertEmoji} onClose={() => setEmoji(false)} />
      <StampPicker visible={stamps} onPick={sendStamp} onClose={() => setStamps(false)} />
      <ActionSheet
        visible={picking}
        onClose={() => setPicking(false)}
        description={limits}
        actions={[
          {
            key: "camera",
            label: tmedia("add.take"),
            disabled: room <= 0,
            onPress: adder.openCamera,
          },
          {
            key: "library",
            label: tmedia("add.library"),
            disabled: room <= 0,
            onPress: adder.openLibrary,
          },
          {
            key: "file",
            label: t("composer.file"),
            disabled: room <= 0,
            onPress: () => void addFile(),
          },
          { key: "place", label: t("composer.place"), onPress: () => setPlace(true) },
          { key: "miniApp", label: t("composer.miniApp"), onPress: () => setMiniApps(true) },
          ...(onRequestPov
            ? [{ key: "pov", label: t("composer.pov"), onPress: onRequestPov }]
            : []),
        ]}
      />
      {adder.node}
      {place && (
        <Suspense fallback={null}>
          <PlaceShare
            visible
            onClose={() => setPlace(false)}
            onShare={(location) => {
              // A place goes out on its own, as a stamp does.
              send(queryClient, conversationId, {
                text: "",
                location,
                replyTo: replyTo ?? undefined,
              });
              onDone();
            }}
          />
        </Suspense>
      )}
      <MiniAppPicker
        visible={miniApps}
        onClose={() => setMiniApps(false)}
        onPick={(miniApp) => {
          setMiniApps(false);
          send(queryClient, conversationId, {
            text: miniAppMessage(miniApp.appId, WEB_URL),
            replyTo: replyTo ?? undefined,
          });
          onDone();
        }}
      />
    </View>
  );
}
