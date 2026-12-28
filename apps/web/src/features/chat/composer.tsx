import { useQueryClient } from "@tanstack/react-query";
import { chat, media, toMillis } from "@tokuly/api";
import {
  draftsOf,
  isAnonymous,
  isGroup,
  isSecret,
  isSlowed,
  mayPostAsGroup,
  mayShowOnce,
  mentionNameOf,
  nextPostAt,
  type Shown,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { byteSize } from "@tokuly/core/format/bytes";
import { miniAppMessage } from "@tokuly/core/miniapps";
import { CHAT_POLL } from "@tokuly/core/polls";
import {
  BarChart3,
  Camera,
  CornerUpLeft,
  FileText,
  ImagePlus,
  MapPin,
  Pencil,
  Play,
  Plus,
  Send,
  Smile,
  Sparkles,
  Sticker,
  X,
} from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { EmojiPicker } from "#/features/emoji";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { useAddMedia, videoLimitOf } from "#/features/media";
import { MiniAppPicker } from "#/features/miniapps";
import { PollDialog } from "#/features/polls";
import { StampPicker } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { takeShared } from "#/lib/shared-in";
import { useHoldPage } from "#/lib/use-hold-page";
import { useNowUntil } from "#/lib/use-now-until";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { PostAsChoice, SlowModeLine, SlowModeWait } from "./anonymous-posting";
import { useFeature } from "./api";
import { AssistButton, SuggestedReplies } from "./assist";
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
import { useHover } from "./parts";
import { closedText, contentText } from "./preview";
import { canRecord } from "./recorder";
import { mentionAt, playTime } from "./text";
import { OnceChoice } from "./view-once";
import { VoiceRecorderControl } from "./voice-recorder";

/** While typing, the "is typing" signal is repeated this often (indicators expire after 6 s). */
const TYPING_EVERY_MS = 3_000;

interface MentionChoice {
  key: string;
  handle: string;
  user?: Shown;
}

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
  const hover = useHover();
  const input = useRef<HTMLTextAreaElement>(null);
  const typedAt = useRef(0);
  /** Where the caret belongs once an inserted mention or emoji is in the field. */
  const caretAfterInsert = useRef<number | null>(null);
  const [text, setText] = useState(() => loadDraft(accountId, conversation.id));
  const [caret, setCaret] = useState(0);
  const [files, setFiles] = useState<OutgoingFile[]>([]);
  useHoldPage(files.length > 0);
  const [onceChosen, setOnceChosen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [sharingPlace, setSharingPlace] = useState(false);
  const [polling, setPolling] = useState(false);
  const [pickingMiniApp, setPickingMiniApp] = useState(false);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionsOff, setMentionsOff] = useState(false);
  const [saving, setSaving] = useState(false);

  const group = isGroup(conversation);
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

  // ── Text: autosize, drafts, typing signals ──
  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    if (caretAfterInsert.current !== null) {
      element.focus({ preventScroll: true });
      element.setSelectionRange(caretAfterInsert.current, caretAfterInsert.current);
      caretAfterInsert.current = null;
    }
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 148)}px`;
  }, [text]);

  useEffect(() => {
    if (editing) return;
    const timer = setTimeout(() => saveDraft(accountId, conversation.id, text), 400);
    return () => clearTimeout(timer);
  }, [text, editing, accountId, conversation.id]);

  // Editing takes over the field; the draft comes back afterwards.
  const editingId = editing?.id;
  useEffect(() => {
    setText(editing ? editing.text : loadDraft(accountId, conversation.id));
    if (editingId) input.current?.focus({ preventScroll: true });
    // Only switching into or out of editing resets the field.
  }, [editingId]);

  useEffect(() => {
    if (replyTo) input.current?.focus({ preventScroll: true });
  }, [replyTo]);

  const stopTyping = () => {
    if (typedAt.current === 0) return;
    typedAt.current = 0;
    realtime().sendTyping(conversation.id, false);
  };
  useEffect(() => stopTyping, []);

  const change = (value: string, position: number) => {
    setText(value);
    setCaret(position);
    setMentionsOff(false);
    // Who posts as the group is not seen typing either.
    if (editing || asGroup) return;
    if (!value.trim()) stopTyping();
    else if (Date.now() - typedAt.current > TYPING_EVERY_MS) {
      typedAt.current = Date.now();
      realtime().sendTyping(conversation.id, true);
    }
  };

  // ── Mentions ──
  const mention = group && !mentionsOff ? mentionAt(text, caret, isAnonymous(conversation)) : null;
  // Unread is quiet: a name can be typed without the list that offers it.
  const members = useMembers(conversation.id, mention !== null);
  const choices: MentionChoice[] = mention
    ? [
        ...("all".startsWith(mention.query.toLowerCase()) ? [{ key: "all", handle: "all" }] : []),
        ...(members.data?.pages ?? [])
          .flatMap((page) => page.members)
          .flatMap((member) => {
            const user = who(member.user);
            return user && user.id !== me.id && !user.deleted ? [user] : [];
          })
          .filter(
            (user) =>
              mentionNameOf(user).toLowerCase().startsWith(mention.query.toLowerCase()) ||
              nameOf({ user }).toLowerCase().includes(mention.query.toLowerCase()),
          )
          .map((user) => ({ key: user.id, handle: mentionNameOf(user), user })),
      ].slice(0, 6)
    : [];
  const activeChoice = Math.min(mentionIndex, Math.max(0, choices.length - 1));

  const insertAt = (start: number, end: number, inserted: string) => {
    const next = text.slice(0, start) + inserted + text.slice(end);
    const position = start + inserted.length;
    // The caret goes behind what was inserted as soon as the new text is in the field (see the layout
    // effect): any later, and a key typed in between would land in the wrong place.
    caretAfterInsert.current = position;
    change(next, position);
  };
  const pickMention = (choice: MentionChoice) => {
    if (!mention) return;
    insertAt(mention.start, caret, `@${choice.handle} `);
    setMentionIndex(0);
  };
  const insertEmoji = (emoji: string) => {
    const element = input.current;
    insertAt(element?.selectionStart ?? text.length, element?.selectionEnd ?? text.length, emoji);
  };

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
    input.current?.focus({ preventScroll: true });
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
    if (shared.text) setText((current) => (current ? `${current}\n${shared.text}` : shared.text));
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
    setText("");
    saveDraft(accountId, conversation.id, "");
    typedAt.current = 0;
    input.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter while the keyboard is composing Japanese confirms the conversion; it is not "send".
    if (isInputMethodKey(event)) return;
    if (choices.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setMentionIndex(
          (activeChoice + (event.key === "ArrowDown" ? 1 : choices.length - 1)) % choices.length,
        );
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        pickMention(choices[activeChoice]!);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setMentionsOff(true);
        return;
      }
    }
    if (event.key === "Escape" && (editing || replyTo)) {
      event.preventDefault();
      if (editing) onCancelEdit();
      else onCancelReply();
      return;
    }
    // With a keyboard, Enter sends and Shift+Enter breaks the line; on touch keyboards Enter breaks the line.
    if (event.key === "Enter" && !event.shiftKey && hover) {
      event.preventDefault();
      void submit();
    }
  };

  /** The assistant's version replaces the draft; the toast offers the way back. */
  const rewritten = (next: string, original: string) => {
    change(next, next.length);
    say(CHAT_ANSWERS, "assist.rewritten", {}, { step: () => change(original, original.length) });
  };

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

  const more: MenuAction[] = [
    {
      label: t("composer.photo"),
      icon: <ImagePlus />,
      disabled: limited,
      onSelect: adding.open,
    },
    {
      label: t("composer.place"),
      icon: <MapPin />,
      disabled: limited || mustWait,
      onSelect: () => setSharingPlace(true),
    },
    {
      label: t("polls:title"),
      icon: <BarChart3 />,
      disabled: mustWait,
      onSelect: () => setPolling(true),
    },
    {
      label: t("composer.miniApp"),
      icon: <Sparkles />,
      disabled: limited || mustWait,
      onSelect: () => setPickingMiniApp(true),
    },
    ...(onRequestPov
      ? [{ label: t("composer.pov"), icon: <Camera />, disabled: limited, onSelect: onRequestPov }]
      : []),
    ...adds,
  ];
  const round =
    "grid size-10 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink";

  return (
    <div
      className="relative shrink-0 border-t-2 border-line bg-surface"
      onPaste={onPaste}
      data-testid="composer"
    >
      {group && <BotMentionHint text={text} />}
      {/* `:` autocomplete: custom and Unicode emoji by name. */}
      <EmojiSuggestBar
        text={text}
        caret={caret}
        onComplete={(next) => {
          caretAfterInsert.current = next.caret;
          change(next.text, next.caret);
        }}
        className="absolute inset-x-3 bottom-full z-20 mb-2"
      />
      {choices.length > 0 && (
        <div
          role="listbox"
          aria-label={t("composer.mentions")}
          className="sticker absolute inset-x-3 bottom-full z-20 mb-2 flex flex-col overflow-hidden rounded-2xl bg-surface p-1.5 sm:right-auto sm:w-72"
        >
          {choices.map((choice, index) => (
            <button
              key={choice.key}
              type="button"
              role="option"
              aria-selected={index === activeChoice}
              // Keep the caret where it is: the text field must not lose focus.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pickMention(choice)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left",
                index === activeChoice && "bg-surface-2",
              )}
            >
              {choice.user ? (
                <Avatar user={choice.user} size="sm" />
              ) : (
                <span className="grid size-8 place-items-center rounded-[0.6rem] bg-sun text-sm font-black text-[#17122b]">
                  @
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">
                  {choice.user ? nameOf({ user: choice.user }) : t("composer.everyone")}
                </span>
                <span className="block truncate text-xs text-ink-soft">@{choice.handle}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {(replyTo || editing) && (
        <div
          className="flex items-center gap-2 border-b-2 border-line px-3 py-2"
          data-testid={editing ? "editing-bar" : "reply-bar"}
        >
          {editing ? (
            <Pencil className="size-4 shrink-0 text-brand" />
          ) : (
            <CornerUpLeft className="size-4 shrink-0 text-brand" />
          )}
          <div className="min-w-0 flex-1 border-l-4 border-brand pl-2 text-xs">
            <p className="truncate font-black text-brand">
              {editing
                ? t("composer.editing")
                : t("composer.replyingTo", { name: nameOf({ user: who(replyTo?.sender) }) })}
            </p>
            <p className="truncate text-ink-soft">
              {contentText(editing ?? replyTo!, reader, aboutLink)}
            </p>
          </div>
          <button
            type="button"
            aria-label={t("actions.cancel")}
            onClick={editing ? onCancelEdit : onCancelReply}
            className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {!editing && !secret && (
        <SuggestedReplies
          conversationId={conversation.id}
          onPick={(reply) => change(reply, reply.length)}
        />
      )}

      {files.length > 0 && (
        <ul
          className="scrollbar-none flex gap-2 overflow-x-auto px-3 pt-3"
          aria-label={t("composer.attachments")}
        >
          {files.map((file) => (
            <li key={file.id} className="relative shrink-0" data-testid="attachment-chip">
              <FileChip file={file} />
              <button
                type="button"
                aria-label={t("composer.removeFile", { name: file.name })}
                onClick={() => {
                  releaseFiles([file]);
                  setFiles((current) => current.filter((candidate) => candidate.id !== file.id));
                }}
                className="sticker-sm absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-surface"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {mayOnce && <OnceChoice once={once} onChange={setOnceChosen} />}

      {limited && (
        <p className="px-4 pt-2 text-xs font-bold text-ink-soft">
          {t("composer.requestLeft", { count: requestLeft })}
        </p>
      )}

      {!editing && mayPostAsGroup(conversation) && (
        <PostAsChoice
          conversation={conversation}
          me={me}
          asGroup={asGroup}
          onChange={(next) => {
            setChosenAsGroup(next);
            if (next) stopTyping();
          }}
        />
      )}
      {!editing && slowed && <SlowModeLine conversation={conversation} />}

      <div className="flex items-end gap-1 px-2 pt-2 pb-safe">
        {recording ? null : editing ? null : (
          <>
            {secret ? (
              !textOnly && (
                <button
                  type="button"
                  aria-label={t("composer.photo")}
                  className={round}
                  onClick={adding.open}
                >
                  <ImagePlus className="size-6" />
                </button>
              )
            ) : (
              <Menu
                title={t("composer.more")}
                align="start"
                actions={more}
                trigger={
                  <button type="button" aria-label={t("composer.more")} className={round}>
                    <Plus className="size-6" />
                  </button>
                }
              />
            )}
            <StampPicker
              onPick={(stamp) => deliver({ text: "", stamp })}
              trigger={
                <button
                  type="button"
                  aria-label={t("composer.stamp")}
                  disabled={mustWait}
                  className={cn(round, "disabled:opacity-40")}
                >
                  <Sticker className="size-[22px]" />
                </button>
              }
            />
            {assists && !secret && (
              <AssistButton
                refused={assists === "unknown" ? t("toast.featureUnknown") : undefined}
                suggests={!isAnonymous(conversation)}
                conversationId={conversation.id}
                draft={text}
                lastSeq={conversation.lastSeq}
                onRewritten={rewritten}
              />
            )}
          </>
        )}
        {!recording && (
          <div className="relative flex min-w-0 flex-1 items-end rounded-[1.4rem] border-2 border-line bg-bg focus-within:border-brand">
            <textarea
              ref={input}
              rows={1}
              value={text}
              onChange={(event) => change(event.target.value, event.target.selectionStart)}
              onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
              onKeyDown={onKeyDown}
              onBlur={stopTyping}
              placeholder={editing ? t("composer.editPlaceholder") : t("composer.placeholder")}
              aria-label={t("composer.placeholder")}
              aria-invalid={tooLong || undefined}
              enterKeyHint={hover ? "send" : "enter"}
              className="max-h-[148px] min-h-[2.5rem] min-w-0 flex-1 resize-none bg-transparent py-2 pr-1 pl-4 text-[15px] leading-6 outline-none placeholder:text-ink-faint"
            />
            {hover && (
              <EmojiPicker
                keepOpen
                onPick={insertEmoji}
                trigger={
                  <button
                    type="button"
                    aria-label={t("emoji.title")}
                    className="mr-1 mb-0.5 grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink"
                  >
                    <Smile className="size-5" />
                  </button>
                }
              />
            )}
            {text.length > capabilities.maxTextLength - 200 && (
              <span
                className={cn(
                  "absolute -top-5 right-2 text-[11px] font-bold tabular-nums",
                  tooLong ? "text-danger" : "text-ink-faint",
                )}
              >
                {capabilities.maxTextLength - text.length}
              </span>
            )}
          </div>
        )}
        {mustWait && !editing && !recording ? (
          <SlowModeWait until={waitUntil} />
        ) : canSend || editing || !canRecord() || textOnly ? (
          recording ? null : (
            <button
              type="button"
              aria-label={editing ? t("composer.save") : t("composer.send")}
              disabled={!canSend}
              onClick={() => void submit()}
              // Tapping "send" must not close the phone's keyboard.
              onMouseDown={(event) => event.preventDefault()}
              className="pressable sticker-sm grid size-11 shrink-0 place-items-center rounded-full bg-brand text-on-brand disabled:opacity-40"
            >
              <Send className="size-5" />
            </button>
          )
        ) : (
          <VoiceRecorderControl
            recording={recording}
            onRecordingChange={setRecording}
            onRecorded={(voice) => deliver({ text: "", files: [voice] })}
          />
        )}
      </div>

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
