import { useQueryClient } from "@tanstack/react-query";
import { chat, type common, toMillis } from "@tokuly/api";
import {
  classifyAttachment,
  draftsOf,
  groupAsSender,
  isSlowed,
  mayPostAsGroup,
  mentionNameOf,
  needsConversion,
  nextPostAt,
  playTime,
  type Shown,
  TypingSignal,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { draftKey } from "@tokuly/core/drafts";
import { byteSize } from "@tokuly/core/format/bytes";
import { miniAppMessage, type OfferedCommand, typedCommand } from "@tokuly/core/miniapps";
import { CHAT_POLL } from "@tokuly/core/polls";
import { Image } from "expo-image";
import {
  Aperture,
  BarChart3,
  Camera,
  FileText,
  Images,
  LayoutGrid,
  MapPin,
  X,
} from "lucide-react-native";
import { type ReactNode, Suspense, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { discardsUnsent } from "#/components/confirm";
import { useHandleOf, useNameOf } from "#/components/identity";
import {
  type ComposerAdd,
  MessageComposer,
  SpeakerChoice,
  type Suggestion,
  useComposerField,
} from "#/components/message";
import { toast } from "#/components/toast";
import { useAddMedia, useLimitsText } from "#/features/media/add-media";
import { pickFile } from "#/features/media/files";
import type { LocalMedia } from "#/features/media/posts";
import { VideoStill } from "#/features/media/video-still";
import { commandSuggestions, openCommand, useCommands } from "#/features/miniapps/commands";
import { MiniAppPicker } from "#/features/miniapps/store-picker";
import { PollSheet } from "#/features/polls";
import { useHanded } from "#/features/share/shared";
import { useNowUntil } from "#/lib/clock";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import { explain, say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { sizeOf } from "#/platform/transfer";
import { SlowModeLine, SlowModeWait } from "./anonymous-posting";
import { useAssistant } from "./assist";
import { BotMentionHint } from "./bot";
import { editMessage, useCapabilities, useFeature, useWho } from "./data";
import { useMembers } from "./members";
import { useNamedLink } from "./named-link";
import { type OutgoingFile, send, useOutgoing } from "./outbox";
import { PlaceShare } from "./place-card";
import { contentText } from "./text";
import { OnceChoice } from "./view-once";
import { useVoiceRecorder } from "./voice-recorder";

/** As many members as the web's list offers at once. */
const MENTION_CHOICES = 6;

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
 * In a group, an `@` being typed lists the members (and everyone) to pick from, and a `/` at the start the commands of the viewer's mini apps: one opens its
 * mini app and posts nothing. What is typed
 * and not sent is the conversation's draft (`draftKey.talk`): it is back when the conversation opens
 * again and after an edit. Others see "typing" while it goes on.
 */
export function Composer({
  conversationId,
  myId,
  replyTo,
  editing,
  onCancel,
  onSent,
  requestLeft,
  waits,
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
  /** Nothing is answered or edited any more. */
  onCancel(): void;
  /** Something was sent: the screen brings it into view. */
  onSent(): void;
  /** The viewer's own message request, not accepted yet: how many more texts or stamps may go; -1 otherwise. */
  requestLeft: number;
  /** What is said of that request, with what is done with it. */
  waits?: ReactNode;
  /** A secret talk: it carries text and stamps only, nothing goes to the AI, and its draft stays in memory. */
  secret: boolean;
  /** Opens "ask for a POV" (a friend in a direct conversation, or everyone in a group). */
  onRequestPov?(): void;
  /** Whether these files can go out to be opened once. */
  mayShowOnce?(files: OutgoingFile[]): boolean;
  /** What 「＋」 offers beside what can be sent (`useChatAdds`). */
  adds: ComposerAdd[];
  /**
   * A group: an `@` lists its members, and a mention of Tokuly Bot it will not answer gets a hint
   * (not in an anonymous one: Tokuly Bot is in none).
   */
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
  const { t: tmedia } = useTranslation("media");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const { maxTextLength, maxSecretFileBytes } = capabilities;
  const maxAttachments = secret ? capabilities.maxSecretFiles : capabilities.maxAttachments;
  const { has: assists, reading: readingAssists } = useFeature("assistEnabled");
  const assistNotYet = assists === "unknown" ? t("toast.featureUnknown") : undefined;
  const anonymous = among !== undefined;
  const takesMiniApps = requestLeft < 0 && !secret;
  const textOnly = requestLeft >= 0 || (secret && maxSecretFileBytes === 0);
  const [files, setFiles] = useState<OutgoingFile[]>([]);
  const [onceChosen, setOnceChosen] = useState(false);
  const [place, setPlace] = useState(false);
  const [polling, setPolling] = useState(false);
  const [miniApps, setMiniApps] = useState(false);
  const [saving, setSaving] = useState(false);
  /** Whether it is a command is being read: it is not sent yet. */
  const [reading, setReading] = useState(false);
  // A manager of an anonymous group speaks as themselves there, or as the group.
  const [chosenAsGroup, setChosenAsGroup] = useState<boolean>();
  const mayAsGroup = among !== undefined && mayPostAsGroup(among.conversation);
  const asGroup = mayAsGroup && (chosenAsGroup ?? among.conversation.onlyManagersPost);
  const [signal] = useState(
    () => new TypingSignal((typing) => realtime().sendTyping(conversationId, typing)),
  );
  /** What the message that is edited says since its change was saved, where more was typed meanwhile. */
  const [changedTo, setChangedTo] = useState<{ message: chat.Message; text: string }>();
  const before = changedTo && changedTo.message === editing ? changedTo.text : editing?.text;
  const field = useComposerField({
    // Editing takes over the field with a draft of its own; the talk's comes back afterwards.
    draft: editing ? draftKey.message(editing, secret) : draftKey.talk(conversationId, secret),
    initial: before,
    completes: {
      mentions: group ? (anonymous ? "names" : "handles") : undefined,
      commands: takesMiniApps && !editing,
    },
    onChange: (value) => {
      if (editing) return;
      // Who posts as the group is not seen typing either.
      if (asGroup) return;
      signal.typed(value);
    },
  });
  const { text } = field;
  /** What was sent answered what was being answered; an edit goes on. */
  const sent = () => {
    if (replyTo) onCancel();
    onSent();
  };

  // What the share chooser handed to this conversation: the text and the files are here to be
  // looked at and sent, as if they had been written and picked.
  // Once, when the conversation opens.
  useEffect(() => {
    const handed = useHanded.getState().take(`chat:${conversationId}`);
    if (!handed) return;
    const handedText = handed.text;
    if (handedText) field.put(text ? `${text}\n${handedText}` : handedText);
    if (requestLeft >= 0 && handed.files.length > 0) say(CHAT_ANSWERS, "composer.requestTextOnly");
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

  // Only as another message is chosen.
  useEffect(() => {
    if (editing) field.focus();
  }, [editing?.id]);
  useEffect(() => {
    if (replyTo) field.focus();
  }, [replyTo]);

  // Only on leaving the conversation.
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      signal.stop();
    };
  }, [signal]);

  const assistant = useAssistant({
    conversationId,
    suggests: !anonymous,
    field: editing?.id ?? "draft",
    text,
    onText: (next) => field.replace({ text: next, caret: next.length }),
  });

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
  // `/name …` opens a mini app and posts nothing, so slow mode does not hold it up. With a file it is the file's words.
  const mayBeCommand =
    takesMiniApps && !editing && files.length === 0 && typedCommand(trimmed) !== undefined;
  const commands = useCommands(mayBeCommand);
  const command = mayBeCommand ? commands.known(trimmed) : undefined;
  const waiting = mustWait && !editing && !command;
  const canSend = hasContent && !tooLong && !saving && !reading && !waiting;
  const mayOnce = !editing && Boolean(mayShowOnce?.(files));
  const once = mayOnce && onceChosen;
  const edited = editing !== null && trimmed !== before?.trim();
  /** The message has its new words, or keeps its old ones: nothing is left of the change. */
  const endEdit = () => {
    field.put("");
    onCancel();
  };
  const giveUp = async () => {
    if (!edited || (await discardsUnsent())) endEdit();
  };
  const submit = async () => {
    if (!canSend) return;
    assistant.sent();
    if (editing) {
      // What was written stays in the field until the server has it.
      if (edited) {
        setSaving(true);
        try {
          await editMessage(queryClient, editing, trimmed);
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "chat" }));
          return;
        } finally {
          setSaving(false);
        }
        setChangedTo({ message: editing, text: trimmed });
        // What was typed meanwhile stays, for another change of it.
        if (!field.saved()) return;
      }
      endEdit();
      return;
    }
    if (mayBeCommand) {
      setReading(true);
      const offered = await commands.find(trimmed).finally(() => setReading(false));
      if (offered) return open(offered);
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
    signal.sent();
    field.sent();
    // One added while it was read whether this is a command did not go.
    setFiles((held) => held.filter((file) => !files.includes(file)));
    sent();
  };

  // ── Mentions ──
  const typing = field.typing?.kind === "mention" ? field.typing : null;
  const who = useWho(conversationId);
  // Unread is quiet: a name can be typed without the list that offers it.
  const members = useMembers(conversationId, typing !== null);
  const asked = typing?.query.toLowerCase() ?? "";
  const people: Suggestion[] = typing
    ? [
        ...("all".startsWith(asked)
          ? [{ key: "all", insert: "@all", label: t("composer.everyone"), detail: "@all" }]
          : []),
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
          .map((user) => ({
            key: user.id,
            insert: `@${mentionNameOf(user)}`,
            label: nameOf({ user }),
            detail: handleOf({ user }),
            user,
          })),
      ].slice(0, MENTION_CHOICES)
    : [];

  // ── Commands of mini apps ──
  const open = (offered: OfferedCommand) => {
    // Left meanwhile: nothing opens over where the person is now, and what was typed is the talk's draft.
    if (!here.current) return;
    signal.stop();
    field.sent();
    openCommand(offered, trimmed, { kind: "conversation", id: conversationId });
  };
  const suggestions = mayBeCommand
    ? [...people, ...commandSuggestions(field, commands.miniApps, open)]
    : people;

  // A stamp goes out on its own, as the answer to the message being replied to.
  const sendStamp = (stamp: common.StampRef) => {
    send(queryClient, conversationId, { text: "", stamp, asGroup, replyTo: replyTo ?? undefined });
    sent();
  };

  // A voice message goes out on its own, as a stamp does.
  const voice = useVoiceRecorder((file) => {
    send(queryClient, conversationId, {
      text: "",
      files: [file],
      asGroup,
      replyTo: replyTo ?? undefined,
    });
    sent();
  });

  const aboutLink = useNamedLink(secret ? undefined : (editing ?? replyTo)?.text);
  const answered = editing ?? replyTo;

  if (requestLeft === 0)
    return <View className="border-t border-line bg-surface px-3 py-2">{waits}</View>;

  // What the room takes: only words, stamps and polls while a message request waits, and in a secret
  // talk what can be encrypted here.
  const takes: ComposerAdd[] = [];
  if (!textOnly)
    takes.push(
      {
        key: "camera",
        label: tmedia("add.take"),
        icon: Camera,
        disabled: room <= 0,
        onPress: adder.openCamera,
      },
      {
        key: "library",
        label: tmedia("add.library"),
        icon: Images,
        disabled: room <= 0,
        onPress: adder.openLibrary,
      },
      {
        key: "file",
        label: t("composer.file"),
        icon: FileText,
        disabled: room <= 0,
        onPress: () => void addFile(),
      },
    );
  if (takesMiniApps)
    takes.push(
      {
        key: "place",
        label: t("composer.place"),
        icon: MapPin,
        disabled: mustWait,
        onPress: () => setPlace(true),
      },
      {
        key: "miniApp",
        label: t("composer.miniApp"),
        icon: LayoutGrid,
        disabled: mustWait,
        onPress: () => setMiniApps(true),
      },
    );
  if (!textOnly && onRequestPov)
    takes.push({ key: "pov", label: t("composer.pov"), icon: Aperture, onPress: onRequestPov });
  if (!secret)
    takes.push({
      key: "poll",
      label: t("polls:title"),
      icon: BarChart3,
      disabled: mustWait,
      onPress: () => setPolling(true),
    });
  takes.push(...adds);
  if (!secret && assists)
    takes.push({
      ...assistant.add,
      ...(readingAssists && { disabled: true }),
      ...(assistNotYet && {
        refused: assistNotYet,
        disabled: false,
        onPress: () => explain(assistNotYet),
      }),
    });

  return (
    <>
      <MessageComposer
        field={field}
        label={editing ? t("composer.editPlaceholder") : t("composer.placeholder")}
        sendLabel={editing ? t("composer.save") : t("composer.send")}
        max={maxTextLength}
        canSend={canSend}
        sending={saving || reading}
        onSend={() => void submit()}
        onBlur={() => signal.stop()}
        adds={takes}
        addsHint={textOnly ? undefined : limits}
        adding={assistant.busy}
        stamp={{ onPick: sendStamp, disabled: mustWait }}
        suggestions={suggestions}
        voice={textOnly ? undefined : voice}
        wait={waiting && !voice.recording ? <SlowModeWait until={waitUntil} /> : undefined}
        about={
          answered
            ? {
                kind: editing ? "edit" : "reply",
                title: editing
                  ? t("composer.editing")
                  : t("composer.replyingTo", { name: nameOf({ user: who(replyTo?.sender) }) }),
                body: contentText(answered, { myId, who }, aboutLink),
                onCancel: editing ? () => void giveUp() : onCancel,
              }
            : undefined
        }
        above={
          <>
            {group && !anonymous && <BotMentionHint text={text} />}
            {assistant.ideas}
            {waits}
            {!editing && among && mayAsGroup && (
              <SpeakerChoice
                title={t("anonymous.postAsChange")}
                value={asGroup ? "group" : ""}
                onChange={(id) => {
                  setChosenAsGroup(id === "group");
                  if (id === "group") signal.stop();
                }}
                speakers={[
                  { id: "", user: among.me },
                  { id: "group", user: groupAsSender(among.conversation) },
                ].map((speaker) => ({
                  ...speaker,
                  label: t("anonymous.postAs", { name: nameOf(speaker) }),
                }))}
              />
            )}
            {!editing && slowed && <SlowModeLine conversation={among.conversation} />}
          </>
        }
        attached={
          files.length > 0 && (
            <>
              <View testID="composer-files" className="flex-row flex-wrap gap-2">
                {files.map((file, index) => (
                  <View key={file.uri}>
                    {file.kind === "image" ? (
                      <Image
                        source={file.uri}
                        style={{ width: 64, height: 64, borderRadius: 12 }}
                      />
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
              {mayOnce && <OnceChoice once={once} onChange={setOnceChosen} />}
            </>
          )
        }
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
              sent();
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
            sent();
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
          sent();
        }}
      />
    </>
  );
}
