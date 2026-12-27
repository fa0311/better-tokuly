import { toMillis, type video } from "@tokuly/api";
import {
  categoryKey,
  chapterAt,
  descriptionParts,
  formatClock,
  formatCount,
} from "@tokuly/core/video";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { HashtagLink } from "#/components/named-links";
import { ownLinkIn, TextLinkCard } from "#/features/engagement/link-card";

/** A creator's free text with its web addresses (the browser) and clock times (the player) tappable. */
export function LinkedText({
  text,
  onSeek,
  className,
  numberOfLines,
}: {
  text: string;
  onSeek?(seconds: number): void;
  className?: string;
  numberOfLines?: number;
}) {
  return (
    <Text className={className} numberOfLines={numberOfLines}>
      {descriptionParts(text).map((part, index) => {
        const key = `${index}-${part.text}`;
        if (part.kind === "link")
          return (
            <Text
              key={key}
              accessibilityRole="link"
              className="font-bold text-brand"
              onPress={() => void Linking.openURL(part.url)}
            >
              {part.text}
            </Text>
          );
        if (part.kind === "time" && onSeek)
          return (
            <Text
              key={key}
              accessibilityRole="button"
              className="font-bold text-brand"
              onPress={() => onSeek(part.seconds)}
            >
              {part.text}
            </Text>
          );
        return <Text key={key}>{part.text}</Text>;
      })}
    </Text>
  );
}

/**
 * The box under the title: views and the day it went up, what the creator
 * wrote (folded until asked for), genre, game and tags.
 */
export function Description({
  item,
  onSeek,
}: {
  item: video.Video;
  onSeek(seconds: number): void;
}) {
  const { t, i18n } = useTranslation("video");
  const [open, setOpen] = useState(false);
  const summary = item.summary;
  const published = summary?.publishedAt ? new Date(toMillis(summary.publishedAt)) : undefined;
  const replaced = item.replacedAt
    ? new Date(toMillis(item.replacedAt)).toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : undefined;
  const category = summary ? categoryKey(summary.category) : undefined;
  const hasMore =
    Boolean(replaced) ||
    item.description.length > 100 ||
    item.description.split("\n").length > 2 ||
    item.tags.length > 0 ||
    Boolean(category || item.game);
  const hasCard = Boolean(item.linkPreview || ownLinkIn(item.description));
  return (
    <View className="rounded-card bg-surface-2">
      <Pressable
        testID="video-description"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={t("watch.description")}
        disabled={!hasMore}
        onPress={() => setOpen((value) => !value)}
        className="gap-2 p-4"
      >
        <Text className="text-sm font-black text-ink">
          {t("card.views", {
            count: Number(summary?.viewCount ?? 0n),
            formatted: formatCount(i18n.language, summary?.viewCount ?? 0n),
          })}
          {published
            ? `  ${published.toLocaleDateString(i18n.language, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}`
            : ""}
        </Text>
        {replaced ? (
          // What was said before the file changed may be about another video: say so, and when.
          <View testID="video-replaced" className="gap-0.5">
            <Text className="self-start rounded-md bg-surface-3 px-1.5 text-xs leading-5 font-bold text-ink">
              🔁 {t("watch.replaced", { date: replaced })}
            </Text>
            {open ? (
              <Text className="text-xs text-ink-soft">
                {t("watch.replacedHint", { date: replaced })}
              </Text>
            ) : null}
          </View>
        ) : null}
        {item.description ? (
          <LinkedText
            text={item.description}
            onSeek={onSeek}
            numberOfLines={open ? undefined : 2}
            className="text-[15px] leading-relaxed text-ink"
          />
        ) : (
          <Text className="text-ink-faint">{t("watch.noDescription")}</Text>
        )}
        {open && (category || item.game) ? (
          <View className="flex-row flex-wrap gap-2">
            {category ? <Chip text={t(category)} /> : null}
            {item.game ? <Chip text={`🎮 ${item.game}`} /> : null}
          </View>
        ) : null}
        {open && item.tags.length > 0 ? (
          <Text className="text-sm">
            {item.tags.map((tag, index) => (
              <Text key={tag}>
                {index > 0 ? "  " : ""}
                <HashtagLink tag={tag} scope="videos" />
              </Text>
            ))}
          </Text>
        ) : null}
        {hasMore ? (
          <Text className="text-sm font-black text-ink-soft">
            {open ? t("watch.showLess") : t("watch.showMore")}
          </Text>
        ) : null}
      </Pressable>
      {hasCard && (open || !hasMore) ? (
        // Beside what folds, not in it: a button in a button is out of a screen reader's reach.
        <View className="px-4 pb-4">
          <TextLinkCard text={item.description} preview={item.linkPreview} />
        </View>
      ) : null}
    </View>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <Text className="rounded-full bg-surface px-3 py-1 text-xs font-black text-ink-soft">
      {text}
    </Text>
  );
}

/** The chapters as a list that jumps to each; the one playing is marked. */
export function Chapters({
  chapters,
  time,
  onSeek,
}: {
  chapters: video.Chapter[];
  time: number;
  onSeek(seconds: number): void;
}) {
  const { t } = useTranslation("video");
  if (chapters.length === 0) return null;
  const playing = chapterAt(chapters, time);
  return (
    <View testID="video-chapters" className="gap-1">
      <Text className="px-1 text-base font-black text-ink">{t("watch.chapters")}</Text>
      {chapters.map((chapter) => {
        const current = chapter === playing;
        return (
          <Pressable
            key={chapter.startSeconds}
            testID={`chapter-${Math.round(chapter.startSeconds)}`}
            accessibilityRole="button"
            accessibilityState={{ selected: current }}
            onPress={() => onSeek(chapter.startSeconds)}
            className={`flex-row items-center gap-3 rounded-xl px-2 py-2 ${current ? "bg-surface-2" : ""}`}
          >
            <Text className="w-16 rounded-md bg-brand-soft px-1.5 py-0.5 text-center text-xs font-black text-brand-strong">
              {formatClock(chapter.startSeconds)}
            </Text>
            <Text numberOfLines={1} className="flex-1 font-bold text-ink">
              {chapter.title}
            </Text>
            {current ? (
              <Text className="text-xs font-black text-brand">{t("app.playing")}</Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
