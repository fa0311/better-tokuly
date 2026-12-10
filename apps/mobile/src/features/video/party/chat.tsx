import { common, video } from "@tokuly/api";
import { PARTY_MESSAGE_MAX, type PartyChatEntry, partyChatEntries } from "@tokuly/core/video";
import { Flag, SendHorizontal, Smile } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { UserFace } from "#/components/identity";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { useTheme } from "#/lib/theme";
import { alertError } from "../data";
import type { PartyRoom } from "./data";

const { PartyRole } = video;

/** A member's face: their avatar, or — for a guest — their initial on a tint of their own. */
export function MemberFace({
  member,
  size = "sm",
}: {
  member: video.PartyMember;
  size?: "xs" | "sm" | "md";
}) {
  return (
    <UserFace
      user={
        member.user ?? {
          id: member.id,
          displayName: member.name,
          handle: member.name,
          avatar: undefined,
          deleted: false,
        }
      }
      size={size}
      // The row is about the party; a guest has no profile to open.
      link={false}
    />
  );
}

/**
 * The party's chat, as on the web: messages and stamps as they arrive, with
 * a quiet line when someone comes or goes. It keeps to the newest message
 * unless the reader has scrolled up to look at older ones. A message of
 * someone with an account can be reported: the report is about who wrote it.
 */
export function PartyChat({ room }: { room: PartyRoom }) {
  const { t, i18n } = useTranslation("video");
  const { colors } = useTheme();
  const selfId = room.state.self.id;
  const entries = partyChatEntries(room.state);
  const list = useRef<FlatList<PartyChatEntry>>(null);
  const pinned = useRef(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [stamps, setStamps] = useState(false);
  const [reporting, setReporting] = useState<video.PartyMessage | null>(null);
  const emojiText = useEmojiText();

  const count = entries.length;
  // Follow the newest entry whenever one is added.
  useEffect(() => {
    if (pinned.current && count > 0) list.current?.scrollToEnd({ animated: true });
  }, [count]);

  const send = async (message: { text?: string; stampId?: string }) => {
    setSending(true);
    try {
      await room.sendMessage(message);
      if (message.text) setText("");
      pinned.current = true;
    } catch (error) {
      alertError(error);
    } finally {
      setSending(false);
    }
  };
  const time = (atMs: number) =>
    new Date(atMs).toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" });
  const trimmed = text.trim();
  const ready = trimmed !== "" && !sending;

  return (
    <View className="min-h-0 flex-1">
      <FlatList
        ref={list}
        testID="party-chat"
        accessibilityLabel={t("party.chat.title")}
        data={entries}
        keyExtractor={(entry) =>
          entry.kind === "notice" ? entry.notice.id : `message:${entry.message.id}`
        }
        className="flex-1"
        contentContainerClassName="grow gap-3 px-4 py-3"
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={100}
        onScroll={({ nativeEvent }) => {
          const { contentSize, contentOffset, layoutMeasurement } = nativeEvent;
          pinned.current = contentSize.height - contentOffset.y - layoutMeasurement.height < 48;
        }}
        onContentSizeChange={() => {
          if (pinned.current) list.current?.scrollToEnd({ animated: false });
        }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-6">
            <Text className="max-w-56 text-center text-sm leading-relaxed text-ink-faint">
              {t("party.chat.empty")}
            </Text>
          </View>
        }
        renderItem={({ item: entry }) => {
          if (entry.kind === "notice")
            return (
              <Text className="text-center text-xs font-bold text-ink-faint">
                {t(`party.chat.${entry.notice.kind}`, { name: entry.notice.name })}
              </Text>
            );
          const { message } = entry;
          const sender = message.sender;
          const mine = sender?.id === selfId;
          return (
            <View
              testID="party-message"
              className={`items-start gap-2.5 ${mine ? "flex-row-reverse" : "flex-row"}`}
            >
              {sender && <MemberFace member={sender} />}
              <View className={`max-w-[80%] min-w-0 ${mine ? "items-end" : "items-start"}`}>
                <View className="max-w-full flex-row items-center gap-1.5">
                  <Text numberOfLines={1} className="shrink text-xs font-bold text-ink-soft">
                    {sender?.name}
                  </Text>
                  {sender?.role === PartyRole.HOST && (
                    <Text className="rounded-full bg-sun px-1.5 text-[10px] leading-4 font-black text-[#17122b]">
                      {t("party.role.host")}
                    </Text>
                  )}
                  <Text className="text-xs text-ink-faint">{time(entry.atMs)}</Text>
                  {!mine && sender?.user && (
                    <Pressable
                      testID="party-message-report"
                      accessibilityRole="button"
                      accessibilityLabel={t("party.chat.report", { name: sender.name })}
                      hitSlop={12}
                      onPress={() => setReporting(message)}
                      className="size-6 items-center justify-center rounded-full active:bg-surface-2"
                    >
                      <Flag size={14} color={colors["ink-faint"]} />
                    </Pressable>
                  )}
                </View>
                {message.text ? (
                  <Text
                    className={`mt-0.5 overflow-hidden rounded-2xl px-3 py-1.5 text-[15px] leading-relaxed ${mine ? "bg-brand text-on-brand" : "bg-surface-2 text-ink"}`}
                  >
                    {emojiText(message.text, 18)}
                  </Text>
                ) : null}
                {message.stamp && (
                  <View className="mt-1">
                    <StampImage stamp={message.stamp} size={96} />
                  </View>
                )}
              </View>
            </View>
          );
        }}
      />
      <View className="flex-row items-center gap-2 border-t border-line px-3 py-2">
        <IconButton
          testID="party-chat-stamp"
          icon={<Smile size={22} color={colors["ink-soft"]} />}
          label={t("party.chat.stamp")}
          onPress={() => setStamps(true)}
        />
        <TextInput
          testID="party-chat-input"
          value={text}
          maxLength={PARTY_MESSAGE_MAX}
          placeholder={t("party.chat.placeholder")}
          placeholderTextColor={colors["ink-faint"]}
          accessibilityLabel={t("party.chat.placeholder")}
          className="h-11 min-w-0 flex-1 rounded-full border-2 border-line bg-surface px-4 text-[15px] text-ink"
          returnKeyType="send"
          submitBehavior="submit"
          onChangeText={setText}
          onSubmitEditing={() => {
            if (ready) void send({ text: trimmed });
          }}
        />
        <Pressable
          testID="party-chat-send"
          accessibilityRole="button"
          accessibilityLabel={t("party.chat.send")}
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={() => void send({ text: trimmed })}
          className={`size-11 items-center justify-center rounded-full ${ready ? "bg-brand" : "bg-surface-3"}`}
        >
          <SendHorizontal size={20} color={ready ? colors["on-brand"] : colors["ink-faint"]} />
        </Pressable>
      </View>
      <StampPicker
        visible={stamps}
        onClose={() => setStamps(false)}
        onPick={(stamp) => {
          setStamps(false);
          void send({ stampId: stamp.id });
        }}
      />
      <ReportSheet
        subject={
          reporting?.sender?.user
            ? { type: common.SubjectType.USER, id: reporting.sender.user.id }
            : null
        }
        onClose={() => setReporting(null)}
      />
    </View>
  );
}
