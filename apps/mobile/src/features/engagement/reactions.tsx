import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery } from "@tanstack/react-query";
import { engagement, isApiError, toMillis } from "@tokuly/api";
import { type CatalogEmoji, findEmoji } from "@tokuly/core/emoji";
import {
  compactCount,
  type Engagement,
  emojiReaction,
  engagementKeys,
  isCustomEmoji,
  type ReactionPicture,
  type Subject,
  sameReaction,
  toPicture,
} from "@tokuly/core/engagement";
import { compactAge } from "@tokuly/core/format";
import { SmilePlus, UsersRound } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { UserRow } from "#/components/identity";
import { loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { useCatalog } from "#/features/emoji/catalog";
import { recordEmojiUse } from "#/features/emoji/data";
import { EmojiImage } from "#/features/emoji/emoji-image";
import { type EmojiOffer, EmojiPicker } from "#/features/emoji/picker";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { useTheme } from "#/lib/theme";
import { ActionButton, ContentActions, LikeAction } from "./content-actions";
import { reactionClient, useEngagement, useReactionChange } from "./data";
import { useSubjectLive } from "./live";

/** Chips beyond this many are folded into the "who reacted" button. */
const VISIBLE_CHIPS = 8;
/** How much of the window's height a sheet with a list takes. */
const SHEET_HEIGHT = 0.6;

/** The picture the server described, in the shape the emoji feature draws. */
function asCatalogEmoji(picture: ReactionPicture): CatalogEmoji {
  const stills =
    picture.stills.length > 0
      ? picture.stills
      : picture.staticUrl
        ? [{ size: Number.MAX_SAFE_INTEGER, url: picture.staticUrl }]
        : [];
  return {
    id: picture.name,
    name: picture.name,
    url: picture.url,
    stills,
    ratio: picture.ratio,
    animated: picture.animated,
    category: "",
    aliases: [],
    sensitive: picture.sensitive,
    localOnly: false,
    addedAt: 0,
  };
}

/** How an emoji of a reaction is read out: the shortcode for a custom one. */
export function reactionLabel(emoji: string, custom?: ReactionPicture): string {
  return custom ? `:${custom.name}:` : emoji;
}

/**
 * One emoji of a reaction, as the web's `ReactionEmoji`: a custom one drawn
 * from what the server sent; one that left the catalogue as its shortcode,
 * struck through; before the server described it (just picked) the
 * catalogue draws it.
 */
export function ReactionEmoji({
  emoji,
  custom,
  size = 20,
}: {
  emoji: string;
  custom?: ReactionPicture;
  size?: number;
}) {
  const catalog = useCatalog();
  if (custom && !custom.available)
    return <Text className="text-xs font-bold text-ink-faint line-through">:{custom.name}:</Text>;
  const entry = custom
    ? asCatalogEmoji(custom)
    : isCustomEmoji(emoji)
      ? findEmoji(catalog, emoji)
      : undefined;
  if (entry) return <EmojiImage entry={entry} size={size} />;
  if (isCustomEmoji(emoji))
    return <Text className="text-xs font-bold text-ink-faint">{emoji}</Text>;
  return (
    <Text style={{ fontSize: size * 0.9, lineHeight: size * 1.15 }} className="text-ink">
      {emoji}
    </Text>
  );
}

/** What a subject's rules let the viewer react with now (`only`: a subject full of different emoji). */
export function reactionOffer(data: Engagement | null | undefined): EmojiOffer {
  const full = Boolean(data && data.distinctEmoji >= data.rules.maxDistinctEmoji);
  return {
    custom: data?.rules.customEmoji ?? true,
    hideSensitive: !data?.rules.sensitiveEmoji,
    only: full
      ? data?.emojiCounts
          .filter((entry) => entry.custom?.available !== false)
          .map((entry) => entry.emoji)
      : undefined,
  };
}

const given = (data: Engagement | null | undefined, emoji: string) =>
  data?.viewerReactions.some((reaction) => sameReaction(reaction, emojiReaction(emoji))) ?? false;

/** The emoji the viewer reacted to a subject with. */
const givenEmoji = (data: Engagement | null | undefined): string[] =>
  (data?.viewerReactions ?? [])
    .filter((reaction) => reaction.kind === engagement.ReactionKind.EMOJI)
    .map((reaction) => reaction.emoji);

/**
 * Reacting to a subject (a note, a comment, a story, any subject with emoji
 * reactions): the app's one reaction row (`QuickReactions`: the viewer's
 * deck in one tap, the ones they gave lit) in a sheet, and "more" for the
 * whole picker, which has everything the web's has. Only what the subject's
 * rules take is offered; a tap on one the viewer gave takes it back.
 */
export function ReactionSheet({
  subject,
  visible,
  onClose,
}: {
  subject: Subject;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("engagement");
  const { data, isPending } = useEngagement(subject, visible);
  const change = useReactionChange(subject);
  const [more, setMore] = useState(false);
  const offer = reactionOffer(data);
  const selected = givenEmoji(data);
  const toggle = (emoji: string) => {
    const reaction = emojiReaction(emoji);
    void change(given(data, emoji) ? { remove: reaction } : { add: reaction });
  };

  return (
    <>
      <Sheet visible={visible && !more} onClose={onClose} testID="reaction-sheet">
        <Text className="px-4 pb-3 text-center font-black text-ink-soft">{t("reactions.add")}</Text>
        <QuickReactions
          offer={isPending ? undefined : offer}
          selected={selected}
          disabled={data ? !data.interactionsEnabled : false}
          onPick={(emoji) => {
            recordEmojiUse([emoji]);
            onClose();
            toggle(emoji);
          }}
          onMore={() => setMore(true)}
        />
      </Sheet>
      <EmojiPicker
        visible={visible && more}
        once
        title={t("reactions.add")}
        {...offer}
        selected={selected}
        onPick={toggle}
        onClose={() => {
          setMore(false);
          onClose();
        }}
      />
    </>
  );
}

/** The "add a reaction" button of a `ContentActions` row, where the subject takes emoji: it opens `ReactionSheet`. */
export function ReactAction({ subject, testID }: { subject: Subject; testID?: string }) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject);
  const [open, setOpen] = useState(false);
  if (data?.rules.emoji === false) return null;
  return (
    <>
      <ActionButton
        icon={SmilePlus}
        label={t("reactions.add")}
        disabled={data ? !data.interactionsEnabled : false}
        onPress={() => setOpen(true)}
        testID={testID}
      />
      {open && <ReactionSheet subject={subject} visible onClose={() => setOpen(false)} />}
    </>
  );
}

/**
 * The reactions of a subject in one row, as the web's `ReactionBar`: the
 * like, the emoji people reacted with, and adding one, its counts live.
 * Nothing for a subject the viewer cannot see. In a list that draws other rows in the same view
 * give it the subject's ID as its `key`, or an open sheet moves to another
 * subject.
 */
export function ReactionBar({
  subject,
  like = true,
  testID,
}: {
  subject: Subject;
  like?: boolean;
  testID: string;
}) {
  const { data } = useEngagement(subject);
  useSubjectLive(subject);
  if (data === null) return null;
  return (
    <ContentActions className="flex-1">
      {like && <LikeAction subject={subject} testID={`${testID}-like`} />}
      <ReactionChips subject={subject} />
      <ReactAction subject={subject} testID={`${testID}-react`} />
    </ContentActions>
  );
}

/**
 * The emoji people reacted with, most used first, each with its count, as
 * the web's `ReactionChips`. A tap joins in (or takes the viewer's own
 * back); one that was taken down can only be taken back. Renders nothing
 * while nobody reacted.
 */
export function ReactionChips({ subject }: { subject: Subject }) {
  const { t, i18n } = useTranslation("engagement");
  const { colors } = useTheme();
  const { data } = useEngagement(subject);
  const change = useReactionChange(subject);
  const [listOpen, setListOpen] = useState(false);
  if (!data || data.emojiCounts.length === 0) return null;
  const shown = data.emojiCounts.slice(0, VISIBLE_CHIPS);
  const hidden = data.emojiTotal > shown.reduce((sum, entry) => sum + entry.count, 0);
  return (
    <View testID="reaction-chips" className="flex-row flex-wrap items-center gap-1.5 pb-1">
      {shown.map((entry) => {
        const held = given(data, entry.emoji);
        const gone = entry.custom?.available === false;
        const disabled = !data.interactionsEnabled || (gone && !held);
        const reaction = emojiReaction(entry.emoji);
        return (
          <Pressable
            key={entry.emoji}
            testID={`reaction-chip-${entry.emoji}`}
            accessibilityRole="button"
            accessibilityLabel={t("reactions.chip", {
              emoji: reactionLabel(entry.emoji, entry.custom),
              count: entry.count,
            })}
            accessibilityState={{ selected: held, disabled }}
            disabled={disabled}
            onPress={() => void change(held ? { remove: reaction } : { add: reaction })}
            className={`h-8 flex-row items-center gap-1 rounded-full border-2 px-2.5 ${
              held ? "border-brand bg-brand-soft" : "border-line bg-surface"
            } ${disabled ? "opacity-60" : ""}`}
          >
            <ReactionEmoji emoji={entry.emoji} custom={entry.custom} size={18} />
            <Text className={`text-sm font-black ${held ? "text-ink" : "text-ink-soft"}`}>
              {compactCount(entry.count, i18n.language)}
            </Text>
          </Pressable>
        );
      })}
      <Pressable
        testID="reactions-who"
        accessibilityRole="button"
        accessibilityLabel={t("reactions.who")}
        onPress={() => setListOpen(true)}
        className="h-8 flex-row items-center gap-1 rounded-full px-2"
      >
        <UsersRound size={16} color={colors["ink-faint"]} />
        {hidden && <Text className="text-xs font-black text-ink-faint">{data.emojiTotal}</Text>}
      </Pressable>
      {listOpen && <ReactorsSheet subject={subject} onClose={() => setListOpen(false)} />}
    </View>
  );
}

/** Who reacted, most recent first, with a filter per emoji; who liked is only listed for the subject's owner. */
export function ReactorsSheet({ subject, onClose }: { subject: Subject; onClose(): void }) {
  const { t, i18n } = useTranslation("engagement");
  const { height } = useWindowDimensions();
  const { data } = useEngagement(subject);
  const [emoji, setEmoji] = useState("");
  const query = useInfiniteQuery({
    queryKey: engagementKeys.reactors(subject, emoji),
    queryFn: ({ pageParam }) =>
      reactionClient().listReactions({
        subject,
        kind: emoji ? engagement.ReactionKind.EMOJI : engagement.ReactionKind.UNSPECIFIED,
        emoji,
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    staleTime: 0,
  });
  const reactors = query.data?.pages.flatMap((page) => page.reactors) ?? [];
  // The server refuses the whole list (who liked) to anyone but the owner.
  const isPrivate = isApiError(query.error);
  return (
    <Sheet visible onClose={onClose} testID="reactors-sheet">
      <View className="-mx-2" style={{ height: height * SHEET_HEIGHT }}>
        <Text className="px-5 pb-2 text-lg font-black text-ink">{t("reactions.whoTitle")}</Text>
        {data && data.emojiCounts.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="grow-0"
            contentContainerClassName="gap-1.5 px-4 pb-2"
          >
            <FilterChip active={emoji === ""} onPress={() => setEmoji("")} testID="reactors-all">
              <Text
                className={`text-sm font-black ${emoji === "" ? "text-surface" : "text-ink-soft"}`}
              >
                {t("reactions.all")}
              </Text>
            </FilterChip>
            {data.emojiCounts.map((entry) => (
              <FilterChip
                key={entry.emoji}
                active={emoji === entry.emoji}
                onPress={() => setEmoji(entry.emoji)}
                testID={`reactors-${entry.emoji}`}
              >
                <ReactionEmoji emoji={entry.emoji} custom={entry.custom} size={18} />
                <Text
                  className={`text-sm font-black ${emoji === entry.emoji ? "text-surface" : "text-ink-soft"}`}
                >
                  {entry.count}
                </Text>
              </FilterChip>
            ))}
          </ScrollView>
        )}
        {query.isPending ? (
          <Spinner />
        ) : query.isLoadingError && !isPrivate ? (
          <LoadFailed
            compact
            error={query.error}
            namespace="engagement"
            retry={() => void query.refetch()}
          />
        ) : reactors.length === 0 ? (
          <EmptyState
            emoji={isPrivate ? "🙈" : "🫧"}
            title={isPrivate ? t("reactions.listPrivate") : t("reactions.nobody")}
          />
        ) : (
          <FlashList
            testID="reactors-list"
            data={reactors}
            keyExtractor={(reactor) => `${reactor.user?.id}:${reactor.reaction?.emoji ?? ""}`}
            onEndReached={() => loadMore(query)}
            ListFooterComponent={query.isFetchingNextPage ? <Spinner /> : null}
            renderItem={({ item }) => {
              const isEmoji = item.reaction?.kind === engagement.ReactionKind.EMOJI;
              const custom = toPicture(item.reaction?.custom);
              return (
                <UserRow
                  user={item.user}
                  detail={item.reactedAt ? compactAge(i18n, toMillis(item.reactedAt)) : undefined}
                  onOpen={onClose}
                >
                  <View
                    accessible
                    accessibilityLabel={
                      isEmoji
                        ? reactionLabel(item.reaction?.emoji ?? "", custom)
                        : t("reactions.like")
                    }
                  >
                    {isEmoji ? (
                      <ReactionEmoji emoji={item.reaction?.emoji ?? ""} custom={custom} size={28} />
                    ) : (
                      <Text className="text-2xl">💜</Text>
                    )}
                  </View>
                </UserRow>
              );
            }}
          />
        )}
      </View>
    </Sheet>
  );
}

function FilterChip({
  active,
  onPress,
  testID,
  children,
}: {
  active: boolean;
  onPress(): void;
  testID?: string;
  children: ReactNode;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={`h-8 flex-row items-center gap-1 rounded-full border-2 px-3 ${
        active ? "border-ink bg-ink" : "border-line"
      }`}
    >
      {children}
    </Pressable>
  );
}
