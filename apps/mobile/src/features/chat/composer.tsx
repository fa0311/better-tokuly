import { useQueryClient } from "@tanstack/react-query";
import { chat, type common, toMillis } from "@tokuly/api";
import {
  classifyAttachment,
  draftsOf,
  isSlowed,
  mayPostAsGroup,
  mentionAt,
  mentionNameOf,
  needsConversion,
  nextPostAt,
  playTime,
  type Shown,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { byteSize } from "@tokuly/core/format/bytes";
import { miniAppMessage } from "@tokuly/core/miniapps";
import { CHAT_POLL } from "@tokuly/core/polls";
import { Image } from "expo-image";
import {
  Aperture,
  BarChart3,
  Camera,
  FileText,
  ImagePlus,
  Images,
  LayoutGrid,
  MapPin,
  SendHorizontal,
  Smile,
  Sparkles,
  Sticker,
  X,
} from "lucide-react-native";
import { type ComponentRef, Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { UserFace, UserName, useHandleOf, useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { useAddMedia, useLimitsText } from "#/features/media/add-media";
import { pickFile } from "#/features/media/files";
import type { LocalMedia } from "#/features/media/posts";
import { VideoStill } from "#/features/media/video-still";
import { MiniAppPicker } from "#/features/miniapps/store-picker";
import { PollSheet } from "#/features/polls";
import { useHanded } from "#/features/share/shared";
import { StampPicker } from "#/features/stamps/picker";
import { useNowUntil } from "#/lib/clock";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import { explain, say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { sizeOf } from "#/platform/transfer";
import { PostAsChoice, SlowModeLine, SlowModeWait } from "./anonymous-posting";
import { useAssistant } from "./assist";
import { BotMentionHint } from "./bot";
import { editMessage, useCapabilities, useFeature, useWho } from "./data";
import { loadDraft, saveDraft, secretDraft, useDrafts } from "./drafts";
import { useMembers } from "./members";
import { useNamedLink } from "./named-link";
import { type OutgoingFile, send, useOutgoing } from "./outbox";
import { PlaceShare } from "./place-card";
import { contentText } from "./text";
import { OnceChoice } from "./view-once";
import { useVoiceRecorder } from "./voice-recorder";

/** A typing indicator is repeated this often while typing goes on (others drop it after 6 s). */
const TYPING_EVERY_MS = 3_000;

/** The characters left show once a message gets this close to the limit. */
const COUNT_LEFT_FROM = 200;

/** As many members as the web's list offers at once. */
const MENTION_CHOICES = 6;

interface MentionChoice {
  key: string;
  handle: string;
  user?: Shown;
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
 * camera (through `useAddMedia`), a file from the system's chooser, a voice message, a place, a
 * stamp, a mini app from the store (its card), asking for a POV, the AI assistant (`./assist`), a reply to a message, or editing one of the viewer's own messages.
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
  requestLeft,
  group,
  secret,
  among,
  onRequestPov,
  mayShowOnce,
  adds,
}: {
  conversationId: string;
  myId: string;
  replyTo: chat.Message | null;
  editing: chat.Message | null;
  /** Clears the reply or the edit. */
  onDone(): void;
  /** The viewer's own message request, not accepted yet: how many more texts or stamps may go; -1 otherwise. */
  requestLeft: number;
  /** A secret talk: it carries text and stamps only, nothing goes to the AI, and its draft stays in memory. */
  secret: boolean;
  /** Opens "ask for a POV" (a friend in a direct conversation, or everyone in a group). */
  onRequestPov?(): void;
  /** Whether these files can go out to be opened once. */
  mayShowOnce?(files: OutgoingFile[]): boolean;
  /** What 「＋」 offers beside what can be sent (`useChatAdds`). */
  adds: SheetAction[];
  /** A group: an `@` lists its members, and a mention of Tokuly Bot it will not answer gets a hint. */
  group: boolean;
  /**
   * An anonymous group, and who the viewer is there: an `@` takes its members' names, the AI gets
   * nothing they wrote, and it may make them wait between messages or be posted as.
   */
  among?: { conversation: chat.Conversation; me: Shown };
}) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { t: tmedia } = useTranslation("media");
  const { colors } = useTheme();
  const icon = (Icon: typeof Camera) => <Icon size={20} color={colors.ink} />;
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const { maxTextLength, maxSecretFileBytes } = capabilities;
  const maxAttachments = secret ? capabilities.maxSecretFiles : capabilities.maxAttachments;
  const { has: assists, reading: readingAssists } = useFeature("assistEnabled");
  const assistNotYet = assists === "unknown" ? t("toast.featureUnknown") : undefined;
  const anonymous = among !== undefined;
  const requesting = requestLeft >= 0;
  const textOnly = requesting || (secret && maxSecretFileBytes === 0);
  // A request takes no files, but a poll is words alone.
  const hasAdds = !textOnly || (requesting && !secret);
  const draftKey = secret ? secretDraft(conversationId) : conversationId;
  const [text, setText] = useState(() => loadDraft(draftKey));
  const [files, setFiles] = useState<OutgoingFile[]>([]);
  const [onceChosen, setOnceChosen] = useState(false);
  const [place, setPlace] = useState(false);
  const [picking, setPicking] = useState(false);
  const [stamps, setStamps] = useState(false);
  const [polling, setPolling] = useState(false);
  const [miniApps, setMiniApps] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const [saving, setSaving] = useState(false);
  // A manager of an anonymous group speaks as themselves there, or as the group.
  const [chosenAsGroup, setChosenAsGroup] = useState<boolean>();
  const mayAsGroup = among !== undefined && mayPostAsGroup(among.conversation);
  const asGroup = mayAsGroup && (chosenAsGroup ?? among.conversation.onlyManagersPost);
  const [caret, setCaret] = useState(text.length);
  /** Where the caret belongs once an inserted mention or emoji is in the field. */
  const caretAfterInsert = useRef<number | null>(null);
  const typedAt = useRef(0);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // When the text with the insertion is in the field.
  useEffect(() => {
    const position = caretAfterInsert.current;
    if (position === null) return;
    caretAfterInsert.current = null;
    input.current?.setSelection?.(position, position);
  }, [text]);

  // What the device kept arrives a moment after a cold start: a field still empty takes its draft.
  const draftsReady = useDrafts((state) => state.ready);
  // Once, when the kept drafts are in.
  useEffect(() => {
    if (draftsReady && !editing) setText((current) => current || loadDraft(draftKey));
  }, [draftsReady]);

  // What the share chooser handed to this conversation: the text and the files are here to be
  // looked at and sent, as if they had been written and picked.
  // Once, when the conversation opens.
  useEffect(() => {
    const handed = useHanded.getState().take(`chat:${conversationId}`);
    if (!handed) return;
    const handedText = handed.text;
    if (handedText) setText((current) => (current ? `${current}\n${handedText}` : handedText));
    if (!textOnly && handed.files.length > 0) {
      if (handed.files.length > maxAttachments)
        say(CHAT_ANSWERS, "composer.tooManyFiles", { count: maxAttachments });
      const shared = handed.files.map((file) => ({
        kind: file.kind,
        uri: file.uri,
        name: file.name,
        type: file.contentType,
        size: file.size,
      }));
      setFiles(fitting(shared).slice(0, maxAttachments));
    }
  }, [conversationId]);

  // Editing takes over the field; the draft comes back afterwards.
  const editingId = editing?.id;
  const wasEditing = useRef(editingId);
  // Only switching into or out of editing resets the field.
  useEffect(() => {
    if (wasEditing.current === editingId) return;
    wasEditing.current = editingId;
    setText(editing ? editing.text : loadDraft(draftKey));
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
  // Only on leaving the conversation.
  useEffect(() => stopTyping, []);

  const change = (value: string) => {
    setText(value);
    if (editing) return;
    saveDraft(draftKey, value);
    // Who posts as the group is not seen typing either.
    if (asGroup) return;
    if (!value.trim()) stopTyping();
    else if (Date.now() - typedAt.current > TYPING_EVERY_MS) {
      typedAt.current = Date.now();
      realtime().sendTyping(conversationId, true);
    }
  };

  const assistant = useAssistant({
    conversationId,
    suggests: !anonymous,
    field: editing?.id ?? "draft",
    text,
    onText: (next) => {
      caretAfterInsert.current = next.length;
      setCaret(next.length);
      change(next);
    },
  });
  const assist = !secret &&
    assists && {
      ...assistant.action,
      ...(assistNotYet && {
        refused: assistNotYet,
        disabled: false,
        onPress: () => explain(assistNotYet),
      }),
    };

  // Photos and videos through the camera or the library, and the editor, as everywhere (useAddMedia).
  const room = Math.max(0, maxAttachments - files.length);
  const mediaRules = { kinds: ["image", "video"] as const, max: room };
  // In a secret talk a file goes up as it is, so one that is too large is told of before it is sent.
  const fitting = (added: OutgoingFile[]) => {
    if (!secret) return added;
    const fit = added.filter((file) => (file.size ?? sizeOf(file.uri)) <= maxSecretFileBytes);
    if (fit.length < added.length)
      say(CHAT_ANSWERS, "secret.fileTooLarge", {
        size: byteSize(maxSecretFileBytes, i18n.language),
      });
    return fit;
  };
  const adder = useAddMedia({
    rules: mediaRules,
    onAdd: (added) => {
      const fit = fitting(added.map(fileOf));
      setFiles((held) => [...held, ...fit].slice(0, maxAttachments));
    },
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
      say(CHAT_ANSWERS, "mobile:chat.photoFromLibrary");
      return;
    }
    const fit = fitting([
      {
        kind: classifyAttachment(type),
        uri: picked.uri,
        name: picked.name,
        type,
        size: picked.size,
      },
    ]);
    setFiles((held) => [...held, ...fit].slice(0, maxAttachments));
  };

  const trimmed = text.trim();
  const tooLong = text.length > maxTextLength;
  // A caption may be edited away; any other message needs something in it.
  const hasContent = editing
    ? trimmed.length > 0 || editing.kind === chat.MessageKind.MEDIA
    : trimmed.length > 0 || files.length > 0;
  // Under slow mode what is written waits here, not on its way: until the last message is there,
  // and then until the server takes the next one. Editing is not held up.
  const slowed = among !== undefined && isSlowed(among.conversation);
  const nextAt = among?.conversation.viewer?.nextPostAt;
  const now = useNowUntil(slowed && nextAt ? toMillis(nextAt) : undefined);
  const waitUntil = among && nextPostAt(among.conversation, now);
  const underWay = useOutgoing(conversationId).some((item) => item.status === "sending");
  const mustWait = slowed && (underWay || waitUntil !== undefined);
  const canSend = hasContent && !tooLong && !saving && (editing !== null || !mustWait);
  const mayOnce = !editing && Boolean(mayShowOnce?.(files));
  const once = mayOnce && onceChosen;
  const submit = async () => {
    if (!canSend) return;
    assistant.sent();
    if (editing) {
      // What was written stays in the field until the server has it.
      if (trimmed !== editing.text.trim()) {
        setSaving(true);
        try {
          await editMessage(queryClient, editing, trimmed);
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "chat" }));
          return;
        } finally {
          setSaving(false);
        }
      }
      onDone();
      return;
    }
    draftsOf(trimmed, files, once).forEach((draft, index) => {
      // The first is the answer to what is replied to.
      send(queryClient, conversationId, {
        ...draft,
        asGroup,
        replyTo: index === 0 ? (replyTo ?? undefined) : undefined,
      });
    });
    setOnceChosen(false);
    typedAt.current = 0;
    saveDraft(draftKey, "");
    setText("");
    setFiles([]);
    onDone();
  };

  // ── Mentions ──
  const mention = group ? mentionAt(text, Math.min(caret, text.length), anonymous) : null;
  const who = useWho(conversationId);
  // Unread is quiet: a name can be typed without the list that offers it.
  const members = useMembers(conversationId, mention !== null);
  const asked = mention?.query.toLowerCase() ?? "";
  const choices: MentionChoice[] = mention
    ? [
        ...("all".startsWith(asked) ? [{ key: "all", handle: "all" }] : []),
        ...(members.data?.pages ?? [])
          .flatMap((page) => page.members)
          .flatMap((member) => {
            const user = who(member.user);
            return user && user.id !== myId && !user.deleted ? [user] : [];
          })
          .filter(
            (user) =>
              mentionNameOf(user).toLowerCase().startsWith(asked) ||
              nameOf({ user }).toLowerCase().includes(asked),
          )
          .map((user) => ({ key: user.id, handle: mentionNameOf(user), user })),
      ].slice(0, MENTION_CHOICES)
    : [];
  const pickMention = (choice: MentionChoice) => {
    if (!mention) return;
    const inserted = `@${choice.handle} `;
    const next = text.slice(0, mention.start) + inserted + text.slice(caret);
    const position = mention.start + inserted.length;
    caretAfterInsert.current = position;
    setCaret(position);
    change(next);
  };

  // A stamp goes out on its own, as the answer to the message being replied to.
  const sendStamp = (stamp: common.StampRef) => {
    send(queryClient, conversationId, { text: "", stamp, asGroup, replyTo: replyTo ?? undefined });
    onDone();
  };

  // An emoji goes in where the caret is (a custom one as its `:name:`, between spaces).
  const insertEmoji = (code: string) => {
    const at = Math.min(caret, text.length);
    const before = text.slice(0, at);
    const spaced = code.startsWith(":")
      ? `${before && !/\s$/.test(before) ? " " : ""}${code} `
      : code;
    const next = before + spaced + text.slice(at);
    caretAfterInsert.current = at + spaced.length;
    setCaret(at + spaced.length);
    change(next);
  };

  // A voice message goes out on its own, as a stamp does.
  const voice = useVoiceRecorder((file) => {
    send(queryClient, conversationId, {
      text: "",
      files: [file],
      asGroup,
      replyTo: replyTo ?? undefined,
    });
    onDone();
  });

  const aboutLink = useNamedLink(secret ? undefined : (editing ?? replyTo)?.text);
  const banner = editing
    ? { title: t("composer.editing"), body: contentText(editing, { myId, who }, aboutLink) }
    : replyTo
      ? {
          title: t("composer.replyingTo", { name: nameOf({ user: who(replyTo.sender) }) }),
          body: contentText(replyTo, { myId, who }, aboutLink),
        }
      : null;

  if (requestLeft === 0)
    return (
      <Text
        testID="request-waiting"
        className="border-t border-line bg-surface px-4 py-4 text-center text-sm font-bold text-ink-soft"
      >
        {t("composer.requestWaiting")}
      </Text>
    );

  return (
    <View className="gap-2 border-t border-line bg-surface px-3 pt-2 pb-2">
      {group && !anonymous && <BotMentionHint text={text} />}
      {assistant.ideas}
      <EmojiSuggestBar
        text={text}
        caret={Math.min(caret, text.length)}
        onComplete={(next) => {
          caretAfterInsert.current = next.caret;
          setCaret(next.caret);
          change(next.text);
        }}
      />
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
              accessibilityLabel={`${choice.user ? nameOf({ user: choice.user }) : t("composer.everyone")} ${choice.user ? handleOf({ user: choice.user }) : `@${choice.handle}`}`}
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
                  {choice.user ? handleOf({ user: choice.user }) : `@${choice.handle}`}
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
                <View testID="composer-video" className="size-16 overflow-hidden rounded-xl">
                  <VideoStill uri={file.uri} />
                  {file.durationSeconds ? (
                    <Text className="absolute right-1 bottom-1 rounded bg-black/60 px-1 text-[10px] font-bold text-white">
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
                  <View className="min-w-0 shrink">
                    <Text numberOfLines={1} className="text-xs font-bold text-ink">
                      {file.name}
                    </Text>
                    {file.size ? (
                      <Text className="text-[11px] text-ink-soft">
                        {byteSize(file.size, i18n.language)}
                      </Text>
                    ) : null}
                  </View>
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
      {mayOnce && <OnceChoice once={once} onChange={setOnceChosen} />}
      {requestLeft > 0 && (
        <Text testID="request-left" className="px-1 text-xs font-bold text-ink-soft">
          {t("composer.requestLeft", { count: requestLeft })}
        </Text>
      )}
      {text.length > maxTextLength - COUNT_LEFT_FROM && (
        <Text
          testID="composer-left"
          className={`self-end text-[11px] font-bold ${tooLong ? "text-danger" : "text-ink-soft"}`}
        >
          {maxTextLength - text.length}
        </Text>
      )}
      {!editing && among && mayAsGroup && (
        <PostAsChoice
          conversation={among.conversation}
          me={among.me}
          asGroup={asGroup}
          onChange={(next) => {
            setChosenAsGroup(next);
            if (next) stopTyping();
          }}
        />
      )}
      {!editing && slowed && <SlowModeLine conversation={among.conversation} />}
      <View className="flex-row items-end gap-2">
        {!editing && hasAdds && !voice.recording && (
          <Pressable
            testID="composer-photo"
            accessibilityRole="button"
            accessibilityLabel={t("composer.photo")}
            onPress={() => setPicking(true)}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface-2"
          >
            {assistant.busy ? (
              <ActivityIndicator color={colors.brand} />
            ) : (
              <ImagePlus size={22} color={colors.ink} />
            )}
          </Pressable>
        )}
        {/* The add sheet offers it; where there is none, it has a button of its own. */}
        {assist && (editing || !hasAdds) && !voice.recording && (
          <Pressable
            testID="composer-assist"
            accessibilityRole="button"
            accessibilityLabel={assist.label}
            accessibilityHint={assist.refused}
            accessibilityElementsHidden={readingAssists}
            importantForAccessibility={readingAssists ? "no-hide-descendants" : "auto"}
            accessibilityState={{ disabled: assist.disabled, busy: assistant.busy }}
            disabled={assist.disabled || readingAssists}
            onPress={assist.onPress}
            className={`h-11 w-11 items-center justify-center rounded-full bg-surface-2 ${readingAssists ? "opacity-0" : assist.refused ? "opacity-55" : ""}`}
          >
            {assistant.busy ? (
              <ActivityIndicator color={colors.brand} />
            ) : (
              <Sparkles size={22} color={colors.brand} />
            )}
          </Pressable>
        )}
        {!editing && !voice.recording && (
          <Pressable
            testID="composer-stamp"
            accessibilityRole="button"
            accessibilityLabel={tm("stamps.pick")}
            accessibilityState={{ disabled: mustWait }}
            disabled={mustWait}
            onPress={() => setStamps(true)}
            className={`h-11 w-11 items-center justify-center rounded-full bg-surface-2 ${mustWait ? "opacity-40" : ""}`}
          >
            <Sticker size={22} color={colors.ink} />
          </Pressable>
        )}
        {voice.recording ? (
          voice.bar
        ) : (
          <>
            <TextInput
              ref={input}
              testID="composer-input"
              accessibilityLabel={
                editing ? t("composer.editPlaceholder") : t("composer.placeholder")
              }
              placeholder={editing ? t("composer.editPlaceholder") : t("composer.placeholder")}
              placeholderTextColor={colors["ink-faint"]}
              value={text}
              onChangeText={change}
              onSelectionChange={(event) => setCaret(event.nativeEvent.selection.end)}
              onBlur={stopTyping}
              multiline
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
          </>
        )}
        {mustWait && !editing && !voice.recording ? (
          <SlowModeWait until={waitUntil} />
        ) : voice.recording || !(hasContent || editing || textOnly) ? (
          voice.button
        ) : (
          <Pressable
            testID="composer-send"
            accessibilityRole="button"
            accessibilityLabel={editing ? t("composer.save") : t("composer.send")}
            accessibilityState={{ disabled: !canSend, busy: saving }}
            disabled={!canSend}
            onPress={() => void submit()}
            className={`h-11 w-11 items-center justify-center rounded-full ${canSend ? "bg-brand" : "bg-surface-3"}`}
          >
            <SendHorizontal size={20} color={canSend ? colors["on-brand"] : colors["ink-faint"]} />
          </Pressable>
        )}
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
            icon: icon(Camera),
            disabled: requesting || room <= 0,
            onPress: adder.openCamera,
          },
          {
            key: "library",
            label: tmedia("add.library"),
            icon: icon(Images),
            disabled: requesting || room <= 0,
            onPress: adder.openLibrary,
          },
          {
            key: "file",
            label: t("composer.file"),
            icon: icon(FileText),
            disabled: requesting || room <= 0,
            onPress: () => void addFile(),
          },
          ...(secret
            ? []
            : [
                {
                  key: "place",
                  label: t("composer.place"),
                  icon: icon(MapPin),
                  disabled: requesting || mustWait,
                  onPress: () => setPlace(true),
                },
                {
                  key: "poll",
                  label: t("polls:title"),
                  icon: icon(BarChart3),
                  disabled: mustWait,
                  onPress: () => setPolling(true),
                },
                {
                  key: "miniApp",
                  label: t("composer.miniApp"),
                  icon: icon(LayoutGrid),
                  disabled: requesting || mustWait,
                  onPress: () => setMiniApps(true),
                },
              ]),
          ...(onRequestPov
            ? [
                {
                  key: "pov",
                  label: t("composer.pov"),
                  icon: icon(Aperture),
                  disabled: requesting,
                  onPress: onRequestPov,
                },
              ]
            : []),
          ...adds,
          ...(assist ? [assist] : []),
        ]}
      />
      {adder.node}
      {assistant.node}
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
                asGroup,
                replyTo: replyTo ?? undefined,
              });
              onDone();
            }}
          />
        </Suspense>
      )}
      {polling && (
        <PollSheet
          place={CHAT_POLL}
          title={t("poll.title")}
          submitLabel={t("composer.send")}
          namespace="chat"
          send={({ question, ...poll }) => {
            send(queryClient, conversationId, {
              text: question,
              poll,
              asGroup,
              replyTo: replyTo ?? undefined,
            });
            onDone();
          }}
          onClose={() => setPolling(false)}
        />
      )}
      <MiniAppPicker
        visible={miniApps}
        onClose={() => setMiniApps(false)}
        onPick={(miniApp) => {
          setMiniApps(false);
          send(queryClient, conversationId, {
            text: miniAppMessage(miniApp.appId, WEB_URL),
            asGroup,
            replyTo: replyTo ?? undefined,
          });
          onDone();
        }}
      />
    </View>
  );
}
