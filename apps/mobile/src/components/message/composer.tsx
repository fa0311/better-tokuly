import type { common } from "@tokuly/api";
import { type AddKey, inComposerOrder, leftToSay } from "@tokuly/core/message";
import {
  CornerUpLeft,
  Gift,
  type LucideIcon,
  Pencil,
  Plus,
  SendHorizontal,
  Smile,
  Sticker,
  X,
} from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { TextInput } from "#/components/sheet-text";
import { EmojiPicker } from "#/features/emoji/picker";
import { useMe } from "#/features/session/store";
import { StampPicker } from "#/features/stamps/picker";
import { useTheme } from "#/lib/theme";
import { useAttention } from "#/lib/use-attention";
import type { ComposerField } from "./field";
import { type Suggestion, Suggestions } from "./suggestions";

/** One thing the room takes beside words: a photo, a place, a moment of the video. */
export interface ComposerAdd extends Omit<SheetAction, "icon"> {
  key: AddKey;
  icon: LucideIcon;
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
  /** A line over what can be added: how many, how large. */
  addsHint?: string;
  /** Something added is being made ready. */
  adding?: boolean;
  stamp?: { onPick(stamp: common.StampRef): void; disabled?: boolean };
  /** What an `@`, a `#` or a `/` being typed may mean (`field.typing`). */
  suggestions?: Suggestion[];
  /** Coins for whoever is on: a gift. */
  coins?: { label: string; onOpen(): void };
  /**
   * The microphone, where the send button is while nothing is written; while it records, `bar` takes
   * the field's place.
   */
  voice?: { button: ReactNode; recording: boolean; bar: ReactNode };

  // ── What this message is ──
  /** What is answered or edited. */
  about?: { kind: "reply" | "edit"; title: string; body?: string; onCancel(): void };
  /** Who it is from, how often one may write: lines above the field. */
  above?: ReactNode;
  /** What is attached so far. */
  attached?: ReactNode;
  /** In place of the send button while the next message has to wait. */
  wait?: ReactNode;

  // ── Where it stands ──
  /**
   * `line`: at the foot of a room, everything in one row. `box`: in a page, the field over its
   * buttons, in the same order. `over`: a `line` over a picture, with no ground of its own and white on it.
   */
  look?: "line" | "box" | "over";
  /** How many lines the empty field of a `box` shows. */
  rows?: number;
  /** A room whose messages are one line: the keyboard's own key sends. */
  singleLine?: boolean;
  /** It is what its sheet opened for: ready to write in at once. */
  autoFocus?: boolean;
  /** Told while somebody is writing here, the emoji they pick included: what plays around it waits. */
  onWriting?(writing: boolean): void;
  onBlur?(): void;
}

/** A round button of the composer. */
function Tool({
  icon: Icon,
  label,
  onPress,
  testID,
  disabled,
  refused,
  narrow,
  over,
}: {
  icon: LucideIcon;
  label: string;
  onPress(): void;
  testID: string;
  disabled?: boolean;
  refused?: string;
  narrow?: boolean;
  over?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={refused}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      className={`h-11 items-center justify-center rounded-full active:bg-surface-2 ${narrow ? "w-9" : "w-10"} ${disabled ? "opacity-40" : refused ? "opacity-55" : ""}`}
    >
      <Icon size={22} color={over ? "white" : colors["ink-soft"]} />
    </Pressable>
  );
}

/**
 * Where a message is written, the same in every room and as on the web: 「＋」, a stamp, the words with an
 * emoji, coins, then send or the microphone. The room says what it takes; what it does not take is not
 * there, and nothing stands in another place because of it. Sending, drafts and the room's rules stay
 * with the room.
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
  sending = false,
  onSend,
  adds: every = [],
  addsHint,
  adding = false,
  stamp,
  suggestions,
  coins,
  voice,
  about,
  above,
  attached,
  wait,
  look = "line",
  rows = 1,
  singleLine = false,
  autoFocus = false,
  onWriting,
  onBlur,
}: MessageComposerProps) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const me = useMe();
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState<"adds" | "stamps" | "emoji">();
  const close = () => setOpen(undefined);
  const writing = focused || open !== undefined;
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
  const ready = canSend && !sending;
  const send = () => {
    if (ready) onSend?.();
  };

  const adds = every.filter((add) => !editing || add.edits);
  const [only, second] = adds;
  const tools = (
    <>
      {adding ? (
        <View className="h-11 w-10 items-center justify-center">
          <ActivityIndicator color={colors.brand} />
        </View>
      ) : second ? (
        <Tool
          testID="composer-add"
          icon={Plus}
          label={t("composer.add")}
          onPress={() => setOpen("adds")}
        />
      ) : (
        only && (
          <Tool
            testID={`composer-${only.key}`}
            icon={only.icon}
            label={only.label}
            disabled={only.disabled}
            refused={only.refused}
            onPress={only.onPress}
          />
        )
      )}
      {stamp && !editing && (
        <Tool
          testID="composer-stamp"
          icon={Sticker}
          label={t("composer.stamp")}
          disabled={stamp.disabled}
          onPress={() => setOpen("stamps")}
        />
      )}
    </>
  );
  // The picker opens on the account's own emoji: a guest types them.
  const emoji = me && (
    <Tool
      testID="composer-emoji"
      icon={Smile}
      label={t("composer.emoji")}
      onPress={() => setOpen("emoji")}
      narrow={line}
      over={over}
    />
  );
  const gift = !editing && coins && (
    <Pressable
      testID="composer-coins"
      accessibilityRole="button"
      accessibilityLabel={coins.label}
      onPress={coins.onOpen}
      className="h-11 w-11 items-center justify-center rounded-full bg-sun"
    >
      <Gift size={20} color="#17122b" />
    </Pressable>
  );
  const nothing = !canSend && !editing && field.text.trim() === "" && !attached;
  const button =
    wait ??
    (voice && (recording || nothing) ? (
      voice.button
    ) : onSend ? (
      <Pressable
        testID="composer-send"
        accessibilityRole="button"
        accessibilityLabel={sendLabel}
        accessibilityState={{ disabled: !ready, busy: sending }}
        disabled={!ready}
        onPress={send}
        className={`h-11 w-11 items-center justify-center rounded-full ${ready ? "bg-brand" : "bg-surface-3"}`}
      >
        <SendHorizontal size={20} color={ready ? colors["on-brand"] : colors["ink-faint"]} />
      </Pressable>
    ) : undefined);
  const words = (
    <TextInput
      ref={field.input}
      testID="composer-input"
      passing={field.kept}
      accessibilityLabel={label}
      placeholder={placeholder}
      placeholderTextColor={over ? "rgba(255,255,255,0.7)" : colors["ink-faint"]}
      value={field.text}
      cuts={field.cuts}
      autoFocus={autoFocus}
      maxLength={inputMax}
      onChangeText={field.typed}
      onSelectionChange={(event) => field.moved(event.nativeEvent.selection.end)}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        onBlur?.();
      }}
      multiline={!singleLine}
      {...(singleLine && {
        returnKeyType: "send" as const,
        submitBehavior: "submit" as const,
        onSubmitEditing: send,
      })}
      style={rows > 1 && { minHeight: rows * 24 + 20, textAlignVertical: "top" }}
      className={`${line ? "max-h-32 flex-1 pr-1" : "max-h-60 pr-4"} min-h-11 py-2.5 pl-4 text-base ${over ? "text-white" : "text-ink"}`}
    />
  );
  const count = left !== undefined && (
    <Text
      testID="composer-left"
      className={`text-[11px] font-bold ${left < 0 ? "text-danger" : "text-ink-soft"}`}
    >
      {left}
    </Text>
  );

  return (
    <View
      testID="composer"
      className={
        over
          ? "gap-2"
          : line
            ? "gap-2 border-t border-line bg-surface px-2 pt-2 pb-2"
            : "gap-2 rounded-control border-2 border-line bg-surface p-1.5"
      }
    >
      {line && <Suggestions field={field} suggestions={suggestions} />}
      {about && (
        // Drawn by hand: the message that is answered or changed, over the field.
        <View
          testID={editing ? "editing-bar" : "reply-bar"}
          className="flex-row items-center gap-2 rounded-2xl bg-surface-2 py-1 pl-3"
        >
          {editing ? (
            <Pencil size={16} color={colors["word-brand"]} />
          ) : (
            <CornerUpLeft size={16} color={colors["word-brand"]} />
          )}
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="text-xs font-black text-brand">
              {about.title}
            </Text>
            {about.body ? (
              <Text numberOfLines={1} className="text-sm text-ink-soft">
                {about.body}
              </Text>
            ) : null}
          </View>
          <Pressable
            testID="composer-cancel"
            accessibilityRole="button"
            accessibilityLabel={t(editing ? "composer.cancelEdit" : "composer.cancelReply")}
            onPress={about.onCancel}
            className="size-11 items-center justify-center"
          >
            <X size={18} color={colors["ink-soft"]} />
          </Pressable>
        </View>
      )}
      {above}
      {line && attached}
      {line ? (
        <>
          {count && <View className="self-end pr-1">{count}</View>}
          <View className="flex-row items-end gap-1">
            {recording ? (
              voice?.bar
            ) : (
              <>
                {tools}
                <View
                  className={`min-w-0 flex-1 flex-row items-end rounded-3xl ${over ? "border border-white/50 bg-black/70" : "bg-surface-2"}`}
                >
                  {words}
                  {emoji}
                </View>
                {gift}
              </>
            )}
            {button}
          </View>
        </>
      ) : (
        <>
          {words}
          <Suggestions field={field} suggestions={suggestions} />
          {attached}
          <View className="flex-row items-center gap-1">
            {tools}
            {emoji}
            <View className="flex-1" />
            {count}
            {gift}
            {button}
          </View>
        </>
      )}

      <EmojiPicker visible={open === "emoji"} onPick={field.insert} onClose={close} />
      {stamp && (
        <StampPicker
          visible={open === "stamps"}
          onPick={(picked) => {
            close();
            stamp.onPick(picked);
          }}
          onClose={close}
        />
      )}
      {second && (
        <ActionSheet
          visible={open === "adds"}
          onClose={close}
          description={addsHint}
          actions={inComposerOrder(adds).map(({ icon: Icon, ...action }) => ({
            ...action,
            icon: <Icon size={20} color={colors.ink} />,
          }))}
        />
      )}
    </View>
  );
}
