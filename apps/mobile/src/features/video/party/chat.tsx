import { common, video } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { formatDate } from "@tokuly/core/format";
import {
  PARTY_MESSAGE_MAX,
  type PartyChatEntry,
  partyChatEntries,
  partyPerson,
} from "@tokuly/core/video";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { RoleChip, UserFace } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import {
  copyLine,
  LineMenus,
  MessageComposer,
  MessageLine,
  useComposerField,
} from "#/components/message";
import { FlatList, useFlatListScroller } from "#/components/scroll-view";
import { useRoomUnderHead } from "#/components/urgent";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { SentStamp } from "#/features/stamps/sent-stamp";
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
      user={partyPerson(member)}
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
 * someone with an account can be reported.
 */
export function PartyChat({ room }: { room: PartyRoom }) {
  const { t, i18n } = useTranslation("video");
  const selfId = room.state.self.id;
  const entries = partyChatEntries(room.state);
  const { list, scroller } = useFlatListScroller<PartyChatEntry>();
  const pinned = useRef(true);
  const field = useComposerField({ draft: draftKey.party(room.state.party.id) });
  const [sending, setSending] = useState(false);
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
      await room.seat.sendMessage(message);
      if (message.text) field.sent();
      pinned.current = true;
    } catch (error) {
      alertError(error);
    } finally {
      setSending(false);
    }
  };
  const time = (atMs: number) => formatDate(i18n.language, atMs, "time");
  const under = useRoomUnderHead();
  const text = field.text.trim();

  return (
    <KeyboardAvoidingView className="min-h-0 flex-1" keepsFootOf={scroller}>
      <LineMenus
        holds={(id) => entries.some((entry) => entry.kind !== "notice" && entry.message.id === id)}
      >
        <FlatList
          ref={list}
          testID="party-chat"
          accessibilityLabel={t("party.chat.title")}
          data={entries}
          keyExtractor={(entry) =>
            entry.kind === "notice" ? entry.notice.id : `message:${entry.message.id}`
          }
          className="flex-1"
          contentContainerClassName="grow gap-3 px-4 pb-3"
          contentContainerStyle={{ paddingTop: 12 + under }}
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
              <MessageLine
                look="bubble"
                own={mine}
                testID="party-message"
                bubbleTestID="party-message-said"
                menuTestID="party-message-more"
                face={sender && <MemberFace member={sender} />}
                name={
                  <Text numberOfLines={1} className="shrink text-xs font-bold text-ink-soft">
                    {sender?.name}
                  </Text>
                }
                badges={sender?.role === PartyRole.HOST && <RoleChip personRole="host" />}
                time={time(entry.atMs)}
                bubble={
                  message.text
                    ? `rounded-2xl px-3 py-1.5 ${mine ? "bg-brand" : "bg-surface-2"}`
                    : undefined
                }
                menu={() => ({
                  id: message.id,
                  title: sender?.name,
                  description: message.text.slice(0, 80),
                  actions: [
                    ...copyLine(message.text),
                    // Party messages are not kept as reportable subjects: the report is about who wrote it.
                    ...(!mine && sender?.user
                      ? [{ key: "report" as const, onPress: () => setReporting(message) }]
                      : []),
                  ],
                })}
              >
                {(press) => (
                  <>
                    {message.text !== "" && (
                      <Text
                        className={`text-[15px] leading-relaxed ${mine ? "text-on-brand" : "text-ink"}`}
                      >
                        {emojiText(message.text, 18)}
                      </Text>
                    )}
                    {message.stamp && (
                      <SentStamp stamp={message.stamp} size={96} onLongPress={press} />
                    )}
                  </>
                )}
              </MessageLine>
            );
          }}
        />
      </LineMenus>
      <MessageComposer
        field={field}
        label={t("party.chat.placeholder")}
        sendLabel={t("party.chat.send")}
        max={PARTY_MESSAGE_MAX}
        inputMax={PARTY_MESSAGE_MAX}
        singleLine
        stamp={{ onPick: (stamp) => void send({ stampId: stamp.id }), disabled: sending }}
        canSend={text !== ""}
        sending={sending}
        onSend={() => void send({ text })}
      />
      <ReportSheet
        subject={
          reporting?.sender?.user
            ? { type: common.SubjectType.USER, id: reporting.sender.user.id }
            : null
        }
        label={
          reporting?.sender
            ? `${reporting.sender.name}: ${reporting.text || t("party.chat.stamp")}`
            : undefined
        }
        onClose={() => setReporting(null)}
      />
    </KeyboardAvoidingView>
  );
}
