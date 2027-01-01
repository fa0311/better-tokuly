import { common, type notes, toMillis } from "@tokuly/api";
import { ageOrDay, formatDate } from "@tokuly/core/format";
import { audienceOption, noteAudience, noteSubject } from "@tokuly/core/notes";
import { router } from "expo-router";
import { Hash, Pin, Repeat2 } from "lucide-react-native";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { AUDIENCE_ICONS } from "#/components/audience-field";
import {
  UserByline,
  UserFace,
  UserHandle,
  UserName,
  useHandleOf,
  useNameOf,
} from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { TextLinkCard } from "#/features/engagement/link-card";
import { ReactionChips } from "#/features/engagement/reactions";
import { SiteCard } from "#/features/engagement/site-card";
import { SentStamp } from "#/features/stamps/sent-stamp";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";

import { BotAnswer } from "./bot-answer";
import { useDeletedNotes } from "./data";
import { useNoteTopic } from "./live";
import { EmbeddedMedia, NoteMedia } from "./media";
import { NoteActions, NoteMenu } from "./note-actions";
import { NotePoll } from "./poll";
import { NoteRichText, openLink } from "./rich-text";

const openNote = (noteId: string) => router.push(`/notes/${noteId}`);
const openProfile = (handle: string) => router.push(`/u/${handle}`);

/** A small mark on notes that are not shared with everyone. */
function AudienceMark({ note }: { note: notes.Note }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  if (
    note.visibility === common.Visibility.PUBLIC ||
    note.visibility === common.Visibility.UNSPECIFIED
  )
    return null;
  const { key } = audienceOption(noteAudience(note));
  const Icon = AUDIENCE_ICONS[key];
  return (
    <View accessibilityRole="image" accessibilityLabel={t(`audience:who.${key}.label`)}>
      <Icon
        color={key === "closeFriends" ? colors["word-success"] : colors["ink-faint"]}
        fill={key === "closeFriends" ? colors["word-success"] : "transparent"}
        size={13}
      />
    </View>
  );
}

export interface NoteCardProps {
  note: notes.Note;
  /** The row is there because this person renoted the note. */
  renote?: notes.RenoteInfo;
  /** Pinned to the author's profile, shown first there. */
  pinned?: boolean;
  /** Leave out 「返信先: @handle」: the note it answers is right above (a thread). */
  hideReplyContext?: boolean;
  /** The note a thread is about: larger, not a link to itself. */
  focused?: boolean;
  /** Its author deleted it here: the page about it has nothing to show any more. */
  onDeleted?(): void;
}

/**
 * One note: who wrote it and when, what it answers, its text (folded behind
 * a content warning when it has one), photos or a video, a poll, the note
 * it quotes, a link preview, what Tokuly Bot answered, and the row of actions. A tap opens its thread.
 */
export const NoteCard = memo(function NoteCard({
  note,
  renote,
  pinned,
  hideReplyContext,
  focused,
  onDeleted,
}: NoteCardProps) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  useNoteTopic(note.id);
  const author = note.author;
  const posted = toMillis(note.createdAt);
  // The note one opened says the day and the time, as on the web; in a list how long ago is enough.
  const at = focused ? formatDate(i18n.language, posted, "dateWordsTime") : ageOrDay(i18n, posted);
  const when = note.editedAt ? `${at} · ${t("card.edited")}` : at;
  return (
    <Pressable
      testID={`note-${note.id}`}
      // The card is a group: its name, links and buttons stay reachable one by one.
      accessible={false}
      disabled={focused}
      onPress={() => openNote(note.id)}
      className={`gap-2 border-b border-line bg-surface px-4 py-3 ${focused ? "" : "active:bg-surface-2"}`}
    >
      {renote?.user && (
        <View className="ml-12 flex-row items-center gap-1.5">
          <Repeat2 color={colors["word-success"]} size={14} />
          <Text
            className="text-xs font-bold text-ink-soft"
            numberOfLines={1}
            onPress={() => openProfile(renote.user!.handle)}
          >
            {t("card.renotedBy", { name: nameOf({ user: renote.user }) })}
          </Text>
        </View>
      )}
      {pinned && (
        <View className="ml-12 flex-row items-center gap-1.5">
          <Pin color={colors["ink-faint"]} size={13} />
          <Text className="text-xs font-bold text-ink-soft">{t("card.pinned")}</Text>
        </View>
      )}
      <ChannelChip channel={note.channel} />
      <UserByline
        user={author}
        meta={
          <>
            <AudienceMark note={note} />
            {/* Pushes the menu to the end, with or without words in it. */}
            <Text className="ml-auto text-xs text-ink-faint">{focused ? "" : when}</Text>
            <NoteMenu note={note} renoter={renote?.user} onDeleted={onDeleted} />
          </>
        }
      >
        {!hideReplyContext && note.replyTo?.author && (
          <Text className="text-xs text-ink-soft" numberOfLines={1}>
            {t("card.replyingTo")}{" "}
            <Text
              className={note.replyTo.unavailable ? undefined : "font-bold text-brand"}
              onPress={note.replyTo.unavailable ? undefined : () => openNote(note.replyTo!.noteId)}
            >
              {handleOf({ user: note.replyTo.author })}
            </Text>
          </Text>
        )}
        <NoteBody note={note} />
        {focused && <Text className="text-xs text-ink-faint">{when}</Text>}
      </UserByline>
      {/* As wide as the card, as on the web: beside the face, six buttons of 44 px pass its edge at 320 px. */}
      <NoteActions note={note} />
      {/* Under the buttons: the first one that comes moves none of them. */}
      <ReactionChips subject={noteSubject(note.id)} />
    </Pressable>
  );
});

/** 「# channel」 above a note posted into a channel: a link to the channel. */
function ChannelChip({ channel }: { channel: notes.ChannelRef | undefined }) {
  const { t } = useTranslation("channels");
  const { colors } = useTheme();
  if (!channel?.id) return null;
  return (
    <Pressable
      testID="note-channel"
      accessibilityRole="link"
      accessibilityLabel={t("chip", { name: channel.name })}
      onPress={() => router.push(`/notes/channels/${channel.id}`)}
      className="max-w-full flex-row items-center gap-1.5 self-start rounded-full border-2 border-line bg-surface-2 px-2.5 py-0.5"
    >
      <View
        className="size-2.5 rounded-full border border-ink"
        style={{ backgroundColor: channel.color || colors.brand }}
      />
      <Hash size={12} strokeWidth={3} color={colors["ink-soft"]} />
      <Text className="shrink text-xs font-black text-ink-soft" numberOfLines={1}>
        {channel.name}
      </Text>
    </Pressable>
  );
}

/** What a note says, shown behind its content warning until tapped. */
export function NoteBody({
  note,
  embedded = false,
}: {
  note: notes.Note;
  /** Inside a quote: no nested quote, small media that do not open, a poll that takes no vote. */
  embedded?: boolean;
}) {
  const { t } = useTranslation("notes");
  const emojiText = useEmojiText();
  const [revealed, setRevealed] = useState(false);
  if (note.contentWarning && !revealed)
    return (
      <View className="gap-2 rounded-2xl bg-surface-2 p-3">
        <Text className="font-bold text-ink">
          ⚠️ {note.contentWarningText ? emojiText(note.contentWarningText, 16) : t("card.sensitive")}
        </Text>
        <Pressable
          testID="note-reveal"
          accessibilityRole="button"
          onPress={() => setRevealed(true)}
          className="self-start rounded-full bg-ink px-3 py-1.5"
        >
          <Text className="text-sm font-black text-surface">{t("card.reveal")}</Text>
        </Pressable>
      </View>
    );
  return (
    <View className="gap-2">
      <NoteRichText note={note} numberOfLines={embedded ? 4 : undefined} />
      {embedded ? <EmbeddedMedia note={note} /> : <NoteMedia note={note} />}
      {note.poll && <NotePoll note={note} poll={note.poll} disabled={embedded} />}
      {note.stamp && (
        <SentStamp stamp={note.stamp} size={embedded ? 64 : 120} testID="note-stamp" />
      )}
      {!embedded && note.quote && <QuoteEmbed quote={note.quote} />}
      {!embedded && !note.quote && (
        <TextLinkCard
          text={note.text}
          fallback={
            note.linkPreview ? (
              <SiteCard
                key={note.id}
                preview={note.linkPreview}
                onOpen={openLink}
                className="w-full max-w-md"
              />
            ) : null
          }
        />
      )}
      {!embedded && note.botAnswer && <BotAnswer noteId={note.id} answer={note.botAnswer} />}
      {note.place?.name && (
        <PlaceLink
          placeId={note.place.placeId}
          location={note.place.location}
          icon="📍 "
          name={note.place.name}
          className="text-xs font-bold text-ink-soft"
        />
      )}
    </View>
  );
}

/** The note a quote note shows underneath its own text; a tap opens it. */
function QuoteEmbed({ quote }: { quote: notes.QuotedNote }) {
  const { t } = useTranslation("notes");
  const note = quote.note;
  const deleted = useDeletedNotes().has(quote.noteId);
  if (quote.unavailable || deleted || !note)
    return (
      <View className="rounded-2xl border border-line p-3">
        <Text className="text-sm text-ink-faint">{t("card.quoteUnavailable")}</Text>
      </View>
    );
  return (
    <Pressable
      testID="note-quote"
      accessibilityRole="link"
      onPress={() => openNote(note.id)}
      className="gap-1.5 rounded-2xl border border-line p-3 active:bg-surface-2"
    >
      <View className="flex-row items-center gap-2">
        <UserFace link={false} user={note.author} size="xs" />
        <UserName link={false} user={note.author} />
        <UserHandle user={note.author} size="xs" className="text-ink-faint" />
        <Text className="text-xs text-ink-faint">{ageOrDay(i18n, toMillis(note.createdAt))}</Text>
      </View>
      <NoteBody note={note} embedded />
    </Pressable>
  );
}
