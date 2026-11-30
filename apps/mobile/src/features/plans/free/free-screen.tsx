import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, type plans, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { answerFreeStatus, nameOf, planKeys } from "@tokuly/core/plans";
import { router } from "expo-router";
import { Check, MapPin, MessageCircle, Plus, Users, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Avatar } from "#/components/avatar";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { EmptyState, Page, Section, Spinner } from "#/components/page";
import { useNow } from "#/features/map/clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { showPlanError } from "../actions";
import { usePlanZone } from "../data";
import { setPlanDraft } from "../draft";
import { FriendPicker } from "../friend-picker";
import { openChatWith } from "./chat";
import { freeClient, useAnswerFree, useFreeAlerts, useFreeAnswers, useFreeBoard } from "./data";
import { FreeFriendSheet } from "./friend-sheet";
import { audienceText, badgeText, expiryText, hasEnded, isRunning, whenText } from "./model";

const ON_BRIGHT = { color: INK_ON_BRIGHT };

/**
 * "ひま": the viewer's own status (or the question whether they are free),
 * the "あそぼ!" it got, the friends who are free, and whose being free the
 * viewer wants to hear about.
 */
export function FreeScreen() {
  const { t } = useTranslation(["plans", "mobile"]);
  const now = useNow();
  const board = useFreeBoard();
  const [opened, setOpened] = useState<plans.FreeStatus | null>(null);
  const mine = board.mine && !hasEnded(board.mine, now) ? board.mine : undefined;
  const friends = board.statuses?.filter((status) => !hasEnded(status, now));
  // The sheet follows the friend's status as it changes in the cache.
  const shown = opened && (friends?.find((status) => status.id === opened.id) ?? opened);

  return (
    <Page testID="free">
      {board.paging.isPending ? (
        <Spinner />
      ) : (
        <>
          {mine ? <MyStatus status={mine} /> : <FreeCta />}
          {mine && <Answers />}
          <Section title={t("free.friendsTitle")}>
            {friends && friends.length > 0 ? (
              friends.map((status) => (
                <FriendRow key={status.id} status={status} onOpen={() => setOpened(status)} />
              ))
            ) : (
              <EmptyState emoji="🌤️" title={t("free.empty")} body={t("free.emptyBody")} />
            )}
          </Section>
          {board.paging.hasNextPage && (
            <Button
              variant="ghost"
              loading={board.paging.isFetchingNextPage}
              onPress={() => void board.paging.fetchNextPage()}
            >
              {t("mobile:plans.more")}
            </Button>
          )}
          <Alerts />
        </>
      )}
      <FreeFriendSheet status={shown} onClose={() => setOpened(null)} />
    </Page>
  );
}

function FreeCta() {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  return (
    <View className="gap-2 rounded-card bg-lime p-4" style={sticker(colors)}>
      <Text className="text-xl font-black" style={ON_BRIGHT}>
        {t("free.cta.title")}
      </Text>
      <Text className="text-sm font-bold" style={ON_BRIGHT}>
        {t("free.cta.body")}
      </Text>
      <Button testID="free-say" size="lg" block onPress={() => router.push("/plans/free/set")}>
        {t("free.cta.action")}
      </Button>
    </View>
  );
}

function MyStatus({ status }: { status: plans.FreeStatus }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const now = useNow();
  const queryClient = useQueryClient();
  const end = useMutation({
    mutationFn: () =>
      answerFreeStatus(queryClient, freeClient().clearFreeStatus({}), () => undefined),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: planKeys.free }),
    onError: showPlanError,
  });
  return (
    <View testID="free-mine" className="gap-2 rounded-card bg-lime p-4" style={sticker(colors)}>
      <Text className="text-xl font-black" style={ON_BRIGHT}>
        {isRunning(status, now) ? t("free.mine.now") : t("free.mine.soon")}
      </Text>
      <Text className="text-base font-black" style={ON_BRIGHT}>
        {whenText(status, now, i18n.language, zone, t)}
      </Text>
      {status.note !== "" && (
        <Text testID="free-mine-note" className="text-base font-bold" style={ON_BRIGHT}>
          「{status.note}」
        </Text>
      )}
      <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
        <View className="flex-row items-center gap-1">
          <Users size={14} color={INK_ON_BRIGHT} />
          <Text className="text-xs font-bold" style={ON_BRIGHT}>
            {audienceText(status, t)}
          </Text>
        </View>
        {status.areaName !== "" && (
          <View className="flex-row items-center gap-1">
            <MapPin size={14} color={INK_ON_BRIGHT} />
            <Text className="text-xs font-bold" style={ON_BRIGHT}>
              {status.areaName}
            </Text>
          </View>
        )}
      </View>
      <Text className="text-xs font-bold opacity-75" style={ON_BRIGHT}>
        {expiryText(status, now, i18n.language, t)}
      </Text>
      <View className="flex-row gap-2 pt-1">
        <View className="flex-1">
          <Button
            testID="free-mine-edit"
            variant="secondary"
            block
            onPress={() => router.push("/plans/free/set")}
          >
            {t("free.mine.edit")}
          </Button>
        </View>
        <View className="flex-1">
          <Button
            testID="free-mine-end"
            variant="secondary"
            block
            loading={end.isPending}
            onPress={() => end.mutate()}
          >
            {t("free.mine.end")}
          </Button>
        </View>
      </View>
    </View>
  );
}

/** The "あそぼ!" the viewer's status got, newest first, each a chat or a plan away. */
function Answers() {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { answers } = useFreeAnswers();
  if (!answers) return null;
  return (
    <Section title={t("free.answers.title")}>
      {answers.length === 0 ? (
        <Text className="px-4 py-3 text-sm text-ink-soft">{t("free.answers.empty")}</Text>
      ) : (
        answers.map((answer) => {
          const user = answer.user;
          if (!user) return null;
          return (
            <View
              key={user.id}
              testID={`free-answer-${user.handle}`}
              className="flex-row items-center gap-3 px-4 py-3"
            >
              <Avatar user={user} size="sm" />
              <View className="flex-1">
                <Text numberOfLines={1} className="font-black text-ink">
                  {nameOf(user)} · {t("free.asobo")}
                </Text>
                <Text numberOfLines={2} className="text-xs text-ink-soft">
                  {answer.message || compactAge(i18n, toMillis(answer.createdAt))}
                </Text>
              </View>
              <IconButton
                label={t("free.friend.chat")}
                icon={<MessageCircle size={18} color={colors.ink} />}
                onPress={() => void openChatWith(queryClient, user.id)}
              />
              <IconButton
                label={t("free.friend.plan")}
                icon={<Plus size={18} color={colors.ink} />}
                onPress={() => {
                  setPlanDraft({ inviteeIds: [user.id] });
                  router.push("/plans/new");
                }}
              />
            </View>
          );
        })
      )}
    </Section>
  );
}

function FriendRow({ status, onOpen }: { status: plans.FreeStatus; onOpen(): void }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const now = useNow();
  const answer = useAnswerFree();
  const user = status.user;
  if (!user) return null;
  const sent = status.answeredByMe;
  return (
    <Pressable
      testID={`free-friend-${user.handle}`}
      accessibilityRole="button"
      onPress={onOpen}
      className="flex-row items-center gap-3 px-4 py-3 active:bg-surface-2"
    >
      <Avatar user={user} size="md" />
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          <Text numberOfLines={1} className="shrink font-black text-ink">
            {nameOf(user)}
          </Text>
          <View className="rounded-full bg-lime px-2 py-0.5">
            <Text className="text-xs font-black" style={ON_BRIGHT}>
              {badgeText(status, now, i18n.language, zone, t)}
            </Text>
          </View>
        </View>
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {[
            status.note && `「${status.note}」`,
            whenText(status, now, i18n.language, zone, t),
            status.areaName,
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <Button
        testID={`free-asobo-${user.handle}`}
        variant={sent ? "secondary" : "lime"}
        size="sm"
        disabled={sent || answer.isPending}
        icon={sent ? <Check size={16} color={colors.ink} /> : undefined}
        onPress={() => answer.mutate({ status })}
      >
        {sent ? t("free.asoboSent") : t("free.asobo")}
      </Button>
    </Pressable>
  );
}

/** Whose being free the viewer wants to hear about. */
function Alerts() {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const alerts = useFreeAlerts();
  const [picking, setPicking] = useState(false);
  return (
    <Section title={t("free.alerts.title")}>
      {alerts.users.length === 0 ? (
        <Text className="px-4 py-3 text-sm text-ink-soft">{t("free.alerts.empty")}</Text>
      ) : (
        alerts.users.map((user: common.UserSummary) => (
          <View key={user.id} className="flex-row items-center gap-3 px-4 py-2">
            <Avatar user={user} size="sm" />
            <Text numberOfLines={1} className="flex-1 font-black text-ink">
              {nameOf(user)}
            </Text>
            <IconButton
              testID={`free-alert-remove-${user.handle}`}
              label={t("free.alerts.remove", { name: nameOf(user) })}
              icon={<X size={18} color={colors["ink-soft"]} />}
              onPress={() => alerts.set.mutate({ userIds: [user.id], enabled: false })}
            />
          </View>
        ))
      )}
      <View className="px-4 py-2">
        <Button
          testID="free-alert-add"
          variant="secondary"
          size="sm"
          icon={<Plus size={16} color={colors.ink} />}
          onPress={() => setPicking(true)}
        >
          {t("free.alerts.add")}
        </Button>
      </View>
      <FriendPicker
        visible={picking}
        title={t("free.alerts.pickTitle")}
        lead={t("free.alerts.pickLead")}
        initial={[]}
        taken={alerts.users.map((user) => user.id)}
        confirmLabel={t("picker.confirm")}
        busy={alerts.set.isPending}
        onConfirm={(users) =>
          alerts.set.mutate(
            { userIds: users.map((user) => user.id), enabled: true },
            { onSuccess: () => setPicking(false) },
          )
        }
        onClose={() => setPicking(false)}
      />
    </Section>
  );
}
