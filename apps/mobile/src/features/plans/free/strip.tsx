import type { plans } from "@tokuly/api";
import {
  freeBadge,
  freeExpiry,
  hasFreeEnded,
  isFreeRunning,
  type PlanDraft,
} from "@tokuly/core/plans";
import { router } from "expo-router";
import { Check, ChevronRight, Plus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { useNow } from "#/lib/clock";
import { sticker, useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { useAnswerFree, useFreeBoard } from "./data";
import { FreeFriendSheet } from "./friend-sheet";
import { SetFreeSheet } from "./set-free-sheet";

/** Who is free, the person's own status, and what a tap does: shared by the strip and the slim row. */
function useFreeNow() {
  const now = useNow(15_000);
  const board = useFreeBoard();
  const answer = useAnswerFree();
  const [setting, setSetting] = useState(false);
  const [opened, setOpened] = useState<{ userId: string; draft?: PlanDraft } | null>(null);
  const statuses = board.statuses.filter((status) => status.user && !hasFreeEnded(status, now));
  const mine = board.mine && !hasFreeEnded(board.mine, now) ? board.mine : undefined;
  const openedStatus = opened && statuses.find((status) => status.user?.id === opened.userId);
  const open = (status: plans.FreeStatus) => setOpened({ userId: status.user?.id ?? "" });
  return {
    now,
    board,
    statuses,
    mine,
    /** The person's own tile: says ひま, or opens what they said. */
    own: () => (mine ? router.push("/plans/free") : setSetting(true)),
    open,
    /** "あそぼ！": one tap answers, and the sheet that follows offers a chat or a plan. */
    asobo: (status: plans.FreeStatus) =>
      status.answeredByMe
        ? open(status)
        : answer.mutate(
            { status },
            {
              onSuccess: (response) =>
                response && setOpened({ userId: status.user?.id ?? "", draft: response.planDraft }),
            },
          ),
    answering: answer.isPending,
    sheets: (
      <>
        {setting && <SetFreeSheet current={mine} onClose={() => setSetting(false)} />}
        {opened && openedStatus && (
          <FreeFriendSheet
            key={opened.userId}
            status={openedStatus}
            draft={opened.draft}
            onClose={() => setOpened(null)}
          />
        )}
      </>
    ),
  };
}

/**
 * The strip where it is a guest, above the conversations: one row of one height, whatever it holds
 * and while it is read, so the list under it never moves. While nobody is free it is the way to
 * say so oneself; else pills that scroll sideways, the person's own first, then what its host has to
 * say about now (`children`), then each friend's with its "あそぼ！". The person's own is wide with
 * its hint only once nobody else is known to be in it, so it never grows small again under a finger.
 */
export function FreeRow({
  waiting = false,
  children,
}: {
  /** What the host has to say is not known yet: what stands after it is not shown before it. */
  waiting?: boolean;
  children?: ReactNode;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  // Unread is quiet: the row then offers to say ひま oneself, as it does while nobody is free.
  const free = useFreeNow();
  const { mine, statuses, now } = free;
  // One height for either state, as tall as the text the person asked for needs.
  const height = 48 * Math.max(1, useWindowDimensions().fontScale);
  const unknown = waiting || free.board.paging.isLoading;
  const quiet = !unknown && !mine && statuses.length === 0 && !children;
  const own = (
    <Pressable
      testID={mine ? "free-mine" : "free-set"}
      accessibilityRole="button"
      onPress={free.own}
      style={{ height }}
      className={`flex-row items-center gap-2 rounded-full border-2 px-4 ${
        mine ? "border-ink bg-lime" : "border-line bg-surface active:bg-surface-2"
      } ${quiet ? "flex-1" : ""}`}
    >
      <Text className="text-lg">🙌</Text>
      <Text className={`font-black ${mine ? "text-[#17122b]" : "text-ink"}`}>
        {t(mine ? "free.strip.mine" : "free.strip.set")}
      </Text>
      {quiet && (
        <>
          <Text numberOfLines={1} className="min-w-0 flex-1 text-xs font-bold text-ink-soft">
            {t("free.strip.setHint")}
          </Text>
          <Plus size={20} color={colors["ink-soft"]} />
        </>
      )}
      {mine && mine.answerCount > 0 && (
        <Chip tone="pink">{t("free.strip.answers", { count: mine.answerCount })}</Chip>
      )}
    </Pressable>
  );
  return (
    <View
      testID="free-row"
      accessibilityLabel={t("free.strip.title")}
      style={{ height: height + 8 }}
    >
      {quiet ? (
        <View className="flex-row px-4">{own}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-4"
        >
          {own}
          {!unknown && children}
          {(unknown ? [] : statuses).map((status) => (
            <View
              key={status.user?.id}
              testID={`free-friend-${status.user?.handle}`}
              style={{ height }}
              className="max-w-72 flex-row items-center gap-2 rounded-full border-2 border-line bg-surface pr-1.5 pl-2"
            >
              <Pressable
                testID={`free-open-${status.user?.handle}`}
                accessibilityRole="button"
                accessibilityLabel={t("free.friend.title", { name: nameOf(status) })}
                onPress={() => free.open(status)}
                className="h-full shrink flex-row items-center gap-2"
              >
                <UserFace user={status.user} size="sm" link={false} />
                <View className="shrink">
                  <UserName user={status.user} size="sm" link={false} />
                  <Text numberOfLines={1} className="text-[11px] font-bold text-ink-soft">
                    {freeBadge(i18n, status, zone, now)}
                  </Text>
                </View>
              </Pressable>
              <Asobo status={status} free={free} />
            </View>
          ))}
        </ScrollView>
      )}
      {free.sheets}
    </View>
  );
}

/** "あそぼ！" to a friend who is free, or that it was said. */
function Asobo({
  status,
  free,
}: {
  status: plans.FreeStatus;
  free: ReturnType<typeof useFreeNow>;
}) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  return (
    <Pressable
      testID={`free-asobo-${status.user?.handle}`}
      accessibilityRole="button"
      hitSlop={6}
      disabled={free.answering}
      onPress={() => free.asobo(status)}
      className={`flex-row items-center gap-1 rounded-full px-3 py-1.5 ${status.answeredByMe ? "bg-surface-2" : "bg-brand"}`}
    >
      {status.answeredByMe && <Check size={14} color={colors["ink-soft"]} />}
      <Text
        className={`text-xs font-black ${status.answeredByMe ? "text-ink-soft" : "text-on-brand"}`}
      >
        {status.answeredByMe ? t("free.asoboSent") : t("free.asobo")}
      </Text>
    </Pressable>
  );
}

/**
 * Who is free right now (ひま), as a row of faces that scrolls sideways: the
 * person's own tile first ("ひま！" says so), then every friend whose status
 * they may see, each with an "あそぼ！" that answers in one tap. Statuses drop
 * the moment they run out.
 */
export function FreeStrip() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const free = useFreeNow();
  const { mine, statuses, now, board } = free;

  return (
    <View testID="free-strip" className="gap-2">
      <View className="flex-row items-center justify-between gap-3 px-1">
        <Heading level={3} inLine="shrinks">
          {t("free.strip.title")}
          {statuses.length > 0 ? ` ${statuses.length}` : ""}
        </Heading>
        <Pressable
          testID="free-all"
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => router.push("/plans/free")}
          className="flex-row items-center"
        >
          <Text className="text-sm font-bold text-ink-soft">{t("free.strip.all")}</Text>
          <ChevronRight size={16} color={colors["ink-soft"]} />
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-3"
      >
        <Pressable
          testID={mine ? "free-mine" : "free-set"}
          accessibilityRole="button"
          onPress={free.own}
          className={`h-44 w-32 items-center justify-center gap-1.5 rounded-card p-3 ${mine ? "bg-lime" : "bg-surface"}`}
          style={sticker(colors)}
        >
          {mine ? (
            <>
              <Text className="text-base font-black text-[#17122b]">{t("free.strip.mine")}</Text>
              <Text numberOfLines={3} className="text-center text-xs font-bold text-[#17122b]">
                {mine.note || freeExpiry(i18n, mine, now)}
              </Text>
              {mine.answerCount > 0 && (
                <Chip tone="pink">{t("free.strip.answers", { count: mine.answerCount })}</Chip>
              )}
            </>
          ) : (
            <>
              <View className="size-12 items-center justify-center rounded-2xl border-2 border-dashed border-ink-faint">
                <Plus size={24} color={colors["ink-soft"]} />
              </View>
              <Heading>{t("free.strip.set")}</Heading>
              <Text className="text-center text-xs font-bold text-ink-soft">
                {t("free.strip.setHint")}
              </Text>
            </>
          )}
        </Pressable>
        {statuses.map((status) => {
          return (
            <View
              key={status.user?.id}
              testID={`free-friend-${status.user?.handle}`}
              className="h-44 w-32 items-center rounded-card bg-surface p-3"
              style={sticker(colors)}
            >
              <Pressable
                testID={`free-open-${status.user?.handle}`}
                accessibilityRole="button"
                accessibilityLabel={t("free.friend.title", { name: nameOf(status) })}
                onPress={() => free.open(status)}
                className="w-full items-center gap-0.5"
              >
                <UserFace user={status.user} size="md" link={false} outlined />
                <UserName user={status.user} size="sm" />
                <View className="items-center">
                  <Chip tone={isFreeRunning(status, now) ? "lime" : "paper"}>
                    {freeBadge(i18n, status, zone, now)}
                  </Chip>
                </View>
                {status.note ? (
                  <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
                    {status.note}
                  </Text>
                ) : null}
              </Pressable>
              <View className="mt-auto">
                <Asobo status={status} free={free} />
              </View>
            </View>
          );
        })}
        {/* In the row, whose height is known: what is under it stays where it is. */}
        {board.paging.isLoadingError ? (
          <View className="h-40 w-64 justify-center">
            <NotRead query={board.paging} namespace="plans" compact />
          </View>
        ) : (
          board.paging.data !== undefined &&
          statuses.length === 0 && (
            <View
              testID="free-nobody"
              className="h-40 w-56 justify-center rounded-card border-2 border-dashed border-line px-4"
            >
              <Text className="text-2xl leading-8">🦗</Text>
              <Text className="mt-1 text-sm font-bold text-ink-soft">{t("free.strip.empty")}</Text>
              <Text className="text-xs font-bold text-ink-faint">{t("free.strip.emptyBody")}</Text>
            </View>
          )
        )}
      </ScrollView>
      {free.sheets}
    </View>
  );
}
