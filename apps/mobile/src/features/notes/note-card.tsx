import { common, type media, type notes, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { plainLink } from "@tokuly/core/media";
import { visibilityOption } from "@tokuly/core/notes";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
  AtSign,
  Link2,
  Lock,
  Pin,
  Repeat2,
  Star,
  UserRoundCheck,
  UsersRound,
} from "lucide-react-native";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { nameOf, UserByline, UserFace, UserName } from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { TextLinkCard } from "#/features/engagement/link-card";
import { ReactionChips } from "#/features/engagement/reactions";
import { StampImage } from "#/features/stamps/stamp-image";
import { SERVER_URL } from "#/lib/config";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { noteSubject } from "./actions";
import { useNoteTopic } from "./live";
import { NoteMedia } from "./media";
import { NoteActions } from "./note-actions";
import { NotePoll } from "./poll";
import { NoteRichText, openLink } from "./rich-text";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** "3分前" for a week, then the date (with the year once it is not this one). */
export function noteAge(postedMs: number, nowMs = Date.now()): string {
  if (nowMs - postedMs < WEEK_MS) return compactAge(i18n, postedMs, nowMs);
  const posted = new Date(postedMs);
  const sameYear = posted.getFullYear() === new Date(nowMs).getFullYear();
  return posted.toLocaleDateString(
    i18n.language,
    sameYear
      ? { month: "short", day: "numeric" }
      : { year: "numeric", month: "short", day: "numeric" },
  );
}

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
  const shown = visibilityOption(note.visibility);
  const key = shown.key === "private" && note.directRecipients.length > 0 ? "direct" : shown.key;
  const Icon =
    key === "closeFriends"
      ? Star
      : key === "friends"
        ? UsersRound
        : key === "followers" || key === "circle"
          ? UserRoundCheck
          : key === "direct"
            ? AtSign
            : Lock;
  return (
    <View accessibilityRole="image" accessibilityLabel={t(`visibility.${key}.label`)}>
      <Icon
        color={key === "closeFriends" ? colors.success : colors["ink-faint"]}
        fill={key === "closeFriends" ? colors.success : "transparent"}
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
  /** The note a thread is about: larger, not a link to itself. */
  focused?: boolean;
}

/**
 * One note: who wrote it and when, what it answers, its text (folded behind
 * a content warning when it has one), photos or a video, a poll, the note
 * it quotes, a link preview, and the row of actions. A tap opens its thread.
 */
export const NoteCard = memo(function NoteCard({ note, renote, pinned, focused }: NoteCardProps) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  useNoteTopic(note.id);
  const author = note.author;
  const posted = toMillis(note.createdAt);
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
          <Repeat2 color={colors.success} size={14} />
          <Text className="text-xs font-bold text-ink-soft" numberOfLines={1}>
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
      <UserByline
        user={author}
        meta={
          <>
            <AudienceMark note={note} />
            <Text className="ml-auto text-xs text-ink-faint">
              {noteAge(posted)}
              {note.editedAt ? ` · ${t("card.edited")}` : ""}
            </Text>
          </>
        }
      >
        {note.replyTo?.author && (
          <Text className="text-xs text-ink-soft" numberOfLines={1}>
            {t("card.replyingTo")}{" "}
            <Text
              className="font-bold text-brand"
              onPress={() => openProfile(note.replyTo!.author!.handle)}
            >
              @{note.replyTo.author.handle}
            </Text>
          </Text>
        )}
        <NoteBody note={note} />
        <ReactionChips subject={noteSubject(note.id)} />
        <NoteActions note={note} renoter={renote?.user} />
      </UserByline>
    </Pressable>
  );
});

/** What a note says, shown behind its content warning until tapped. */
export function NoteBody({ note }: { note: notes.Note }) {
  const { t } = useTranslation("notes");
  const [revealed, setRevealed] = useState(false);
  if (note.contentWarning && !revealed)
    return (
      <View className="gap-2 rounded-2xl bg-surface-2 p-3">
        <Text className="font-bold text-ink">
          ⚠️ {note.contentWarningText || t("card.sensitive")}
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
      <NoteRichText note={note} />
      <NoteMedia note={note} />
      {note.stamp && <NoteStamp stamp={note.stamp} />}
      {note.poll && <NotePoll note={note} poll={note.poll} />}
      {note.quote && <QuoteEmbed quote={note.quote} />}
      {!note.quote && (
        <TextLinkCard
          text={note.text}
          fallback={note.linkPreview?.url ? <LinkPreview preview={note.linkPreview} /> : null}
        />
      )}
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

/** A note's stamp; a tap on one from a pack opens the pack, where it can be had too. */
function NoteStamp({ stamp }: { stamp: common.StampRef }) {
  const packId = stamp.packId;
  return (
    <Pressable
      testID="note-stamp"
      accessibilityRole={packId ? "link" : "image"}
      accessibilityLabel={stamp.name}
      disabled={!packId}
      onPress={() => router.push({ pathname: "/stamps/[packId]", params: { packId } })}
      className="self-start"
    >
      <StampImage stamp={stamp} size={120} />
    </Pressable>
  );
}

/** The note a quote note shows underneath its own text; a tap opens it. */
function QuoteEmbed({ quote }: { quote: notes.QuotedNote }) {
  const { t } = useTranslation("notes");
  const note = quote.note;
  if (quote.unavailable || !note)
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
        <Text className="text-xs text-ink-faint">{noteAge(toMillis(note.createdAt))}</Text>
      </View>
      {note.contentWarning ? (
        <Text className="text-sm text-ink-soft">
          ⚠️ {note.contentWarningText || t("card.sensitive")}
        </Text>
      ) : (
        <NoteRichText note={note} numberOfLines={4} />
      )}
    </Pressable>
  );
}

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

function LinkPreview({ preview }: { preview: media.LinkPreview }) {
  const image = preview.imageUrl ? absolute(preview.imageUrl) : undefined;
  const plain = plainLink(preview);
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => openLink(preview.url)}
      className="flex-row overflow-hidden rounded-2xl border border-line active:bg-surface-2"
    >
      {image && <Image source={image} contentFit="cover" style={{ width: 84, height: 84 }} />}
      {plain && (
        <View className="justify-center pl-3">
          <Link2 size={20} color={colors["ink-faint"]} />
        </View>
      )}
      <View className="flex-1 justify-center gap-0.5 px-3 py-2">
        {plain ? (
          <>
            <Text className="font-bold text-ink" numberOfLines={1}>
              {plain.host}
            </Text>
            <Text className="text-xs text-ink-faint" numberOfLines={1}>
              {plain.address}
            </Text>
          </>
        ) : (
          <>
            <Text className="text-xs text-ink-faint" numberOfLines={1}>
              {preview.siteName}
            </Text>
            {preview.title ? (
              <Text className="font-bold text-ink" numberOfLines={2}>
                {preview.title}
              </Text>
            ) : null}
          </>
        )}
      </View>
    </Pressable>
  );
}
