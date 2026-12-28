import { plans, toMillis } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { compactAge } from "@tokuly/core/format";
import {
  freeBadge,
  freeExpiry,
  freeWhen,
  hasFreeEnded,
  isFreeRunning,
  type PlanDraft,
} from "@tokuly/core/plans";
import {
  BellPlus,
  BellRing,
  CalendarPlus,
  MapPin,
  MessageCircle,
  Pencil,
  X,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { LoadFailed, Page, Skeleton } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { FriendPicker } from "#/features/friends/friend-picker";
import { messageFriend } from "#/features/friends/message";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { AvatarStack, Chip } from "../parts";
import { useAnswerFree, useEndFree, useFreeAlerts, useFreeAnswers, useFreeBoard } from "./data";
import { FreeFriendSheet, planWith } from "./friend-sheet";
import { SetFreeSheet } from "./set-free-sheet";

/**
 * `/plans/free`: the person's own ひま with its answers, every friend who is free, and the
 * friends whose ひま they asked to be told about. Where an answer's notification leads.
 */
export function FreeScreen() {
  const { t } = useTranslation("plans");
  const now = useNow(15_000);
  const board = useFreeBoard();
  const answers = useFreeAnswers();
  const alerts = useFreeAlerts();
  const [setting, setSetting] = useState(false);
  const mine = board.mine && !hasFreeEnded(board.mine, now) ? board.mine : undefined;
  const statuses = board.statuses.filter((status) => status.user && !hasFreeEnded(status, now));

  if (board.paging.isLoadingError)
    return (
      <LoadFailed
        testID="free-failed"
        namespace="plans"
        error={board.paging.error}
        retry={() => void board.paging.refetch()}
      />
    );
  if (board.isPending)
    return (
      <Page>
        <Skeleton className="h-60 w-full" />
        <Skeleton className="h-24 w-full" />
      </Page>
    );
  return (
    <Page
      testID="free-screen"
      refresh={() =>
        Promise.all([board.paging.refetch(), answers.refetch(), alerts.query.refetch()])
      }
    >
      {mine ? (
        <MyStatus status={mine} now={now} onEdit={() => setSetting(true)} />
      ) : (
        <Card tone="brandSoft" className="items-center gap-3 px-5 py-8">
          <Text className="text-6xl leading-[76px]">🛋️</Text>
          <Text className="text-center text-xl font-black text-ink">{t("free.cta.title")}</Text>
          <Text className="text-center text-sm font-bold text-ink-soft">{t("free.cta.body")}</Text>
          <View className="flex-row">
            <Button testID="free-set" variant="lime" size="lg" onPress={() => setSetting(true)}>
              {t("free.cta.action")}
            </Button>
          </View>
        </Card>
      )}
      {mine && <Answers query={answers} now={now} />}
      <View className="gap-2">
        <Heading title={t("free.friendsTitle")} />
        {statuses.length === 0 ? (
          <Card>
            <Nothing of="freeFriends" />
          </Card>
        ) : (
          <FriendList statuses={statuses} now={now} />
        )}
        <LoadMore button query={board.paging} />
      </View>
      <Alerts alerts={alerts} />
      {setting && <SetFreeSheet current={mine} onClose={() => setSetting(false)} />}
    </Page>
  );
}

function Heading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View className="min-h-9 flex-row items-center justify-between gap-3 px-1">
      <Text accessibilityRole="header" className="shrink text-lg font-black text-ink">
        {title}
      </Text>
      {action}
    </View>
  );
}

function MyStatus({
  status,
  now,
  onEdit,
}: {
  status: plans.FreeStatus;
  now: number;
  onEdit(): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const me = useMe();
  const zone = usePlanZone();
  const end = useEndFree();
  const ink = { color: INK_ON_BRIGHT };
  const chosen = status.audience === plans.FreeAudience.CHOSEN;
  const audience =
    status.audience === plans.FreeAudience.BEST_FRIENDS
      ? t("audience:who.bestFriends.label")
      : chosen
        ? t("free.audience.chosenCount", { count: status.chosen.length })
        : t("audience:who.friends.label");
  return (
    <Card testID="my-free-status" tone="lime" className="gap-3 p-4">
      <View className="flex-row items-center gap-4">
        <UserFace user={me?.user} size="lg" outlined link={false} />
        <View className="min-w-0 flex-1">
          <Text className="text-2xl font-black" style={ink}>
            {isFreeRunning(status, now) ? t("free.mine.now") : t("free.mine.soon")}
          </Text>
          <Text className="font-bold" style={ink}>
            {freeWhen(i18n, status, zone, now)}
          </Text>
        </View>
      </View>
      {status.note ? (
        <Text
          className="rounded-2xl bg-white/70 px-4 py-2.5 font-bold"
          style={{ ...ink, borderWidth: 2, borderColor: INK_ON_BRIGHT }}
        >
          「{status.note}」
        </Text>
      ) : null}
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="rounded-full bg-black/10 px-3 py-1 text-sm font-bold" style={ink}>
          👀 {audience}
        </Text>
        {chosen && <AvatarStack users={status.chosen} total={status.chosen.length} />}
        {status.areaName ? (
          <View className="flex-row items-center gap-1 rounded-full bg-black/10 px-3 py-1">
            <MapPin size={14} color={INK_ON_BRIGHT} />
            <Text className="shrink text-sm font-bold" style={ink}>
              {status.areaName}
            </Text>
          </View>
        ) : null}
      </View>
      <Text className="text-sm font-black" style={ink}>
        ⏳ {freeExpiry(i18n, status, now)}
      </Text>
      <View className="flex-row gap-2">
        <Button
          testID="free-edit"
          variant="secondary"
          size="sm"
          icon={<Pencil size={16} color={colors.ink} />}
          onPress={onEdit}
        >
          {t("free.mine.edit")}
        </Button>
        <Button
          testID="free-end-now"
          variant="secondary"
          size="sm"
          loading={end.isPending}
          onPress={() => end.mutate()}
        >
          {t("free.mine.end")}
        </Button>
      </View>
    </Card>
  );
}

/** Who answered "あそぼ！" to the person's status. */
function Answers({ query, now }: { query: ReturnType<typeof useFreeAnswers>; now: number }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const answers = query.data?.pages.flatMap((page) => page.answers) ?? [];
  return (
    <View className="gap-2">
      <Heading title={t("free.answers.title")} />
      {query.isPending ? (
        <Skeleton className="h-16 w-full" />
      ) : query.isLoadingError ? (
        <LoadFailed
          compact
          namespace="plans"
          error={query.error}
          retry={() => void query.refetch()}
        />
      ) : answers.length === 0 ? (
        <Text className="rounded-card border-2 border-dashed border-line px-4 py-5 text-center text-sm font-bold text-ink-soft">
          {t("free.answers.empty")}
        </Text>
      ) : (
        answers.map(({ user, message, createdAt, reach }) =>
          user ? (
            <View
              key={user.id}
              testID={`free-answer-${user.handle}`}
              className="flex-row items-center gap-3 rounded-card bg-surface p-3"
            >
              <UserFace user={user} size="md" />
              <View className="min-w-0 flex-1">
                <UserName user={user} />
                <Text className="text-sm font-black text-pink">{t("free.asobo")}</Text>
                <Text numberOfLines={2} className="text-sm text-ink-soft">
                  {message || compactAge(i18n, toMillis(createdAt), now)}
                </Text>
              </View>
              {messageTo(user, reach, "app") && (
                <IconButton
                  testID={`free-answer-chat-${user.handle}`}
                  label={t("free.friend.chat")}
                  icon={<MessageCircle size={20} color={colors.ink} />}
                  onPress={() => void messageFriend(user.id)}
                />
              )}
              <IconButton
                testID={`free-answer-plan-${user.handle}`}
                label={t("free.friend.plan")}
                icon={<CalendarPlus size={20} color={colors.brand} />}
                onPress={() => planWith(user)}
              />
            </View>
          ) : null,
        )
      )}
      <LoadMore button query={query} />
    </View>
  );
}

function FriendList({ statuses, now }: { statuses: plans.FreeStatus[]; now: number }) {
  const { t, i18n } = useTranslation("plans");
  const zone = usePlanZone();
  const answer = useAnswerFree();
  const [opened, setOpened] = useState<{ userId: string; draft?: PlanDraft } | null>(null);
  const openedStatus = opened && statuses.find((status) => status.user?.id === opened.userId);
  return (
    <>
      {statuses.map((status) => {
        const { user } = status;
        if (!user) return null;
        const running = isFreeRunning(status, now);
        return (
          <Card
            key={user.id}
            testID={`free-row-${user.handle}`}
            className="flex-row items-center gap-3 p-3"
          >
            <Pressable
              testID={`free-row-open-${user.handle}`}
              accessibilityRole="button"
              onPress={() => setOpened({ userId: user.id })}
              className="min-w-0 flex-1 flex-row items-center gap-3"
            >
              <UserFace user={user} size="md" link={false} />
              <View className="min-w-0 flex-1 items-start gap-0.5">
                <UserName user={user} />
                <View className="flex-row flex-wrap items-center gap-1.5">
                  <Chip
                    label={freeBadge(i18n, status, zone, now)}
                    box={running ? "bg-lime" : "bg-surface-2"}
                    ink={running ? INK_ON_BRIGHT : undefined}
                  />
                  {running && (
                    <Text className="text-xs font-bold text-ink-soft">
                      {freeWhen(i18n, status, zone, now)}
                    </Text>
                  )}
                </View>
                {status.note ? (
                  <Text numberOfLines={1} className="text-sm font-bold text-ink">
                    「{status.note}」
                  </Text>
                ) : null}
              </View>
            </Pressable>
            <Button
              testID={`free-row-asobo-${user.handle}`}
              size="sm"
              variant={status.answeredByMe ? "secondary" : "lime"}
              disabled={answer.isPending}
              onPress={() =>
                status.answeredByMe
                  ? setOpened({ userId: user.id })
                  : answer.mutate(
                      { status },
                      {
                        onSuccess: (response) =>
                          response && setOpened({ userId: user.id, draft: response.planDraft }),
                      },
                    )
              }
            >
              {status.answeredByMe ? `✓ ${t("free.asoboSent")}` : t("free.asobo")}
            </Button>
          </Card>
        );
      })}
      {opened && openedStatus && (
        <FreeFriendSheet
          key={opened.userId}
          status={openedStatus}
          draft={opened.draft}
          onClose={() => setOpened(null)}
        />
      )}
    </>
  );
}

/** "Tell me when they are free": the friends the person asked to hear about. */
function Alerts({ alerts }: { alerts: ReturnType<typeof useFreeAlerts> }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const [picking, setPicking] = useState(false);
  return (
    <View className="gap-2">
      <Heading
        title={t("free.alerts.title")}
        action={
          <Button
            testID="free-alerts-add"
            variant="ghost"
            size="sm"
            icon={<BellPlus size={16} color={colors.ink} />}
            disabled={!alerts.query.data}
            onPress={() => setPicking(true)}
          >
            {t("free.alerts.add")}
          </Button>
        }
      />
      {alerts.query.isPending ? (
        <Skeleton className="h-14 w-full" />
      ) : alerts.query.isLoadingError ? (
        <LoadFailed
          compact
          namespace="plans"
          error={alerts.query.error}
          retry={() => void alerts.query.refetch()}
        />
      ) : alerts.users.length === 0 ? (
        <Text className="px-1 text-sm text-ink-soft">{t("free.alerts.empty")}</Text>
      ) : (
        <Card className="px-3 py-1">
          {alerts.users.map((user) => (
            <View
              key={user.id}
              testID={`free-alert-${user.handle}`}
              className="flex-row items-center gap-3 py-1.5"
            >
              <UserFace user={user} size="sm" />
              <View className="min-w-0 flex-1">
                <UserName user={user} />
              </View>
              <BellRing size={16} color={colors["ink-soft"]} />
              <IconButton
                testID={`free-alert-remove-${user.handle}`}
                label={t("free.alerts.remove", { name: nameOf({ user }) })}
                icon={<X size={20} color={colors["ink-soft"]} />}
                onPress={() => alerts.set.mutate({ userIds: [user.id], enabled: false })}
              />
            </View>
          ))}
        </Card>
      )}
      <FriendPicker
        testID="free-alert-pick"
        visible={picking}
        title={t("free.alerts.pickTitle")}
        lead={t("free.alerts.pickLead")}
        initial={[]}
        taken={alerts.users.map((user) => user.id)}
        confirmLabel={t("free.alerts.add")}
        busy={alerts.set.isPending}
        onConfirm={(users) => {
          if (users.length === 0) return setPicking(false);
          alerts.set.mutate(
            { userIds: users.map((user) => user.id), enabled: true },
            { onSuccess: () => setPicking(false) },
          );
        }}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}
