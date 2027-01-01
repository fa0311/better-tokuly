import { type common, type feed, toMillis } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { activityTitle, burstPictures, cardLook } from "@tokuly/core/feed";
import { ageOrDay } from "@tokuly/core/format";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Chip } from "#/components/card";
import { UserFace, UserRow, useNameOf } from "#/components/identity";
import { NotRead, notRead, RowBlock, Skeleton } from "#/components/page";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import {
  ActionsToCome,
  ContentActions,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useEngagement } from "#/features/engagement/data";
import { ReactionBar } from "#/features/engagement/reactions";
import { openPath } from "#/features/history/open";
import { mediaUrl } from "#/lib/config";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { useDeletedNotes, useNote } from "../data";
import { NoteCard } from "../note-card";
import { ActivityThumb } from "./row";

interface CardProps {
  card: feed.ActivityCard;
  activity: feed.Activity;
}

/**
 * One card of the friends' log, as the web's `ActivityCardView`: a note as the note, what is looked at as its picture
 * with the actions it takes, anything else as what happened and a way in (`cardLook`).
 */
export function ActivityCard({ card, activity }: CardProps) {
  const look = cardLook(card);
  if (look.look === "note")
    return <FeedNote card={card} activity={activity} noteId={look.noteId} />;
  return (
    <RowBlock
      card
      testID={`activity-card-${activity.id}`}
      className="border-2 border-line pt-1 pb-3"
    >
      <UserRow
        user={activity.actor}
        detail={`${ageOrDay(i18n, toMillis(activity.occurredAt))} · ${activity.kindLabel}`}
      >
        <BurstCount count={card.count} />
      </UserRow>
      {look.look === "picture" ? (
        <Picture card={card} activity={activity} tall={look.tall} takes={look.takes} />
      ) : (
        <Line activity={activity} />
      )}
    </RowBlock>
  );
}

/** ほかに N 件: the rest of a burst the card stands for. */
function BurstCount({ count }: { count: number }) {
  const { t } = useTranslation("notes");
  return count > 1 ? <Chip tone="brandSoft">{t("feed.more", { count: count - 1 })}</Chip> : null;
}

/** A friend's note: the note itself. */
function FeedNote({ card, activity, noteId }: CardProps & { noteId: string }) {
  const { t } = useTranslation("notes");
  const nameOf = useNameOf();
  const note = useNote(noteId);
  const deleted = useDeletedNotes().has(noteId);
  if (notRead(note))
    return (
      <NotRead query={note} compact loading={<Skeleton className="h-28 w-full rounded-card" />} />
    );
  // A note that is gone (or no longer for the viewer's eyes) simply leaves the log.
  if (!note.data || deleted) return null;
  const { actor } = activity;
  return (
    <View testID={`activity-card-${activity.id}`} className="-mx-4">
      <NoteCard note={note.data} />
      {card.count > 1 && actor && (
        <Pressable
          testID={`activity-more-${activity.id}`}
          accessibilityRole="link"
          onPress={() => router.push({ pathname: "/u/[handle]", params: { handle: actor.handle } })}
          className="min-h-11 justify-center self-start px-4 active:opacity-60"
        >
          <Text className="text-xs font-black text-brand">
            {t("feed.moreNotes", { name: nameOf({ user: actor }), count: card.count - 1 })}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/** A story, a video, a short, a live, a clip or a playlist: the picture first, then what it takes. */
function Picture({
  card,
  activity,
  tall,
  takes,
}: CardProps & { tall: boolean; takes: common.SubjectRef | undefined }) {
  const title = activityTitle(activity);
  const picture = mediaUrl(activity.imageUrl);
  const more = burstPictures(card);
  return (
    <View className="gap-2 px-3">
      {picture ? (
        <Pressable
          testID={`activity-picture-${activity.id}`}
          accessibilityRole={activity.path ? "link" : undefined}
          accessibilityLabel={title}
          disabled={!activity.path}
          onPress={() => openPath(activity.path)}
          className="w-full justify-end overflow-hidden rounded-2xl border-2 border-ink bg-surface-3"
          style={tall ? { aspectRatio: 4 / 5, maxHeight: 384 } : { aspectRatio: 16 / 9 }}
        >
          <Image
            source={picture}
            style={{ position: "absolute", inset: 0 }}
            contentFit="cover"
            recyclingKey={activity.id}
          />
          <View className="px-3 pb-2.5" style={{ paddingTop: SCRIM_FADE }}>
            <Scrim from="bottom" />
            <Text numberOfLines={2} className="text-[15px] font-black text-white">
              {title}
            </Text>
          </View>
        </Pressable>
      ) : (
        <Line activity={activity} title={title} inset={false} />
      )}
      {more.length > 0 && (
        <View className="flex-row gap-1.5">
          {more.map((item) => (
            <Pressable
              key={item.id}
              testID={`activity-thumb-${item.id}`}
              accessibilityRole={item.path ? "link" : undefined}
              accessibilityLabel={item.summary}
              disabled={!item.path}
              onPress={() => openPath(item.path)}
              className="size-14 overflow-hidden rounded-xl border-2 border-ink bg-surface-3"
            >
              <Image
                source={mediaUrl(item.imageUrl)}
                style={{ position: "absolute", inset: 0 }}
                contentFit="cover"
              />
            </Pressable>
          ))}
        </View>
      )}
      {takes && <Actions subject={{ type: takes.type, id: takes.id }} title={title} />}
    </View>
  );
}

/** Like, react, share and save right from the log, for content that takes it. */
function Actions({ subject, title }: { subject: Subject; title: string }) {
  // Unread is quiet: the buttons under a card; the card itself opens the thing they are for.
  const { data, isPending } = useEngagement(subject);
  if (!data) return isPending ? <ActionsToCome /> : null;
  const others = (
    <>
      <ShareAction subject={subject} title={title} testID="activity-share" />
      <SaveAction subject={subject} testID="activity-save" />
    </>
  );
  return data.interactionsEnabled ? (
    <ReactionBar subject={subject} testID="activity">
      {others}
    </ReactionBar>
  ) : (
    <ContentActions className="justify-end">{others}</ContentActions>
  );
}

/** One line saying what happened, the people involved, a way in. */
function Line({
  activity,
  title = activity.summary,
  inset = true,
}: {
  activity: feed.Activity;
  title?: string;
  inset?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={activity.path ? "link" : undefined}
      disabled={!activity.path}
      onPress={() => openPath(activity.path)}
      className={`${inset ? "mx-3" : ""} flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5`}
    >
      <ActivityThumb activity={activity} size={48} />
      <Text numberOfLines={2} className="min-w-0 flex-1 text-[15px] font-bold text-ink">
        {title}
      </Text>
      {activity.withUsers.length > 0 && (
        <View testID={`activity-with-${activity.id}`} className="flex-row">
          {activity.withUsers.slice(0, 3).map((user, index) => (
            <View key={user.id} style={{ marginLeft: index === 0 ? 0 : -8 }}>
              <UserFace user={user} size="xs" link={false} outlined />
            </View>
          ))}
        </View>
      )}
      {activity.path ? <ChevronRight size={18} color={colors["ink-faint"]} /> : null}
    </Pressable>
  );
}
