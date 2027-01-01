import { useQueryClient } from "@tanstack/react-query";
import { common, errorReason, spaces, toMillis } from "@tokuly/api";
import { isModerator, minutesOf, whyOver } from "@tokuly/core/spaces";
import type { Exit } from "@tokuly/core/voice";
import { router } from "expo-router";
import { CalendarX, Pencil } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { StatTile, StatTiles } from "#/components/facts";
import { UserFace, UserName, UserRow, useHandleOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { ContentActions, MoreAction, ShareAction } from "#/features/engagement/content-actions";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { voice } from "#/features/voice/session";
import { useTheme } from "#/lib/theme";
import { useParticipants } from "./data";
import { DeleteButton, StartButton, useMySpace } from "./my-space-actions";
import { useRoomWhen } from "./parts";
import { ReminderButton } from "./reminder-button";
import { InvitesSheet } from "./room-sheets";
import { enterSpace } from "./session";

const Role = spaces.SpaceRole;

/** Passing a room on, and its menu: what the page gives it, and reporting it (never one's own). */
export function SpaceShare({
  space,
  report,
  share = true,
  actions,
}: {
  space: spaces.Space;
  report: boolean;
  share?: boolean;
  /** What else its menu has, before the report. */
  actions?: SheetAction[];
}) {
  const { t } = useTranslation("spaces");
  const subject = { type: common.SubjectType.SPACE, id: space.id };
  if (!share && !report) return null;
  return (
    <ContentActions>
      {share && (
        <ShareAction
          testID="space-share"
          subject={subject}
          title={t("share.title", { title: space.title })}
        />
      )}
      <MoreAction
        testID="space-more"
        subject={subject}
        label={space.title}
        report={report}
        actions={actions}
      />
    </ContentActions>
  );
}

/**
 * A room that has not started: when, who hosts, the reminder. The host starts it and invites to it on its card, and
 * changes or calls it off in the menu.
 */
export function UpcomingRoom({ space }: { space: spaces.Space }) {
  const { t } = useTranslation("spaces");
  const when = useRoomWhen();
  const role = space.viewer?.role ?? Role.UNSPECIFIED;
  const host = role === Role.HOST;
  const { colors } = useTheme();
  const mine = useMySpace(space);
  const [inviting, setInviting] = useState(false);

  return (
    <ScrollView testID="space-upcoming" contentContainerClassName="gap-5 px-4 pt-4 pb-12">
      <Card className="gap-3 p-5">
        <Text className="text-sm font-black text-brand">{when(toMillis(space.scheduledAt))}</Text>
        <Heading level={1}>{space.title}</Heading>
        {space.tags.length > 0 && (
          <Text className="text-sm font-bold text-brand">
            {space.tags.map((tag) => `#${tag}`).join("  ")}
          </Text>
        )}
        <View className="flex-row items-center gap-3">
          <UserFace user={space.host} outlined />
          <View>
            <UserName user={space.host} />
            <Text className="text-xs text-ink-soft">{t("common:people.role.host")}</Text>
          </View>
        </View>
        <Text className="text-sm font-bold text-ink-soft">
          {space.reminderCount > 0
            ? t("scheduled.reminders", { count: space.reminderCount })
            : t(host ? "scheduled.noRemindersYet" : "scheduled.noReminders")}
        </Text>
        {space.viewer?.invited && (
          <Text className="text-sm font-black text-pink">💌 {t("scheduled.invited")}</Text>
        )}
        <View className="flex-row gap-2">
          {host ? (
            <StartButton mine={mine} />
          ) : (
            <View className="min-w-0 flex-1">
              <ReminderButton space={space} large />
            </View>
          )}
          {isModerator(role) && (
            <View className="min-w-0 flex-1">
              <Button
                testID="space-invite-open"
                size="sm"
                variant="secondary"
                block
                onPress={() => setInviting(true)}
              >
                {t("menu.invite")}
              </Button>
            </View>
          )}
        </View>
      </Card>
      <SpaceShare
        space={space}
        report={!host}
        actions={
          host
            ? [
                {
                  key: "edit",
                  label: t("mine.edit"),
                  icon: <Pencil size={20} color={colors.ink} />,
                  onPress: mine.edit,
                },
                {
                  key: "call-off",
                  label: t("mine.cancel"),
                  icon: <CalendarX size={20} color={colors["word-danger"]} />,
                  destructive: true,
                  onPress: mine.callOff,
                },
              ]
            : undefined
        }
      />
      {mine.form}
      <InvitesSheet
        space={space}
        moderator={isModerator(role)}
        visible={inviting}
        onClose={() => setInviting(false)}
      />
    </ScrollView>
  );
}

/** A room that is over or was called off: why, how it went, and who was there to look up or report. */
export function EndedRoom({ space }: { space: spaces.Space }) {
  const { t } = useTranslation("spaces");
  const cancelled = space.state === spaces.SpaceState.CANCELLED;
  const minutes = minutesOf(space);
  const myId = useMe()?.user?.id ?? "";
  const host = space.host?.id === myId;
  const past = useParticipants(space.id, spaces.ParticipantFilter.PAST, !cancelled);
  // Who was there is only told to people who were inside; anyone else gets nothing to list.
  const untold = errorReason(past.paging.error) === "NOT_IN_SPACE";
  const mine = useMySpace(space, () => router.back());
  const handleOf = useHandleOf();
  const [reported, setReported] = useState<common.UserSummary>();
  return (
    <ScrollView testID="space-ended" contentContainerClassName="gap-4 px-4 pt-4 pb-12">
      <Card className="gap-3 p-5">
        <Text className="text-xs font-black text-ink-soft">
          {t(cancelled ? "ended.cancelledTitle" : "ended.title")}
        </Text>
        <Heading level={1}>{space.title}</Heading>
        <Text className="text-sm text-ink-soft">{t(`ended.reason.${whyOver(space)}`)}</Text>
        {!cancelled && (
          <StatTiles>
            <StatTile
              label={t("ended.minutes")}
              value={t("ended.minutesValue", { count: minutes })}
            />
            <StatTile label={t("ended.peak")} value={space.peakListeners} />
            <StatTile label={t("ended.total")} value={space.totalListeners} />
          </StatTiles>
        )}
        <View className="flex-row items-center gap-3">
          <UserFace user={space.host} outlined />
          <UserName user={space.host} />
        </View>
        {host && <DeleteButton mine={mine} />}
      </Card>
      <SpaceShare space={space} share={false} report={!host} />
      {!untold && past.paging.isLoadingError && (
        <NotRead query={past.paging} namespace="spaces" compact />
      )}
      {past.people.length > 0 && (
        <View testID="space-past" className="gap-1">
          <Heading>{t("ended.people")}</Heading>
          <Text className="text-sm text-ink-soft">{t("ended.peopleBody")}</Text>
          {past.people.map((entry) => (
            <UserRow key={entry.user?.id} user={entry.user}>
              {entry.user && entry.user.id !== myId && (
                <Button
                  testID={`space-past-report-${entry.user.handle}`}
                  size="sm"
                  variant="ghost"
                  onPress={() => setReported(entry.user)}
                >
                  {t("engagement:report.action")}
                </Button>
              )}
            </UserRow>
          ))}
          <LoadMore query={past.paging} />
        </View>
      )}
      <ReportSheet
        subject={reported ? { type: common.SubjectType.USER, id: reported.id } : null}
        label={handleOf({ user: reported })}
        onClose={() => setReported(undefined)}
      />
    </ScrollView>
  );
}

/** Why the person is outside although they did not leave, and the way back in when there is one. */
export function ExitNotice({ exit }: { exit: Exit }) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  // Removed is not banned: they may come back in, as on the web.
  const again = ["removed", "elsewhere", "lost"].includes(exit.reason);
  const emoji = {
    removed: "🚪",
    banned: "⛔",
    ended: "👋",
    closed: "🫥",
    elsewhere: "📱",
    lost: "📶",
  }[exit.reason];
  const enter = () => {
    voice.acknowledgeExit();
    void enterSpace(queryClient, { id: exit.id, title: "" });
  };
  return (
    <View testID="space-exit" className="flex-1">
      <EmptyState
        emoji={emoji}
        title={t(`exit.${exit.reason}.title`)}
        body={t(`exit.${exit.reason}.body`)}
        action={
          <View className="items-center gap-2">
            {again && (
              <Button center testID="exit-again" onPress={enter}>
                {t(exit.reason === "lost" ? "exit.reconnect" : "exit.enterAgain")}
              </Button>
            )}
            <Button
              center
              variant="ghost"
              onPress={() => {
                voice.acknowledgeExit();
                router.back();
              }}
            >
              {t("exit.toList")}
            </Button>
          </View>
        }
      />
    </View>
  );
}
