import {
  freeBadge,
  freeExpiry,
  hasFreeEnded,
  isFreeRunning,
  type PlanDraft,
} from "@tokuly/core/plans";
import { router } from "expo-router";
import { Check, ChevronRight, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { nameOf, UserFace, UserName } from "#/components/identity";
import { useNow } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { useAnswerFree, useFreeBoard } from "./data";
import { FreeFriendSheet } from "./friend-sheet";
import { SetFreeSheet } from "./set-free-sheet";

/**
 * Who is free right now (ひま), as a row of faces that scrolls sideways: the
 * person's own tile first ("ひま！" says so), then every friend whose status
 * they may see, each with an "あそぼ！" that answers in one tap. Statuses drop
 * the moment they run out.
 */
export function FreeStrip() {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const now = useNow(15_000);
  const board = useFreeBoard();
  const answer = useAnswerFree();
  const [setting, setSetting] = useState(false);
  const [opened, setOpened] = useState<{ userId: string; draft?: PlanDraft } | null>(null);
  const statuses = board.statuses.filter((status) => status.user && !hasFreeEnded(status, now));
  const mine = board.mine && !hasFreeEnded(board.mine, now) ? board.mine : undefined;
  const openedStatus = opened && statuses.find((status) => status.user?.id === opened.userId);

  return (
    <View testID="free-strip" className="gap-2">
      <View className="flex-row items-center justify-between gap-3 px-1">
        <Text accessibilityRole="header" className="shrink text-base font-black text-ink">
          {t("free.strip.title")}
          {statuses.length > 0 ? ` ${statuses.length}` : ""}
        </Text>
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
          onPress={() => (mine ? router.push("/plans/free") : setSetting(true))}
          className={`h-40 w-28 items-center justify-center gap-1.5 rounded-card p-3 ${mine ? "bg-lime" : "bg-surface"}`}
        >
          {mine ? (
            <>
              <Text className="text-base font-black text-[#17122b]">{t("free.strip.mine")}</Text>
              <Text numberOfLines={3} className="text-center text-xs font-bold text-[#17122b]">
                {mine.note || freeExpiry(i18n, mine, now)}
              </Text>
              {mine.answerCount > 0 && (
                <Text className="rounded-full bg-pink px-2 py-0.5 text-xs font-black text-white">
                  {t("free.strip.answers", { count: mine.answerCount })}
                </Text>
              )}
            </>
          ) : (
            <>
              <View className="size-12 items-center justify-center rounded-2xl border-2 border-dashed border-ink-faint">
                <Plus size={24} color={colors["ink-soft"]} />
              </View>
              <Text className="text-lg font-black text-ink">{t("free.strip.set")}</Text>
              <Text className="text-center text-xs font-bold text-ink-soft">
                {t("free.strip.setHint")}
              </Text>
            </>
          )}
        </Pressable>
        {statuses.map((status) => {
          const userId = status.user?.id ?? "";
          return (
            <View
              key={userId}
              testID={`free-friend-${status.user?.handle}`}
              className="h-40 w-28 items-center rounded-card bg-surface p-3"
            >
              <Pressable
                testID={`free-open-${status.user?.handle}`}
                accessibilityRole="button"
                accessibilityLabel={t("free.friend.title", { name: nameOf(status) })}
                onPress={() => setOpened({ userId })}
                className="w-full items-center gap-1"
              >
                <UserFace user={status.user} size="md" link={false} />
                <UserName user={status.user} size="sm" />
                <Text
                  numberOfLines={1}
                  className={`rounded-full px-2 text-[11px] font-black ${isFreeRunning(status, now) ? "bg-lime text-[#17122b]" : "text-ink-soft"}`}
                >
                  {freeBadge(i18n, status, zone, now)}
                </Text>
              </Pressable>
              <Pressable
                testID={`free-asobo-${status.user?.handle}`}
                accessibilityRole="button"
                disabled={answer.isPending}
                onPress={() =>
                  status.answeredByMe
                    ? setOpened({ userId })
                    : answer.mutate(
                        { status },
                        {
                          onSuccess: (response) =>
                            response && setOpened({ userId, draft: response.planDraft }),
                        },
                      )
                }
                className={`mt-auto flex-row items-center gap-1 rounded-full px-3 py-1.5 ${status.answeredByMe ? "bg-surface-2" : "bg-brand"}`}
              >
                {status.answeredByMe && <Check size={14} color={colors["ink-soft"]} />}
                <Text
                  className={`text-xs font-black ${status.answeredByMe ? "text-ink-soft" : "text-on-brand"}`}
                >
                  {status.answeredByMe ? t("free.asoboSent") : t("free.asobo")}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
      {board.paging.data !== undefined && statuses.length === 0 && (
        <Text className="px-1 text-xs font-bold text-ink-soft">{t("free.emptyBody")}</Text>
      )}
      {setting && <SetFreeSheet current={mine} onClose={() => setSetting(false)} />}
      {opened && openedStatus && (
        <FreeFriendSheet
          key={opened.userId}
          status={openedStatus}
          draft={opened.draft}
          onClose={() => setOpened(null)}
        />
      )}
    </View>
  );
}
