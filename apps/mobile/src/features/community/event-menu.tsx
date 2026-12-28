import { useQueryClient } from "@tanstack/react-query";
import { common, community } from "@tokuly/api";
import { can, communityKeys } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { router } from "expo-router";
import { NavigationContext } from "expo-router/react-navigation";
import { Ban, Flag, History, Pencil, Trash2 } from "lucide-react-native";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { ReportSheet } from "#/features/engagement/report-sheet";
import type { Account } from "#/features/session/account";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS } from "./data";
import { HistorySheet, ReasonDialog } from "./manage/sheets";
import { useStaffWrite } from "./manage/write";
import { MoreButton } from "./post-menu";

const events = (account: Account) => account.api.service(community.CommunityEventService);

/**
 * An event's menu, as on the web: changing it, calling it off and removing it for its organiser and
 * the staff, what it said before for the staff, reporting it for everyone else. Sharing is one of
 * the page's own actions.
 */
export function EventMenu({
  community: c,
  event,
}: {
  community: community.Community;
  event: community.CalendarEvent;
}) {
  const { t } = useTranslation(NS);
  const { t: shared } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const navigation = useContext(NavigationContext);
  const [open, setOpen] = useState<"menu" | "cancel" | "history" | "report">();
  const close = () => setOpen(undefined);
  const refreshLists = () => {
    void queryClient.invalidateQueries({ queryKey: communityKeys.eventLists(c.id) });
    void queryClient.invalidateQueries({ queryKey: communityKeys.myEvents });
  };
  const cancel = useStaffWrite(
    `event-${event.id}`,
    (account, reason: string) => events(account).cancelEvent({ eventId: event.id, reason }),
    ({ event: next }) => {
      close();
      if (next) queryClient.setQueryData(communityKeys.event(event.id), next);
      refreshLists();
      say(COMMUNITY_ANSWERS, "event.cancelDone");
    },
    { once: true },
  );
  const remove = useStaffWrite(
    `event-${event.id}`,
    (account, eventId: string) => events(account).deleteEvent({ eventId }),
    () => {
      refreshLists();
      say(COMMUNITY_ANSWERS, "event.deleted");
      // They may already be on another page: that one stays.
      if (navigation?.isFocused() ?? true) router.dismissTo(`/g/${c.handle}/events`);
    },
    { once: true },
  );
  const icon = (Icon: typeof Ban, danger = false) => (
    <Icon size={20} color={danger ? colors.danger : colors.ink} />
  );
  const manages = event.viewer?.canManage ?? false;
  const actions: SheetAction[] = [];
  if (manages && !event.cancelled)
    actions.push(
      {
        key: "edit",
        label: t("edit"),
        icon: icon(Pencil),
        onPress: () => router.push(`/g/${c.handle}/edit-event/${event.id}`),
      },
      {
        key: "cancel",
        label: t("event.cancel"),
        icon: icon(Ban),
        onPress: () => setOpen("cancel"),
      },
    );
  if (can(c, community.Permission.MODERATE_CONTENT))
    actions.push({
      key: "history",
      label: t("history.action"),
      icon: icon(History),
      onPress: () => setOpen("history"),
    });
  actions.push(
    manages
      ? {
          key: "delete",
          label: t("delete"),
          icon: icon(Trash2, true),
          destructive: true,
          onPress: () =>
            remove.ask(
              {
                title: t("event.deleteTitle"),
                description: t("event.deleteBody"),
                confirmLabel: t("delete"),
                danger: true,
              },
              event.id,
            ),
        }
      : {
          key: "report",
          label: shared("report.action"),
          icon: icon(Flag),
          onPress: () => setOpen("report"),
        },
  );
  return (
    <>
      <MoreButton testID="event-more" label={t("event.more")} onPress={() => setOpen("menu")} />
      <ActionSheet
        visible={open === "menu"}
        title={event.title}
        actions={actions}
        onClose={close}
      />
      <ReportSheet
        subject={
          open === "report" ? { type: common.SubjectType.COMMUNITY_EVENT, id: event.id } : null
        }
        onClose={close}
      />
      {open === "cancel" && (
        <ReasonDialog
          testID="event-cancel"
          title={t("event.cancelTitle")}
          description={t("event.cancelBody")}
          confirmLabel={t("event.cancel")}
          onConfirm={cancel.send}
          onClose={close}
        />
      )}
      {open === "history" && (
        <HistorySheet content={{ case: "eventId", value: event.id }} onClose={close} />
      )}
    </>
  );
}
