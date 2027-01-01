import type { common } from "@tokuly/api";
import { type AddKey, inComposerOrder, leftToSay } from "@tokuly/core/message";
import { CornerUpLeft, Gift, Pencil, Plus, SendHorizontal, Smile, Sticker, X } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useState } from "react";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { PlainButton } from "#/components/ui/plain-button";
import { Spinner } from "#/components/ui/spinner";
import { EmojiPicker } from "#/features/emoji";
import { StampPicker } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { useHasKeyboard } from "#/lib/media-query";
import { useAttention } from "#/lib/use-attention";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import type { ComposerField } from "./field";
import type { Suggestion } from "./suggestions";
import { SuggestingTextArea } from "./text-area";

/** One thing the room takes beside words: a photo, a place, a moment of the video. */
export interface ComposerAdd extends Omit<MenuAction, "id" | "icon"> {
  key: AddKey;
  icon: ReactNode;
  /** Offered while a message is edited, too: it is about the words, not beside them. */
  edits?: boolean;
}

export interface MessageComposerProps {
  field: ComposerField;
  /** The field's name, and what stands in it while it is empty (its name, unless said otherwise). */
  label: string;
  placeholder?: string;
  /** How long a message may be, and how long this one is where the room counts its own way. */
  max: number;
  length?: number;
  /** More than this cannot be typed; without it a text that is too long is marked. */
  inputMax?: number;
  /** Sending. Without `onSend` the words are part of a form, whose own button sends them. */
  onSend?(): void;
  sendLabel?: string;
  canSend?: boolean;
  sending?: boolean;

  // ── What the room takes ── (left out: it does not)
  adds?: ComposerAdd[];
  /** Something is being made ready: the button of what is added says so. */
  adding?: boolean;
  stamp?: { onPick(stamp: common.StampRef): void; disabled?: boolean; sending?: boolean };
  /** What an `@`, a `#` or a `/` being typed may mean (`field.typing`). */
  suggestions?: Suggestion[];
  /** Coins for whoever is on: a gift. */
  coins?: { label: string; onOpen(): void };
  /** Where the send button is while nothing is written: the microphone. While it records it takes the field's place. */
  voice?: { control: ReactNode; recording: boolean };

  // ── What this message is ──
  /** What is answered or edited. */
  about?: { kind: "reply" | "edit"; title: string; body?: string; onCancel(): void };
  /** Who it is from, how often one may write: a line above the field. */
  above?: ReactNode;
  /** What is attached so far. */
  attached?: ReactNode;
  /** In place of the send button while the next message has to wait. */
  wait?: ReactNode;

  // ── Where it stands ──
  /**
   * `line`: at the foot of a room, everything in one row; Enter sends. `box`: in a page, the field over
   * its buttons, in the same order; there Enter breaks the line and Ctrl+Enter sends. `over`: a `line`
   * over a picture, with no ground of its own and white on it.
   */
  look?: "line" | "box" | "over";
  /** How many lines the empty field of a `box` shows. */
  rows?: number;
  /** A room whose messages are one line: Enter always sends. */
  singleLine?: boolean;
  readOnly?: boolean;
  /** It is what its dialog opened for: ready to write in at once. */
  autoFocus?: boolean;
  /** Told while somebody is writing here, the emoji they pick included: what plays around it waits. */
  onWriting?(writing: boolean): void;
  onBlur?(): void;
  className?: string;
  testId?: string;
}

const ROUND =
  "grid size-10 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink disabled:opacity-40";
const OVER = "text-white hover:bg-white/15 hover:text-white";

/**
 * Where a message is written, the same in every room: 「＋」, a stamp, the words with an emoji, coins, then
 * send or the microphone. The room says what it takes; what it does not take is not there, and nothing
 * stands in another place because of it. Sending, drafts and the room's rules stay with the room.
 */
export function MessageComposer({
  field,
  label,
  placeholder = label,
  sendLabel,
  max,
  length = field.text.length,
  inputMax,
  canSend = false,
  sending,
  onSend,
  adds: every = [],
  adding,
  stamp,
  suggestions,
  coins,
  voice,
  about,
  above,
  attached,
  wait,
  look = "line",
  rows,
  singleLine,
  readOnly,
  autoFocus,
  onWriting,
  onBlur,
  className,
  testId = "composer",
}: MessageComposerProps) {
  const { t } = useTranslation("common");
  const keyboard = useHasKeyboard();
  const me = useMe();
  const [focused, setFocused] = useState(false);
  const { input } = field;
  useEffect(() => {
    if (autoFocus) focusOnOpen(input.current);
  }, [autoFocus, input]);
  const [picking, setPicking] = useState(false);
  const writing = focused || picking;
  useEffect(() => {
    if (!writing) return;
    onWriting?.(true);
    return () => onWriting?.(false);
  }, [writing]);
  // What is being written here is not taken away by the next video starting.
  useAttention(focused || field.text.trim() !== "" || Boolean(attached));

  const over = look === "over";
  const line = look !== "box";
  const left = leftToSay(length, max);
  const editing = about?.kind === "edit";
  const recording = voice?.recording ?? false;
  const send = () => {
    if (canSend && !sending) onSend?.();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && about) {
      event.preventDefault();
      about.onCancel();
      return;
    }
    if (event.key !== "Enter") return;
    const asked = event.metaKey || event.ctrlKey;
    if (asked || singleLine || (line && keyboard && !event.shiftKey)) {
      event.preventDefault();
      send();
    }
  };

  const adds = every.filter((add) => !editing || add.edits);
  const [only, second] = adds;
  const addButton =
    only &&
    (second ? (
      <Menu
        title={t("composer.add")}
        align="start"
        actions={inComposerOrder(adds).map(({ key, ...action }) => ({ ...action, id: key }))}
        trigger={
          <button
            type="button"
            aria-label={t("composer.add")}
            aria-busy={adding || undefined}
            className={ROUND}
          >
            {adding ? <Spinner className="size-5" /> : <Plus className="size-6" />}
          </button>
        }
      />
    ) : (
      <PlainButton
        aria-label={only.label}
        aria-description={only.refused}
        aria-disabled={only.refused ? true : undefined}
        aria-busy={adding || undefined}
        disabled={only.disabled}
        sending={adding}
        onClick={only.onSelect}
        className={cn(ROUND, "[&>svg]:size-6", only.refused && "opacity-55")}
      >
        {adding ? <Spinner /> : only.icon}
      </PlainButton>
    ));
  const stampButton = stamp && (
    <StampPicker
      onPick={stamp.onPick}
      trigger={
        <PlainButton
          aria-label={t("composer.stamp")}
          disabled={stamp.disabled}
          sending={stamp.sending}
          className={ROUND}
        >
          <Sticker className="size-[22px]" />
        </PlainButton>
      }
    />
  );
  // The picker opens on the account's own emoji: a guest types them.
  const emojiButton = me && (
    <EmojiPicker
      keepOpen
      onOpenChange={setPicking}
      onPick={field.insert}
      trigger={
        <button
          type="button"
          aria-label={t("composer.emoji")}
          className={cn(ROUND, line && "mr-0.5 size-9", over && OVER)}
        >
          <Smile className={line ? "size-5" : "size-[22px]"} />
        </button>
      }
    />
  );
  const coinsButton = coins && (
    <button
      type="button"
      onClick={coins.onOpen}
      aria-label={coins.label}
      className="pressable sticker-sm grid size-11 shrink-0 place-items-center rounded-full bg-sun text-[#17122b]"
    >
      <Gift className="size-5" />
    </button>
  );
  const leftLine = left !== undefined && (
    <span
      data-testid="composer-left"
      className={cn(
        "text-[11px] font-bold tabular-nums",
        line && "absolute -top-5 right-2",
        left < 0 ? "text-danger" : "text-ink-faint",
      )}
    >
      {left}
    </span>
  );
  const idle = !canSend && !editing && field.text.trim() === "" && !attached;
  // The microphone keeps its one place in the row while it records: it holds the recording.
  const lastButton =
    voice && (recording || (idle && !wait))
      ? voice.control
      : (wait ??
        (onSend && (
          <PlainButton
            aria-label={sendLabel}
            aria-busy={sending || undefined}
            disabled={!canSend}
            sending={sending}
            onClick={send}
            // A tap on it must not close the phone's keyboard.
            onMouseDown={(event) => event.preventDefault()}
            className="pressable sticker-sm grid size-11 shrink-0 place-items-center rounded-full bg-brand text-on-brand disabled:opacity-40 aria-disabled:opacity-40"
          >
            {sending ? <Spinner className="size-5" /> : <SendHorizontal className="size-5" />}
          </PlainButton>
        )));
  const words = (
    <SuggestingTextArea
      field={field}
      label={label}
      placeholder={placeholder}
      suggestions={suggestions}
      suggestAt={line ? "above" : "below"}
      rows={rows}
      tallest={line ? 148 : 240}
      inputMax={inputMax}
      invalid={left !== undefined && left < 0}
      readOnly={readOnly}
      singleLine={singleLine}
      enterKeyHint={singleLine || (line && keyboard) ? "send" : "enter"}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        onBlur?.();
      }}
      className={cn(
        "block min-w-0 resize-none bg-transparent text-[15px] leading-6 outline-none",
        over ? "text-white placeholder:text-white/70" : "placeholder:text-ink-faint",
        line
          ? "min-h-10 flex-1 py-2 pr-1 pl-4"
          : // On a phone no taller than leaves its buttons in view over the keyboard, under what sticks to the top.
            "min-h-11 w-full px-4 py-2.5 max-md:max-h-32",
      )}
    />
  );

  return (
    <div
      className={cn(
        "relative",
        over
          ? "shrink-0"
          : line
            ? "shrink-0 border-t-2 border-line bg-surface"
            : "min-w-0 rounded-control border-2 border-line bg-surface focus-within:border-brand",
        className,
      )}
      data-testid={testId}
    >
      {about && (
        // Drawn by hand: the message that is answered or changed, over the field.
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
            <p className="truncate font-black text-brand">{about.title}</p>
            {about.body && <p className="truncate text-ink-soft">{about.body}</p>}
          </div>
          <button
            type="button"
            aria-label={t(editing ? "composer.cancelEdit" : "composer.cancelReply")}
            onClick={about.onCancel}
            className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
      {above}
      {line && attached}
      {line ? (
        <div className={cn("flex items-end gap-1", !over && "px-2 pt-2 pb-safe")}>
          {!recording && (
            <>
              {addButton}
              {!editing && stampButton}
              <div
                className={cn(
                  "relative flex min-w-0 flex-1 items-end rounded-[1.4rem] border-2",
                  over
                    ? "border-white/40 bg-black/70 focus-within:border-white"
                    : "border-line bg-bg focus-within:border-brand",
                )}
              >
                {words}
                {emojiButton}
                {leftLine}
              </div>
              {!editing && coinsButton}
            </>
          )}
          {lastButton}
        </div>
      ) : (
        <>
          <div className="relative">{words}</div>
          {attached}
          <div className="flex items-center gap-1 px-1.5 pb-1.5">
            {addButton}
            {!editing && stampButton}
            {emojiButton}
            <span className="ml-auto" />
            {leftLine}
            {!editing && coinsButton}
            {lastButton}
          </div>
        </>
      )}
    </div>
  );
}

/** One thing attached to the message being written, with the cross that takes it off. */
export function Attached({
  label,
  onRemove,
  children,
}: {
  label: string;
  onRemove(): void;
  children: ReactNode;
}) {
  return (
    <span className="relative inline-block shrink-0" data-testid="attachment-chip">
      {children}
      <button
        type="button"
        aria-label={label}
        className="sticker-sm absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-surface"
        onClick={onRemove}
      >
        <X className="size-3.5" />
      </button>
    </span>
  );
}
