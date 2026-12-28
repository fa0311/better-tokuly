import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { feedKeys, kindEmoji } from "@tokuly/core/feed";
import { lightFormat } from "date-fns";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import type { TFunction } from "i18next";
import { ChevronLeft, ChevronRight, Download, Share2 } from "lucide-react-native";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, type ScrollViewInstance, Share, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName } from "#/components/identity";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { type PictureHandle, pictureFile } from "#/components/picture-file";
import { toast } from "#/components/toast";
import { openPath } from "#/features/history/open";
import { useLiveliness } from "#/features/settings/preferences";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useLayout } from "#/lib/layout";
import { sticker, useTheme } from "#/lib/theme";
import {
  anchorDate,
  isCurrent,
  type Period,
  parsePeriod,
  periodParam,
  shift,
  toKind,
} from "./period";
import { RECAP_SIZE, RecapPicture } from "./picture";

/** The recap of the month or the year that starts on `anchor` (`YYYY-MM-DD`). */
function useRecap(period: feed.RecapPeriod, anchor: string) {
  return useQuery({
    queryKey: feedKeys.recap(period, anchor),
    queryFn: async () =>
      (await api().service(feed.RecapService).getRecap({ period, anchorDate: anchor })).recap,
    staleTime: 5 * 60_000,
  });
}

/**
 * `/recap`: "your month, your year on Tokuly" — the numbers of the viewer's own log as cards to
 * swipe through, ending in a picture to share, as on the web. The period is the route's `p`
 * (`2026-10`, `2026`; this month without it), so the "your recap is ready" notice opens its month.
 */
export function RecapScreen({ p }: { p?: string }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const period = parsePeriod(p);
  const recap = useRecap(period.period, anchorDate(period));
  const go = (next: Period) => router.setParams({ p: periodParam(next) });

  return (
    <Page testID="recap" refresh={() => recap.refetch()}>
      <View className="flex-row items-center gap-2">
        <ChoiceChips<"month" | "year">
          label={t("common:choose.period")}
          testID="recap-kind"
          value={period.month ? "month" : "year"}
          onChange={(kind) => go(toKind(period, kind))}
          options={[
            { value: "month", label: t("recap.month") },
            { value: "year", label: t("recap.year") },
          ]}
        />
        {/* The rail is as wide as its two words; the steps sit at the other end. */}
        <View className="flex-1" />
        <IconButton
          testID="recap-previous"
          label={t("recap.previous")}
          icon={<ChevronLeft size={22} color={colors.ink} />}
          onPress={() => go(shift(period, -1))}
        />
        <IconButton
          testID="recap-next"
          label={t("recap.next")}
          icon={<ChevronRight size={22} color={colors.ink} />}
          disabled={isCurrent(period)}
          onPress={() => go(shift(period, 1))}
        />
      </View>

      {notRead(recap) || !recap.data ? (
        <NotRead
          query={recap}
          testID="recap-failed"
          namespace="notes"
          loading={
            <View testID="recap-loading">
              <Skeleton className="aspect-[4/5] w-full max-w-md self-center rounded-[32px]" />
            </View>
          }
        />
      ) : recap.data.activityCount === 0 ? (
        <View testID="recap-empty">
          <EmptyState
            emoji="🌱"
            title={t("recap.empty", { title: recap.data.title })}
            body={t("recap.emptyBody")}
            action={
              <Button testID="recap-to-notes" onPress={() => openPath("/notes")}>
                {t("recap.toNotes")}
              </Button>
            }
          />
        </View>
      ) : (
        <RecapCards key={`${recap.data.startDate}:${recap.data.period}`} recap={recap.data} />
      )}
    </Page>
  );
}

/** Ink on the bright papers, whatever the theme. */
const INK = "#17122b";

/** A card's paper and the colour of what is written on it. */
type Tint = { paper: string; ink: "fixed" | "white" | "on-brand" | "ink" };
const BRAND: Tint = { paper: "bg-brand", ink: "on-brand" };
const SURFACE: Tint = { paper: "bg-surface", ink: "ink" };
const SUN: Tint = { paper: "bg-sun", ink: "fixed" };
const SKY: Tint = { paper: "bg-sky", ink: "fixed" };
const MINT: Tint = { paper: "bg-mint", ink: "fixed" };
const TINTS: Tint[] = [
  { paper: "bg-lime", ink: "fixed" },
  SUN,
  SKY,
  { paper: "bg-pink", ink: "white" },
  MINT,
  { paper: "bg-coral", ink: "white" },
];

interface Slide {
  key: string;
  tint: Tint;
  /** `color` is the card's ink; `active` is true once the card is the one on screen. */
  render(active: boolean, color: string): ReactNode;
}

const HIGHLIGHT_EMOJI: Partial<Record<feed.RecapHighlightType, string>> = {
  [feed.RecapHighlightType.TOTAL_ACTIVITY]: "📚",
  [feed.RecapHighlightType.TOP_KIND]: "🏆",
  [feed.RecapHighlightType.MOST_BUMPED_FRIEND]: "👊",
  [feed.RecapHighlightType.NEW_FRIENDS]: "🤝",
  [feed.RecapHighlightType.PLACES]: "📍",
  [feed.RecapHighlightType.REGIONS]: "🗺️",
  [feed.RecapHighlightType.BUSIEST_DAY]: "🔥",
};

function buildSlides(recap: feed.Recap, t: TFunction<"notes">): Slide[] {
  const slides: Slide[] = [
    {
      key: "intro",
      tint: BRAND,
      render: (active, color) => (
        <>
          <Text className="text-sm font-black opacity-80" style={{ color }}>
            {recap.startDate.replaceAll("-", "/")} – {recap.endDate.replaceAll("-", "/")}
          </Text>
          <Text className="mt-1 text-center text-[26px] font-black leading-8" style={{ color }}>
            {recap.title}
          </Text>
          <BigNumber
            value={recap.activityCount}
            active={active}
            caption={t("recap.activities")}
            color={color}
          />
          <Text className="text-center text-lg font-black" style={{ color }}>
            {t("recap.activeDays", { count: recap.activeDayCount })}
          </Text>
          {!recap.complete && (
            <View className="mt-4 rounded-full bg-black/15 px-3 py-1">
              <Text className="text-xs font-black" style={{ color }}>
                {t("recap.soFar")}
              </Text>
            </View>
          )}
        </>
      ),
    },
  ];
  recap.highlights.slice(0, 5).forEach((highlight, index) => {
    slides.push({
      key: `highlight:${index}`,
      tint: TINTS[index % TINTS.length] ?? SUN,
      render: (active, color) => (
        <>
          <Text className="text-6xl leading-[72px]">{HIGHLIGHT_EMOJI[highlight.type] ?? "✨"}</Text>
          {highlight.value > 0 && (
            <BigNumber value={highlight.value} active={active} color={color} />
          )}
          <Text className="text-center text-2xl font-black leading-8" style={{ color }}>
            {highlight.text}
          </Text>
        </>
      ),
    });
  });
  if (recap.kinds.length > 0) {
    const most = Math.max(...recap.kinds.map((kind) => kind.count));
    slides.push({
      key: "kinds",
      tint: SURFACE,
      render: () => (
        <>
          <Text className="text-xl font-black text-ink">{t("recap.kinds")}</Text>
          <View className="mt-3 w-full gap-2.5">
            {recap.kinds.slice(0, 6).map((kind) => (
              <View key={kind.kind}>
                <View className="flex-row items-center justify-between gap-2">
                  <Text numberOfLines={1} className="shrink text-sm font-black text-ink">
                    {kindEmoji(kind.kind)} {kind.label}
                  </Text>
                  <Text className="text-sm font-black text-ink">{kind.count}</Text>
                </View>
                <View className="mt-1 h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-2">
                  <View
                    className="h-full bg-brand"
                    style={{ width: `${Math.max(6, (kind.count / most) * 100)}%` }}
                  />
                </View>
              </View>
            ))}
          </View>
        </>
      ),
    });
  }
  if (recap.bumpCount > 0 || recap.newFriendCount > 0) {
    slides.push({
      key: "friends",
      tint: SKY,
      render: (active, color) => (
        <>
          <Text className="text-xl font-black" style={{ color }}>
            {t("recap.friends")}
          </Text>
          {recap.mostBumpedFriend?.user && (
            <View className="mt-3 w-full flex-row items-center gap-3 rounded-2xl border-2 border-ink bg-white/70 p-3">
              <UserFace user={recap.mostBumpedFriend.user} size="lg" outlined />
              <View className="shrink">
                <Text className="text-xs font-black" style={{ color }}>
                  {t("recap.mostBumped")}
                </Text>
                <UserName
                  user={recap.mostBumpedFriend.user}
                  size="lg"
                  className="font-black"
                  color={color}
                />
                <Text className="text-sm font-bold" style={{ color }}>
                  {t("recap.bumpTimes", { count: recap.mostBumpedFriend.count })}
                </Text>
              </View>
            </View>
          )}
          {recap.bumpCount > 0 && (
            <BigNumber
              value={recap.bumpCount}
              active={active}
              caption={t("recap.bumps")}
              color={color}
            />
          )}
          {recap.newFriendCount > 0 && (
            <View className="mt-2 items-center">
              <Text className="font-black" style={{ color }}>
                {t("recap.newFriends", { count: recap.newFriendCount })}
              </Text>
              <View className="mt-2 flex-row flex-wrap justify-center gap-1.5">
                {recap.newFriends.map((friend) => (
                  <UserFace key={friend.id} user={friend} size="sm" outlined />
                ))}
              </View>
            </View>
          )}
        </>
      ),
    });
  }
  if (recap.placeCount > 0 || recap.regionCount > 0) {
    slides.push({
      key: "places",
      tint: MINT,
      render: (active, color) => (
        <>
          <Text className="text-5xl leading-[60px]">🗺️</Text>
          <BigNumber
            value={recap.placeCount || recap.areaCount}
            active={active}
            caption={recap.placeCount ? t("recap.places") : t("recap.areas")}
            color={color}
          />
          <View className="mt-1 flex-row flex-wrap justify-center gap-1.5">
            {[...recap.regionNames, ...recap.placeNames].slice(0, 10).map((name) => (
              <View
                key={name}
                className="rounded-full border-2 border-ink bg-white/70 px-2.5 py-0.5"
              >
                <Text className="text-sm font-black" style={{ color }}>
                  {name}
                </Text>
              </View>
            ))}
          </View>
        </>
      ),
    });
  }
  if (recap.days.length > 0)
    slides.push({ key: "days", tint: SURFACE, render: () => <Heat recap={recap} /> });
  slides.push({
    key: "share",
    tint: SUN,
    render: (_active, color) => <ShareSlide recap={recap} color={color} />,
  });
  return slides;
}

/**
 * Counts up to `value` once `active`; at once when the system asks for less motion. (The web's
 * time follows its ドパガキ度, a setting the app does not have yet.)
 */
function useCountUp(value: number, active: boolean): number {
  const duration = 900 * useLiveliness();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (duration <= 0 || value <= 0) {
      setShown(value);
      return;
    }
    const started = Date.now();
    let frame = requestAnimationFrame(function step() {
      const progress = Math.min(1, (Date.now() - started) / duration);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, active, duration]);
  return shown;
}

function BigNumber({
  value,
  active,
  caption,
  color,
}: {
  value: number;
  active: boolean;
  caption?: string;
  color: string;
}) {
  const shown = useCountUp(value, active);
  return (
    <View className="my-2 items-center" accessible accessibilityLabel={`${value} ${caption ?? ""}`}>
      <Text
        className="text-7xl font-black leading-[80px]"
        style={{ color, fontVariant: ["tabular-nums"] }}
      >
        {shown.toLocaleString()}
      </Text>
      {caption && (
        <Text className="mt-1 text-lg font-black" style={{ color }}>
          {caption}
        </Text>
      )}
    </View>
  );
}

/** One square per day of the period, darker the more happened: where the busy days were. */
function Heat({ recap }: { recap: feed.Recap }) {
  const { t, i18n } = useTranslation("notes");
  const counts = new Map(recap.days.map((day) => [day.date, day.count]));
  const most = Math.max(1, ...recap.days.map((day) => day.count));
  const isYear = recap.period === feed.RecapPeriod.YEAR;
  const columns = isYear ? 26 : 7;
  const cells: { date: string; count: number }[] = [];
  const end = new Date(`${recap.endDate}T00:00:00`);
  for (
    const day = new Date(`${recap.startDate}T00:00:00`);
    day <= end;
    day.setDate(day.getDate() + 1)
  ) {
    const date = lightFormat(day, "yyyy-MM-dd");
    cells.push({ date, count: counts.get(date) ?? 0 });
  }
  // A month starts on its weekday, like a calendar; a year is a plain strip.
  const offset = isYear ? 0 : new Date(`${recap.startDate}T00:00:00`).getDay();
  const busiest = recap.busiestDay;
  const width = `${100 / columns}%` as const;

  return (
    <>
      <Text className="text-xl font-black text-ink">{t("recap.calendar")}</Text>
      <View
        testID="recap-calendar"
        className="mt-3 w-full flex-row flex-wrap"
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("recap.calendarLabel", { count: recap.activeDayCount })}
      >
        {Array.from({ length: offset }, (_, index) => (
          <View key={`pad:${index}`} style={{ width }} />
        ))}
        {cells.map((cell) => (
          <View key={cell.date} style={{ width, padding: isYear ? 1 : 2 }}>
            <View
              className={`aspect-square items-center justify-center ${isYear ? "rounded-[3px]" : "rounded-lg"} ${cell.count === 0 ? "bg-surface-2" : "bg-brand"}`}
              style={cell.count > 0 ? { opacity: 0.35 + 0.65 * (cell.count / most) } : undefined}
            >
              {!isYear && (
                <Text
                  className={`text-[11px] font-black ${cell.count === 0 ? "text-ink-faint" : "text-on-brand"}`}
                >
                  {Number(cell.date.slice(-2))}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
      {busiest && (
        <Text className="mt-3 text-center text-sm font-black text-ink">
          {t("recap.busiest", {
            date: new Date(`${busiest.date}T00:00:00`).toLocaleDateString(i18n.language, {
              month: "long",
              day: "numeric",
            }),
            count: busiest.count,
          })}
        </Text>
      )}
    </>
  );
}

/** The last card: send the recap out as text, or as a picture, through the system's share sheet. */
function ShareSlide({ recap, color }: { recap: feed.Recap; color: string }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const picture = useRef<PictureHandle>(null);
  const [rendering, setRendering] = useState(false);
  const text = [
    recap.title,
    ...recap.highlights.slice(0, 3).map((highlight) => highlight.text),
    "#Tokuly",
  ].join("\n");

  const sharePicture = async () => {
    if (!picture.current) return;
    setRendering(true);
    try {
      const uri = await pictureFile(
        picture.current,
        `tokuly-recap-${recap.startDate.slice(0, recap.period === feed.RecapPeriod.YEAR ? 4 : 7)}.png`,
        RECAP_SIZE,
      );
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: recap.title });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setRendering(false);
    }
  };

  return (
    <>
      <Text className="text-6xl leading-[72px]">🎉</Text>
      <Text className="mt-2 text-center text-2xl font-black leading-8" style={{ color }}>
        {t("recap.shareTitle")}
      </Text>
      <Text className="mt-1 text-center text-sm font-bold opacity-80" style={{ color }}>
        {t("recap.shareBody")}
      </Text>
      <View className="mt-4 w-full gap-2">
        <Button
          testID="recap-share"
          variant="secondary"
          block
          icon={<Share2 size={16} color={colors.ink} />}
          onPress={() => void Share.share({ title: recap.title, message: text }).catch(() => {})}
        >
          {t("recap.share")}
        </Button>
        <Button
          testID="recap-picture"
          block
          icon={<Download size={16} color={colors["on-brand"]} />}
          loading={rendering}
          onPress={() => void sharePicture()}
        >
          {t("recap.savePicture")}
        </Button>
      </View>
      <View pointerEvents="none" className="absolute left-0 top-0 opacity-0">
        <RecapPicture
          ref={picture}
          recap={recap}
          labels={{
            activities: t("recap.activities"),
            activeDays: t("recap.activeDaysShort"),
            bumps: t("recap.bumps"),
            newFriends: t("recap.newFriendsShort"),
          }}
        />
      </View>
    </>
  );
}

/** The cards side by side: a swipe goes to the next, a dot to its card. */
function RecapCards({ recap }: { recap: feed.Recap }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const strip = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const slides = buildSlides(recap, t);
  const wide = useLayout().widthClass !== "compact";
  const go = (to: number, animated = true) => strip.current?.scrollTo({ x: to * width, animated });
  // The card on screen stays the same when the window, and the card with it, gets another width.
  const at = useRef(index);
  at.current = index;
  useLayoutEffect(() => {
    if (width > 0) strip.current?.scrollTo({ x: at.current * width, animated: false });
  }, [width]);
  const inkOf = (tint: Tint) =>
    tint.ink === "fixed"
      ? INK
      : tint.ink === "white"
        ? "#ffffff"
        : tint.ink === "on-brand"
          ? colors["on-brand"]
          : colors.ink;

  return (
    <View testID="recap-cards">
      <View
        className="w-full max-w-md self-center"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        <ScrollView
          ref={strip}
          testID="recap-strip"
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          accessibilityLabel={t("recap.cardOf", { index: index + 1, count: slides.length })}
          scrollEventThrottle={16}
          onScroll={(event) => {
            const current = Math.round(event.nativeEvent.contentOffset.x / Math.max(1, width));
            if (current !== index && current >= 0 && current < slides.length) setIndex(current);
          }}
        >
          {slides.map((slide, position) => (
            <View
              key={slide.key}
              style={{ width }}
              className="px-1 pb-2.5 pt-1"
              accessibilityElementsHidden={position !== index}
              importantForAccessibility={position === index ? "auto" : "no-hide-descendants"}
            >
              <View
                testID={`recap-card-${slide.key}`}
                className={`aspect-[4/5] items-center justify-center gap-1 overflow-hidden rounded-[32px] p-6 ${slide.tint.paper}`}
                style={sticker(colors)}
              >
                {slide.render(position === index, inkOf(slide.tint))}
              </View>
            </View>
          ))}
        </ScrollView>
        {wide && index > 0 && (
          <View className="absolute top-0 bottom-0 -left-4 justify-center" pointerEvents="box-none">
            <IconButton
              testID="recap-card-previous"
              label={t("recap.previousCard")}
              icon={<ChevronLeft size={22} color={colors.ink} />}
              onPress={() => go(index - 1)}
            />
          </View>
        )}
        {wide && index < slides.length - 1 && (
          <View
            className="absolute top-0 -right-4 bottom-0 justify-center"
            pointerEvents="box-none"
          >
            <IconButton
              testID="recap-card-next"
              label={t("recap.nextCard")}
              icon={<ChevronRight size={22} color={colors.ink} />}
              onPress={() => go(index + 1)}
            />
          </View>
        )}
      </View>
      <View className="mt-3 flex-row justify-center gap-1.5">
        {slides.map((slide, position) => (
          <Pressable
            key={slide.key}
            testID={`recap-dot-${position}`}
            accessibilityRole="button"
            accessibilityLabel={t("recap.cardOf", { index: position + 1, count: slides.length })}
            accessibilityState={{ selected: position === index }}
            hitSlop={{ top: 16, bottom: 16, left: 4, right: 4 }}
            onPress={() => go(position)}
            className={`h-2.5 rounded-full border-2 border-ink ${position === index ? "w-6 bg-brand" : "w-2.5 bg-surface"}`}
          />
        ))}
      </View>
    </View>
  );
}
