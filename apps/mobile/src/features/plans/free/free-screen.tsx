import { plans, toMillis } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { compactAge, quoted } from "@tokuly/core/format";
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
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { Held } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName, UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Page, Row, Section, Skeleton } from "#/components/page";
import { PeoplePickerSheet } from "#/components/people-picker";
import { Nothing } from "#/features/create/nothing";
import { messageFriend } from "#/features/friends/message";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { AvatarStack } from "../parts";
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

  if (notRead(board.paging))
    return (
      <Page>
        <NotRead
          query={board.paging}
          namespace="plans"
          testID="free-failed"
          loading={
            <>
              <Skeleton className="h-60 w-full" />
              <Skeleton className="h-24 w-full" />
            </>
          }
        />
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
          <Heading level={1} centered>
            {t("free.cta.title")}
          </Heading>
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
        <Heading>{t("free.friendsTitle")}</Heading>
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
          {quoted(i18n.language, status.note)}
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
      <Heading>{t("free.answers.title")}</Heading>
      {notRead(query) ? (
        <NotRead
          query={query}
          loading={
            <Held>
              <Skeleton className="h-16 w-full" />
            </Held>
          }
          compact
          namespace="plans"
        />
      ) : answers.length === 0 ? (
        <Text className="rounded-card border-2 border-dashed border-line px-4 py-5 text-center text-sm font-bold text-ink-soft">
          {t("free.answers.empty")}
        </Text>
      ) : (
        <Section>
          {answers.map(({ user, message, createdAt, reach }) =>
            user ? (
              <UserRow
                key={user.id}
                testID={`free-answer-${user.handle}`}
                user={user}
                hideHandle
                outlined
                detail={t("free.asobo")}
                note={message || compactAge(i18n, toMillis(createdAt), now)}
              >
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
              </UserRow>
            ) : null,
          )}
        </Section>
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
          <Row
            key={user.id}
            card
            testID={`free-row-open-${user.handle}`}
            onPress={() => setOpened({ userId: user.id })}
            leads={false}
            leading={<UserFace user={user} size="md" link={false} outlined />}
            title={<UserName user={user} link={false} />}
            below={
              <View className="items-start gap-0.5">
                <View className="flex-row flex-wrap items-center gap-1.5">
                  <Chip tone={running ? "lime" : undefined}>
                    {freeBadge(i18n, status, zone, now)}
                  </Chip>
                  {running && (
                    <Text className="text-xs font-bold text-ink-soft">
                      {freeWhen(i18n, status, zone, now)}
                    </Text>
                  )}
                </View>
                {status.note ? (
                  <Text numberOfLines={1} className="text-sm font-bold text-ink">
                    {quoted(i18n.language, status.note)}
                  </Text>
                ) : null}
              </View>
            }
          >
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
          </Row>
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
      >
        {t("free.alerts.title")}
      </Heading>
      {notRead(alerts.query) ? (
        <NotRead
          query={alerts.query}
          namespace="plans"
          loading={<Skeleton className="h-14 w-full" />}
          compact
        />
      ) : alerts.users.length === 0 ? (
        <Text className="px-1 text-sm text-ink-soft">{t("free.alerts.empty")}</Text>
      ) : (
        <Section>
          {alerts.users.map((user) => (
            <UserRow
              key={user.id}
              testID={`free-alert-${user.handle}`}
              user={user}
              size="sm"
              hideHandle
            >
              <BellRing size={16} color={colors["ink-soft"]} />
              <IconButton
                testID={`free-alert-remove-${user.handle}`}
                label={t("free.alerts.remove", { name: nameOf({ user }) })}
                icon={<X size={20} color={colors["ink-soft"]} />}
                onPress={() => alerts.set.mutate({ userIds: [user.id], enabled: false })}
              />
            </UserRow>
          ))}
        </Section>
      )}
      <PeoplePickerSheet
        testID="free-alert-pick"
        visible={picking}
        title={t("free.alerts.pickTitle")}
        description={t("free.alerts.pickLead")}
        taken={alerts.users.map((user) => user.id)}
        confirmLabel={t("free.alerts.add")}
        loading={alerts.set.isPending}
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
