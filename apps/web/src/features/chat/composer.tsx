import { useQueryClient } from "@tanstack/react-query";
import { chat, media, toMillis } from "@tokuly/api";
import {
  draftsOf,
  groupAsSender,
  isAnonymous,
  isGroup,
  isSecret,
  isSlowed,
  mayPostAsGroup,
  mayShowOnce,
  mentionNameOf,
  nextPostAt,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { byteSize } from "@tokuly/core/format/bytes";
import { miniAppMessage } from "@tokuly/core/miniapps";
import { CHAT_POLL } from "@tokuly/core/polls";
import { BarChart3, Camera, FileText, ImagePlus, LayoutGrid, MapPin, Play } from "lucide-react";
import { type ClipboardEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import {
  Attached,
  type ComposerAdd,
  MessageComposer,
  SpeakerChoice,
  type Suggestion,
  useComposerField,
} from "#/components/message";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { MiniAppPicker } from "#/features/miniapps";
import { PollDialog } from "#/features/polls";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { takeShared } from "#/lib/shared-in";
import { useHoldPage } from "#/lib/use-hold-page";
import { useNowUntil } from "#/lib/use-now-until";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { SlowModeLine, SlowModeWait } from "./anonymous-posting";
import { useFeature } from "./api";
import { SuggestedReplies, useAssistant } from "./assist";
import { describeFile, type OutgoingFile, releaseFiles } from "./attachments";
import { BotMentionHint } from "./bot";
import { useChatAdds } from "./chat-adds";
import { useConversationContext } from "./conversation-context";
import { loadDraft, saveDraft } from "./drafts";
import { errorMessage } from "./errors";
import { LocationShareDialog } from "./location-dialog";
import { useMembers } from "./members";
import { useMessageActions } from "./messages";
import { useNamedLink } from "./named-link";
import { send, useOutgoing } from "./outbox";
import { closedText, contentText } from "./preview";
import { canRecord } from "./recorder";
import { playTime } from "./text";
import { OnceChoice } from "./view-once";
import { VoiceRecorderControl } from "./voice-recorder";

/** While typing, the "is typing" signal is repeated this often (indicators expire after 6 s). */
const TYPING_EVERY_MS = 3_000;

/**
 * Where messages are written: text with mentions, stamps, emoji, photos,
 * videos and files (picked, pasted or dropped), voice messages, a place, and
 * — when the server offers it — the AI assistant. Also where a message is
 * answered (`replyTo`) or edited (`editing`).
 */
export function Composer({
  replyTo,
  onCancelReply,
  editing,
  onCancelEdit,
  onSent,
  onRequestPov,
  dropped,
}: {
  replyTo?: chat.Message;
  onCancelReply(): void;
  editing?: chat.Message;
  onCancelEdit(): void;
  /** Called after something was sent, so the screen can scroll to it. */
  onSent(): void;
  /** Opens "ask for a POV" (a friend in a direct conversation, or everyone in a group). */
  onRequestPov?(): void;
  /** Files dropped onto the conversation, to be attached. */
  dropped: File[];
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, me, who, reader, capabilities, closed } = useConversationContext();
  const { has: assists } = useFeature("assistEnabled");
  // Drafts are the account's, whoever it is shown as here.
  const accountId = useMe()?.user?.id ?? "";
  const actions = useMessageActions();
  const adds = useChatAdds();
  const typedAt = useRef(0);
  const group = isGroup(conversation);
  const anonymous = isAnonymous(conversation);
  const field = useComposerField({
    initial: () => loadDraft(accountId, conversation.id),
    completes: group ? { mentions: anonymous ? "names" : "handles" } : {},
    onChange: (value) => {
      // Who posts as the group is not seen typing either.
      if (editing || asGroup) return;
      if (!value.trim()) stopTyping();
      else if (Date.now() - typedAt.current > TYPING_EVERY_MS) {
        typedAt.current = Date.now();
        realtime().sendTyping(conversation.id, true);
      }
    },
  });
  const { text } = field;
  const [files, setFiles] = useState<OutgoingFile[]>([]);
  useHoldPage(files.length > 0);
  const [onceChosen, setOnceChosen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [sharingPlace, setSharingPlace] = useState(false);
  const [polling, setPolling] = useState(false);
  const [pickingMiniApp, setPickingMiniApp] = useState(false);
  const [saving, setSaving] = useState(false);

  const viewer = conversation.viewer;
  // The viewer's own message request, not accepted yet: text and stamps only, and only a few.
  const requestLeft = viewer?.requestMessagesLeft ?? -1;
  const limited = requestLeft >= 0;
  // Nothing of a secret talk goes to the AI, and its files are encrypted here first.
  const secret = isSecret(conversation);
  const aboutLink = useNamedLink((editing ?? replyTo)?.text, conversation);
  const textOnly = limited || (secret && capabilities.maxSecretFileBytes === 0);
  const maxFiles = secret ? capabilities.maxSecretFiles : capabilities.maxAttachments;
  const mayOnce = !editing && mayShowOnce(conversation, me.id, files);
  const once = mayOnce && onceChosen;
  const trimmed = text.trim();
  const tooLong = text.length > capabilities.maxTextLength;
  // A caption may be edited away; any other message needs something in it.
  const hasContent = editing
    ? trimmed.length > 0 || editing.kind === chat.MessageKind.MEDIA
    : trimmed.length > 0 || files.length > 0;
  // Under slow mode what is written waits here, not on its way: until the last message is there,
  // and then until the server takes the next one. Editing is not held up.
  const slowed = isSlowed(conversation);
  const nextAt = viewer?.nextPostAt && toMillis(viewer.nextPostAt);
  const waitUntil = nextPostAt(conversation, useNowUntil(slowed ? nextAt : undefined));
  const underWay = useOutgoing(conversation.id).some((item) => item.status === "sending");
  const mustWait = slowed && (underWay || waitUntil !== undefined);
  const canSend = hasContent && !tooLong && !saving && (editing !== undefined || !mustWait);
  // A manager of an anonymous group speaks as themselves there, or as the group.
  const [chosenAsGroup, setChosenAsGroup] = useState<boolean>();
  const asGroup = mayPostAsGroup(conversation) && (chosenAsGroup ?? conversation.onlyManagersPost);

  // ── Drafts, typing signals ──
  useEffect(() => {
    if (editing) return;
    const timer = setTimeout(() => saveDraft(accountId, conversation.id, text), 400);
    return () => clearTimeout(timer);
  }, [text, editing, accountId, conversation.id]);

  // Editing takes over the field; the draft comes back afterwards.
  const editingId = editing?.id;
  useEffect(() => {
    field.put(editing ? editing.text : loadDraft(accountId, conversation.id));
    if (editingId) field.focus();
    // Only switching into or out of editing resets the field.
  }, [editingId]);

  useEffect(() => {
    if (replyTo) field.focus();
  }, [replyTo]);

  const stopTyping = () => {
    if (typedAt.current === 0) return;
    typedAt.current = 0;
    realtime().sendTyping(conversation.id, false);
  };
  useEffect(() => stopTyping, []);

  // ── Mentions ──
  const { typing } = field;
  // Unread is quiet: a name can be typed without the list that offers it.
  const members = useMembers(conversation.id, typing !== null);
  const asked = typing?.query.toLowerCase() ?? "";
  const suggestions: Suggestion[] = typing
    ? [
        ...("all".startsWith(asked)
          ? [{ key: "all", insert: "@all", label: t("composer.everyone"), detail: "@all" }]
          : []),
        ...(members.data?.pages ?? [])
          .flatMap((page) => page.members)
          .flatMap((member) => {
            const user = who(member.user);
            return user && user.id !== me.id && !user.deleted ? [user] : [];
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
            detail: `@${mentionNameOf(user)}`,
            user,
          })),
      ].slice(0, 6)
    : [];

  // ── Attachments ──
  const attach = async (picked: File[]) => {
    if (picked.length === 0) return;
    if (textOnly) {
      if (limited) say(CHAT_ANSWERS, "composer.requestTextOnly");
      return;
    }
    const fits = secret
      ? picked.filter((file) => file.size <= capabilities.maxSecretFileBytes)
      : picked;
    if (fits.length < picked.length)
      say(CHAT_ANSWERS, "secret.fileTooLarge", { size: byteSize(capabilities.maxSecretFileBytes) });
    const room = maxFiles - files.length;
    if (fits.length > room) say(CHAT_ANSWERS, "composer.tooManyFiles", { count: maxFiles });
    const settled = await Promise.allSettled(
      fits.slice(0, Math.max(0, room)).map((file) => describeFile(file)),
    );
    const described = settled.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : [],
    );
    if (described.length < settled.length) say(CHAT_ANSWERS, "composer.photoUnreadable");
    setFiles((current) => [...current, ...described]);
    field.focus();
  };
  const adding = useAddMedia({
    rules: {
      kinds: ["image", "video"],
      files: true,
      max: textOnly ? 0 : maxFiles - files.length,
      // A secret talk's video is bounded by its size alone: the server cannot see its length.
      maxVideoSeconds: secret ? undefined : videoLimitOf(media.AssetPurpose.CHAT_VIDEO),
    },
    onAdd: (picked) => void attach(picked),
    testId: "photo-input",
  });
  useEffect(() => {
    if (dropped.length > 0) adding.add(dropped);
    // A new drop is the only trigger.
  }, [dropped]);
  // What another app shared and the person sent on to this chat: its text in the field, its
  // files through the same rules as dropped ones. Nothing is sent until they send it.
  useEffect(() => {
    const shared = takeShared(`chat:${conversation.id}`);
    if (!shared) return;
    if (shared.text) field.put(text ? `${text}\n${shared.text}` : shared.text);
    adding.add(shared.files);
    // Once, when the composer opens.
  }, []);

  // Files that were never sent are released when the composer goes away.
  const held = useRef(files);
  useEffect(() => {
    held.current = files;
  }, [files]);
  useEffect(() => () => releaseFiles(held.current), []);

  const onPaste = (event: ClipboardEvent) => {
    const pasted = Array.from(event.clipboardData.files);
    if (pasted.length === 0) return;
    event.preventDefault();
    adding.add(pasted);
  };

  // ── Sending ──
  const deliver = (draft: Parameters<typeof send>[2]) => {
    deliverAll([draft]);
  };
  /** Messages that go out together; the first is the answer to what is replied to. */
  const deliverAll = (drafts: Parameters<typeof send>[2][]) => {
    drafts.forEach((draft, index) => {
      send(queryClient, conversation.id, {
        ...draft,
        asGroup,
        replyTo: index === 0 ? replyTo : undefined,
      });
    });
    if (replyTo) onCancelReply();
    onSent();
  };

  const submit = async () => {
    if (!canSend) return;
    if (editing) {
      if (trimmed === editing.text.trim()) {
        onCancelEdit();
        return;
      }
      setSaving(true);
      try {
        await actions.edit(editing, trimmed);
        onCancelEdit();
      } catch (error) {
        toast.error(errorMessage(error));
      } finally {
        setSaving(false);
      }
      return;
    }
    deliverAll(draftsOf(trimmed, files, once));
    setOnceChosen(false);
    held.current = [];
    setFiles([]);
    field.put("");
    saveDraft(accountId, conversation.id, "");
    typedAt.current = 0;
    field.focus();
  };

  const assistant = useAssistant({
    conversationId: conversation.id,
    field,
    lastSeq: conversation.lastSeq,
    suggests: !anonymous,
    refused: assists === "unknown" ? t("toast.featureUnknown") : undefined,
  });

  if (closed) {
    return (
      <p className="border-t-2 border-line bg-surface px-4 pt-3 pb-safe text-center text-sm font-bold text-ink-soft">
        {closedText(conversation, closed)}
      </p>
    );
  }
  if (limited && requestLeft === 0) {
    return (
      <p className="border-t-2 border-line bg-surface px-4 pt-3 pb-safe text-center text-sm font-bold text-ink-soft">
        {t("composer.requestWaiting")}
      </p>
    );
  }

  // What the room takes: only words, stamps and polls while a message request waits, and in a secret
  // talk what can be encrypted here.
  const takes: ComposerAdd[] = [];
  if (!textOnly)
    takes.push({
      key: "photo",
      label: t("composer.photo"),
      icon: <ImagePlus />,
      onSelect: adding.open,
    });
  if (!limited && !secret) {
    takes.push(
      {
        key: "place",
        label: t("composer.place"),
        icon: <MapPin />,
        disabled: mustWait,
        onSelect: () => setSharingPlace(true),
      },
      {
        key: "miniApp",
        label: t("composer.miniApp"),
        icon: <LayoutGrid />,
        disabled: mustWait,
        onSelect: () => setPickingMiniApp(true),
      },
    );
    if (onRequestPov)
      takes.push({
        key: "pov",
        label: t("composer.pov"),
        icon: <Camera />,
        onSelect: onRequestPov,
      });
  }
  if (!secret)
    takes.push({
      key: "poll",
      label: t("polls:title"),
      icon: <BarChart3 />,
      disabled: mustWait,
      onSelect: () => setPolling(true),
    });
  takes.push(...adds);
  if (!secret && assists) takes.push(assistant.add);
  const answered = editing ?? replyTo;

  return (
    <div className="relative shrink-0" onPaste={onPaste}>
      <MessageComposer
        field={field}
        label={t("composer.placeholder")}
        placeholder={editing ? t("composer.editPlaceholder") : undefined}
        sendLabel={editing ? t("composer.save") : t("composer.send")}
        max={capabilities.maxTextLength}
        canSend={canSend}
        sending={saving}
        onSend={() => void submit()}
        onBlur={stopTyping}
        adds={takes}
        adding={assistant.busy}
        stamp={{ onPick: (stamp) => deliver({ text: "", stamp }), disabled: mustWait }}
        suggestions={suggestions}
        voice={
          canRecord() && !textOnly
            ? {
                recording,
                control: (
                  <VoiceRecorderControl
                    recording={recording}
                    onRecordingChange={setRecording}
                    onRecorded={(voice) => deliver({ text: "", files: [voice] })}
                  />
                ),
              }
            : undefined
        }
        wait={mustWait && !editing && !recording ? <SlowModeWait until={waitUntil} /> : undefined}
        about={
          answered && {
            kind: editing ? "edit" : "reply",
            title: editing
              ? t("composer.editing")
              : t("composer.replyingTo", { name: nameOf({ user: who(replyTo?.sender) }) }),
            body: contentText(answered, reader, aboutLink),
            onCancel: editing ? onCancelEdit : onCancelReply,
          }
        }
        above={
          <>
            {group && <BotMentionHint text={text} />}
            {!editing && !secret && (
              <SuggestedReplies
                conversationId={conversation.id}
                onPick={(reply) => field.replace({ text: reply, caret: reply.length })}
              />
            )}
            {limited && (
              <p className="px-4 pt-2 text-xs font-bold text-ink-soft">
                {t("composer.requestLeft", { count: requestLeft })}
              </p>
            )}
            {!editing && mayPostAsGroup(conversation) && (
              <SpeakerChoice
                title={t("anonymous.postAsChange")}
                value={asGroup ? "group" : ""}
                onChange={(id) => {
                  setChosenAsGroup(id === "group");
                  if (id === "group") stopTyping();
                }}
                speakers={[
                  { id: "", user: me },
                  { id: "group", user: groupAsSender(conversation) },
                ].map((speaker) => ({
                  ...speaker,
                  label: t("anonymous.postAs", { name: nameOf(speaker) }),
                }))}
              />
            )}
            {!editing && slowed && <SlowModeLine conversation={conversation} />}
          </>
        }
        attached={
          files.length > 0 && (
            <>
              <ul
                className="scrollbar-none flex gap-2 overflow-x-auto px-3 pt-3"
                aria-label={t("composer.attachments")}
              >
                {files.map((file) => (
                  <li key={file.id}>
                    <Attached
                      label={t("composer.removeFile", { name: file.name })}
                      onRemove={() => {
                        releaseFiles([file]);
                        setFiles((current) =>
                          current.filter((candidate) => candidate.id !== file.id),
                        );
                      }}
                    >
                      <FileChip file={file} />
                    </Attached>
                  </li>
                ))}
              </ul>
              {mayOnce && <OnceChoice once={once} onChange={setOnceChosen} />}
            </>
          )
        }
      />
      {assistant.node}
      {adding.node}
      <LocationShareDialog
        open={sharingPlace}
        onOpenChange={setSharingPlace}
        onShare={(location) => deliver({ text: "", location })}
      />
      {polling && (
        <PollDialog
          place={CHAT_POLL}
          onClose={() => setPolling(false)}
          title={t("poll.title")}
          submitLabel={t("composer.send")}
          namespace="chat"
          send={({ question, ...poll }) => deliver({ text: question, poll })}
        />
      )}
      <MiniAppPicker
        open={pickingMiniApp}
        onOpenChange={setPickingMiniApp}
        onPick={(miniApp) => {
          setPickingMiniApp(false);
          deliver({ text: miniAppMessage(miniApp.appId, window.location.origin) });
        }}
      />
    </div>
  );
}

/** A file waiting in the composer: a thumbnail for pictures and videos, a labelled chip for the rest. */
function FileChip({ file }: { file: OutgoingFile }) {
  if (file.kind === "image")
    return (
      <img
        src={file.previewUrl}
        alt={file.name}
        className="size-16 rounded-2xl border-2 border-line object-cover"
      />
    );
  if (file.kind === "video") {
    return (
      <span className="relative block size-16 overflow-hidden rounded-2xl border-2 border-line bg-surface-3">
        <video
          src={`${file.previewUrl}#t=0.1`}
          muted
          playsInline
          preload="metadata"
          className="size-full object-cover"
        />
        <span className="absolute inset-0 grid place-items-center bg-black/20 text-white">
          <Play className="size-5 fill-current" />
        </span>
        {file.durationSeconds ? (
          <span className="absolute right-1 bottom-0.5 text-[10px] font-bold text-white tabular-nums">
            {playTime(file.durationSeconds)}
          </span>
        ) : null}
      </span>
    );
  }
  return (
    <span className="flex h-16 w-40 items-center gap-2 rounded-2xl border-2 border-line bg-surface-2 px-2.5">
      <FileText className="size-6 shrink-0 text-ink-soft" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-bold">{file.name}</span>
        <span className="block text-[11px] text-ink-soft">{byteSize(file.file.size)}</span>
      </span>
    </span>
  );
}
