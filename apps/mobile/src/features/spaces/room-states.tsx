import { useQueryClient } from "@tanstack/react-query";
import { common, errorReason, spaces, toMillis } from "@tokuly/api";
import { isModerator, minutesOf } from "@tokuly/core/spaces";
import type { Exit } from "@tokuly/core/voice";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { UserFace, UserName, UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead } from "#/components/page";
import { ContentActions, MoreAction, ShareAction } from "#/features/engagement/content-actions";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { voice } from "#/features/voice/session";
import { useParticipants } from "./data";
import { MySpaceActions } from "./my-space-actions";
import { formatWhen } from "./parts";
import { ReminderButton } from "./reminder-button";
import { InvitesSheet } from "./room-sheets";
import { enterHangout, enterSpace } from "./session";

const Role = spaces.SpaceRole;

/** Passing a room on, and reporting it (never one's own). */
export function SpaceShare({
  space,
  report,
  share = true,
}: {
  space: spaces.Space;
  report: boolean;
  share?: boolean;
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
      <MoreAction testID="space-more" subject={subject} label={space.title} report={report} />
    </ContentActions>
  );
}

/** A room that has not started: when, who hosts, the reminder; the host starts, changes or calls it off. */
export function UpcomingRoom({ space }: { space: spaces.Space }) {
  const { t } = useTranslation("spaces");
  const role = space.viewer?.role ?? Role.UNSPECIFIED;
  const host = role === Role.HOST;
  const [inviting, setInviting] = useState(false);

  return (
    <ScrollView testID="space-upcoming" contentContainerClassName="gap-5 px-4 pt-4 pb-12">
      <Card className="gap-3 p-5">
        <Text className="text-sm font-black text-brand">
          {formatWhen(toMillis(space.scheduledAt))}
        </Text>
        <Text className="text-2xl leading-8 font-black text-ink">{space.title}</Text>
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
            : t("scheduled.noReminders")}
        </Text>
        {space.viewer?.invited && (
          <Text className="text-sm font-black text-pink">💌 {t("scheduled.invited")}</Text>
        )}
      </Card>
      <View className="flex-row flex-wrap gap-2">
        {host ? <MySpaceActions space={space} /> : <ReminderButton space={space} large />}
        {isModerator(role) && (
          <Button
            testID="space-invite-open"
            size="sm"
            variant="secondary"
            onPress={() => setInviting(true)}
          >
            {t("menu.invite")}
          </Button>
        )}
      </View>
      <SpaceShare space={space} report={!host} />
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
  const Reason = spaces.SpaceEndReason;
  const reason =
    space.endReason === Reason.MODERATION
      ? "moderation"
      : space.endReason === Reason.HOST_ENDED
        ? "hostEnded"
        : space.endReason === Reason.NEVER_STARTED
          ? "neverStarted"
          : space.endReason === Reason.EMPTY
            ? "empty"
            : "hostLeft";
  const minutes = minutesOf(space);
  const myId = useMe()?.user?.id ?? "";
  const host = space.host?.id === myId;
  const past = useParticipants(space.id, spaces.ParticipantFilter.PAST, !cancelled);
  // Who was there is only told to people who were inside; anyone else gets nothing to list.
  const untold = errorReason(past.paging.error) === "NOT_IN_SPACE";
  const [reported, setReported] = useState("");
  return (
    <ScrollView testID="space-ended" contentContainerClassName="gap-4 px-4 pt-4 pb-12">
      <Card className="gap-3 p-5">
        <Text className="text-xs font-black text-ink-soft">
          {t(cancelled ? "ended.cancelledTitle" : "ended.title")}
        </Text>
        <Text className="text-2xl leading-8 font-black text-ink">{space.title}</Text>
        <Text className="text-sm text-ink-soft">{t(`ended.reason.${reason}`)}</Text>
        {!cancelled && (
          <View className="flex-row gap-2 pt-2">
            {[
              [t("ended.minutes"), t("ended.minutesValue", { count: minutes })],
              [t("ended.peak"), space.peakListeners.toLocaleString()],
              [t("ended.total"), space.totalListeners.toLocaleString()],
            ].map(([label, value]) => (
              <View key={label} className="flex-1 items-center rounded-2xl bg-surface-2 py-3">
                <Text className="text-lg font-black text-ink">{value}</Text>
                <Text className="text-[11px] font-bold text-ink-soft">{label}</Text>
              </View>
            ))}
          </View>
        )}
        <View className="flex-row items-center gap-3">
          <UserFace user={space.host} outlined />
          <UserName user={space.host} />
        </View>
        {host && (
          <View className="flex-row flex-wrap gap-2">
            <MySpaceActions space={space} onDeleted={() => router.back()} />
          </View>
        )}
      </Card>
      <SpaceShare space={space} share={false} report={!host} />
      {!untold && past.paging.isLoadingError && (
        <NotRead query={past.paging} namespace="spaces" compact />
      )}
      {past.people.length > 0 && (
        <View testID="space-past" className="gap-1">
          <Text className="text-lg font-black text-ink">{t("ended.people")}</Text>
          <Text className="text-sm text-ink-soft">{t("ended.peopleBody")}</Text>
          {past.people.map((entry) => (
            <UserRow key={entry.user?.id} user={entry.user}>
              {entry.user && entry.user.id !== myId && (
                <Button
                  testID={`space-past-report-${entry.user.handle}`}
                  size="sm"
                  variant="ghost"
                  onPress={() => setReported(entry.user?.id ?? "")}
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
        subject={reported ? { type: common.SubjectType.USER, id: reported } : null}
        onClose={() => setReported("")}
      />
    </ScrollView>
  );
}

/** Why the person is outside although they did not leave, and the way back in when there is one. */
export function ExitNotice({ exit }: { exit: Exit }) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const again = exit.reason === "elsewhere" || exit.reason === "lost";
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
    if (exit.kind === "space") void enterSpace(queryClient, { id: exit.id, title: "" });
    else void enterHangout(queryClient, { id: exit.id, name: "", emoji: "" });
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
