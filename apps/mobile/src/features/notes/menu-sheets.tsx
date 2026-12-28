import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { engagement, type notes, toMillis } from "@tokuly/api";
import { engagementKeys } from "@tokuly/core/engagement";
import { type Audience, noteAudience, notesKeys, sameAudience } from "@tokuly/core/notes";
import { formatterLocale } from "@tokuly/i18n/language";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { engagementClient, useEngagement } from "#/features/engagement/data";
import { noteSubject, useSetVisibility } from "./actions";
import { AudienceSheet } from "./audience-sheet";
import { noteClient } from "./data";

/** How much of the window's height a sheet with a list takes. */
const SHEET_HEIGHT = 0.6;

/** Who liked or renoted a note, most recent first. */
export function PeopleSheet({
  kind,
  noteId,
  onClose,
}: {
  kind: "likers" | "renoters";
  noteId: string;
  onClose(): void;
}) {
  const { t } = useTranslation("notes");
  const { height } = useWindowDimensions();
  const query = useInfiniteQuery({
    queryKey: kind === "likers" ? notesKeys.likers(noteId) : notesKeys.renoters(noteId),
    queryFn: async ({ pageParam }) => {
      const page = { cursor: pageParam, limit: 30 };
      const response =
        kind === "likers"
          ? await noteClient().listNoteLikers({ noteId, page })
          : await noteClient().listNoteRenoters({ noteId, page });
      return { users: response.users, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor || undefined,
    staleTime: 0,
  });
  const users = query.data?.pages.flatMap((page) => page.users) ?? [];
  return (
    <Sheet visible onClose={onClose} testID={`note-${kind}`}>
      <View className="-mx-2" style={{ height: height * SHEET_HEIGHT }}>
        <Text className="px-5 pb-2 text-lg font-black text-ink">{t(`people.${kind}`)}</Text>
        {notRead(query) ? (
          <NotRead query={query} loading={<Spinner />} compact namespace="notes" />
        ) : users.length === 0 ? (
          <EmptyState emoji="🫧" title={t("people.empty")} />
        ) : (
          <FlashList
            testID={`note-${kind}-list`}
            data={users}
            keyExtractor={(user) => user.id}
            onEndReached={() =>
              query.hasNextPage && !query.isFetchingNextPage && void query.fetchNextPage()
            }
            ListFooterComponent={query.isFetchingNextPage ? <Spinner /> : null}
            renderItem={({ item }) => <UserRow user={item} onOpen={onClose} />}
          />
        )}
      </View>
    </Sheet>
  );
}

/**
 * Changes who may see one of the viewer's notes: the audiences of the
 * composer, applied only with the button (nothing changes by choosing).
 */
export function VisibilitySheet({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t } = useTranslation("notes");
  const setVisibility = useSetVisibility();
  const [value, setValue] = useState<Audience>(() => noteAudience(note));
  const [saving, setSaving] = useState(false);
  return (
    <AudienceSheet
      value={value}
      title={t("visibility.changeTitle")}
      hint={note.replyTo ? t("visibility.replyHint") : undefined}
      onChange={(audience) => !saving && setValue(audience)}
      onClose={onClose}
      footer={
        <Button
          testID="note-visibility-save"
          block
          disabled={sameAudience(value, noteAudience(note))}
          loading={saving}
          onPress={async () => {
            setSaving(true);
            const changed = await setVisibility(note, value);
            setSaving(false);
            if (changed) onClose();
          }}
        >
          {t("visibility.save")}
        </Button>
      }
    />
  );
}

const SHARE_TARGET_KEYS: Partial<Record<engagement.ShareTarget, string>> = {
  [engagement.ShareTarget.LINK_COPY]: "linkCopy",
  [engagement.ShareTarget.CHAT]: "chat",
  [engagement.ShareTarget.EXTERNAL]: "external",
  [engagement.ShareTarget.NOTE]: "note",
  [engagement.ShareTarget.COMMUNITY]: "community",
  [engagement.ShareTarget.STORY]: "story",
};

/**
 * The numbers of one of the viewer's own notes: views, likes, renotes,
 * quotes, replies, reactions, saves, collections and shares, how it was seen hour
 * by hour, and where it was shared to.
 */
export function StatsSheet({ note, onClose }: { note: notes.Note; onClose(): void }) {
  const { t, i18n } = useTranslation("notes");
  const subject = noteSubject(note.id);
  const engagementRead = useEngagement(subject);
  const { data } = engagementRead;
  const shares = useQuery({
    queryKey: engagementKeys.shareStats(subject),
    queryFn: () => engagementClient().getShareStats({ subject }),
  });
  // Unread is quiet: `Analytics` below reads the same and says so.
  const analytics = useNoteAnalytics(note.id);
  const counters = note.counters;
  const number = (value: bigint | number) => Number(value).toLocaleString(i18n.language);
  /** A dash until the read a number comes from has brought it, never a nought. */
  const known = (value: bigint | number | undefined) => (value === undefined ? "–" : number(value));
  const stats: [key: string, label: string, value: bigint | number | undefined][] = [
    [
      "views",
      t("stats.views", { count: Number(counters?.viewCount ?? 0) }),
      counters?.viewCount ?? 0,
    ],
    ["likes", t("stats.likes", { count: counters?.likeCount ?? 0 }), counters?.likeCount ?? 0],
    [
      "renotes",
      t("stats.renotes", { count: counters?.renoteCount ?? 0 }),
      counters?.renoteCount ?? 0,
    ],
    ["quotes", t("stats.quotes", { count: counters?.quoteCount ?? 0 }), counters?.quoteCount ?? 0],
    ["replies", t("stats.replies"), counters?.replyCount ?? 0],
    ["reactions", t("stats.reactions"), data?.emojiTotal],
    ["saves", t("stats.saves"), data?.bookmarkCount],
    ["collections", t("stats.collections"), analytics.data?.collectionCount],
    ["shares", t("stats.shares"), shares.data?.shareCount ?? data?.shareCount],
  ];
  return (
    <Sheet visible onClose={onClose} testID="note-stats">
      <View className="flex-shrink gap-3 px-2 pt-1">
        <Text className="text-center text-base font-black text-ink">{t("stats.title")}</Text>
        <ScrollView contentContainerClassName="gap-4 pb-4">
          <View className="flex-row flex-wrap gap-2">
            {stats.map(([key, label, value]) => (
              <View
                key={key}
                testID={`note-stat-${key}`}
                accessible
                accessibilityLabel={`${label} ${known(value)}`}
                className="min-w-[30%] flex-1 rounded-2xl bg-surface-2 px-3 py-2.5"
              >
                <Text className="text-xs font-bold text-ink-faint">{label}</Text>
                <Text className="text-xl font-black text-ink">{known(value)}</Text>
              </View>
            ))}
          </View>
          {(engagementRead.isLoadingError || shares.isLoadingError) && (
            <NotRead query={[engagementRead, shares]} compact />
          )}
          <Analytics noteId={note.id} />
          {shares.data && shares.data.targets.length > 0 && (
            <View className="gap-1.5" testID="note-share-breakdown">
              <Text className="text-sm font-black text-ink-soft">{t("stats.shareBreakdown")}</Text>
              {shares.data.targets.map((entry) => (
                <View
                  key={entry.target}
                  className="flex-row items-center justify-between rounded-xl bg-surface-2 px-3 py-2"
                >
                  <Text className="text-sm font-bold text-ink">
                    {t(`stats.targets.${SHARE_TARGET_KEYS[entry.target] ?? "other"}`)}
                  </Text>
                  <Text className="text-sm font-bold text-ink">{number(entry.count)}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Sheet>
  );
}

const useNoteAnalytics = (noteId: string) =>
  useQuery({
    queryKey: notesKeys.analytics(noteId),
    queryFn: () => noteClient().getNoteAnalytics({ noteId }),
  });

/** Impressions by hour over the last two days, and the engagement rate. Author only. */
function Analytics({ noteId }: { noteId: string }) {
  const { t, i18n } = useTranslation("notes");
  const query = useNoteAnalytics(noteId);
  if (notRead(query)) return <NotRead query={query} compact loading={null} />;
  const data = query.data;
  const hours = data.impressionsByHour;
  const highest = Math.max(1, ...hours.map((hour) => Number(hour.count)));
  const time = new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
    month: "short",
    day: "numeric",
    hour: "2-digit",
  });
  return (
    <View testID="note-analytics" className="gap-1">
      <Text className="text-sm font-black text-ink-soft">{t("stats.byHour")}</Text>
      <Text className="text-sm text-ink-soft">
        {t("stats.engagementRate", {
          rate: (data.engagementRate * 100).toLocaleString(i18n.language, {
            maximumFractionDigits: 1,
          }),
        })}
      </Text>
      {hours.length === 0 ? (
        <Text className="text-sm text-ink-faint">{t("stats.noImpressions")}</Text>
      ) : (
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`${t("stats.byHour")}: ${hours
            .map((hour) => `${time.format(new Date(toMillis(hour.hour)))} ${hour.count}`)
            .join(", ")}`}
          className="mt-1 h-24 flex-row items-end gap-0.5"
        >
          {hours.map((hour) => (
            <View
              key={toMillis(hour.hour)}
              className="min-w-1 flex-1 rounded-t bg-brand"
              style={{ height: `${(Number(hour.count) / highest) * 100}%` }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
