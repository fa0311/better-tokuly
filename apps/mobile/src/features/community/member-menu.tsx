import { useQueryClient } from "@tanstack/react-query";
import { community, fromDate } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import {
  BAN_DEFAULT,
  BAN_LENGTHS,
  communityKeys,
  dropMember,
  type MemberAction,
  memberActions,
  ROLE_KEYS,
  refreshMembership,
  storeCommunity,
  storeMember,
  TIMEOUT_DEFAULT,
  TIMEOUTS,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { router } from "expo-router";
import {
  Ban,
  Clock,
  Crown,
  MessageCircle,
  Shield,
  TimerOff,
  User,
  UserMinus,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { ChoiceChips } from "#/components/choice-chips";
import { useNameOf } from "#/components/identity";
import { Field } from "#/components/text-field";
import { messageFriend } from "#/features/friends/message";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS } from "./data";
import { ReasonDialog } from "./manage/sheets";
import { useStaffWrite } from "./manage/write";
import { useDurationLabel } from "./parts";

type Sanction = "timeout" | "remove" | "ban";

/**
 * A member's menu, as on the web: their profile, a message, and what the staff may do to them
 * (`memberActions`). Mounted open, once for each time it is asked for.
 */
export function MemberMenu({
  community: c,
  member,
}: {
  community: community.Community;
  member: community.Member;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const durationLabel = useDurationLabel();
  const queryClient = useQueryClient();
  const me = useMe();
  const [open, setOpen] = useState<"menu" | Sanction | undefined>("menu");
  const [seconds, setSeconds] = useState<number>(TIMEOUT_DEFAULT);
  const user = member.user;
  const userId = user?.id ?? "";
  const name = nameOf({ user });
  const scope = `member-${c.id}-${userId}`;

  const store = ({ member: next }: { member?: community.Member }) => {
    if (next) storeMember(queryClient, c.id, next);
  };
  const setRole = useStaffWrite(
    scope,
    (account, role: community.MemberRole) =>
      account.api
        .service(community.CommunityService)
        .setMemberRole({ communityId: c.id, userId, role }),
    (answer, role) => {
      store(answer);
      say(COMMUNITY_ANSWERS, "members.roleDone", {
        name,
        role: t(`common:people.role.${ROLE_KEYS[role]}`),
      });
    },
    { once: true },
  );
  const transfer = useStaffWrite(
    scope,
    (account, _: "transfer") =>
      account.api
        .service(community.CommunityService)
        .transferOwnership({ communityId: c.id, userId }),
    ({ community: next }) => {
      if (next) storeCommunity(queryClient, next);
      refreshMembership(queryClient, c.id);
      say(COMMUNITY_ANSWERS, "members.transferDone", { name });
    },
    { once: true },
  );
  const clearTimeout = useStaffWrite(
    scope,
    (account, _: "clearTimeout") =>
      account.api
        .service(community.CommunityModerationService)
        .clearTimeout({ communityId: c.id, userId }),
    (answer) => {
      store(answer);
      say(COMMUNITY_ANSWERS, "members.timeoutCleared", { name });
    },
    { once: true },
  );
  const sanction = useStaffWrite(
    scope,
    async (account, asked: { kind: Sanction; reason: string; seconds: number }) => {
      const service = account.api.service(community.CommunityModerationService);
      const target = { communityId: c.id, userId, reason: asked.reason };
      if (asked.kind === "timeout")
        return service.timeoutMember({ ...target, durationSeconds: asked.seconds });
      if (asked.kind === "remove") {
        await service.removeMember(target);
        return {};
      }
      await service.banMember({
        ...target,
        expiresAt:
          asked.seconds > 0 ? fromDate(new Date(Date.now() + asked.seconds * 1000)) : undefined,
      });
      return {};
    },
    (answer: { member?: community.Member }, { kind }) => {
      setOpen(undefined);
      if (kind === "timeout") store(answer);
      else dropMember(queryClient, c.id, userId);
      if (kind === "ban")
        void queryClient.invalidateQueries({ queryKey: communityKeys.bans(c.id) });
      say(
        COMMUNITY_ANSWERS,
        kind === "remove"
          ? "common:people.removed"
          : kind === "ban"
            ? "members.banDone"
            : "members.timeoutDone",
        { name },
      );
    },
  );

  const offered = memberActions(c, member, me?.user?.id, Date.now());
  const ask = (kind: Sanction, length: number) => {
    setSeconds(length);
    setOpen(kind);
  };
  const entry = (action: MemberAction): SheetAction => {
    switch (action.kind) {
      case "role":
        return {
          key: `role-${ROLE_KEYS[action.role]}`,
          label: t("members.makeRole", { role: t(`common:people.role.${ROLE_KEYS[action.role]}`) }),
          icon: <Shield size={20} color={colors.ink} />,
          onPress: () => setRole.write(action.role),
        };
      case "transfer":
        return {
          key: "transfer",
          label: t("common:people.giveOwner"),
          icon: <Crown size={20} color={colors.ink} />,
          onPress: () =>
            transfer.ask(
              {
                title: t("common:people.giveOwnerTitle", { name }),
                description: t("members.transferBody"),
                confirmLabel: t("common:people.giveOwner"),
                danger: true,
              },
              "transfer",
            ),
        };
      case "clearTimeout":
        return {
          key: "clear-timeout",
          label: t("members.clearTimeout"),
          icon: <TimerOff size={20} color={colors.ink} />,
          onPress: () => clearTimeout.write("clearTimeout"),
        };
      case "timeout":
        return {
          key: "timeout",
          label: t("members.timeout"),
          icon: <Clock size={20} color={colors.ink} />,
          onPress: () => ask("timeout", TIMEOUT_DEFAULT),
        };
      case "remove":
        return {
          key: "remove",
          label: t("common:people.remove"),
          icon: <UserMinus size={20} color={colors["word-danger"]} />,
          destructive: true,
          onPress: () => ask("remove", 0),
        };
      case "ban":
        return {
          key: "ban",
          label: t("members.ban"),
          icon: <Ban size={20} color={colors["word-danger"]} />,
          destructive: true,
          onPress: () => ask("ban", BAN_DEFAULT),
        };
    }
  };
  if (!user) return null;
  // A dialog goes with the right to answer it: the viewer's role may change while it is open.
  const asking =
    open !== "menu" && offered.some(({ kind }) => kind === open) ? (open as Sanction) : undefined;
  const lengths = asking === "timeout" ? TIMEOUTS : asking === "ban" ? BAN_LENGTHS : undefined;
  return (
    <>
      <ActionSheet
        visible={open === "menu"}
        title={name}
        onClose={() => setOpen(undefined)}
        actions={[
          {
            key: "profile",
            label: t("members.profile"),
            icon: <User size={20} color={colors.ink} />,
            onPress: () => router.push(`/u/${user.handle}`),
          },
          ...(messageTo(user, member.reach, "app")
            ? [
                {
                  key: "message",
                  label: t("members.message"),
                  icon: <MessageCircle size={20} color={colors.ink} />,
                  onPress: () => void messageFriend(userId),
                },
              ]
            : []),
          ...offered.map(entry),
        ]}
      />
      {asking && (
        <ReasonDialog
          testID={`member-${asking}`}
          title={t(asking === "remove" ? "common:people.removeTitle" : `members.${asking}Title`, {
            name,
          })}
          description={t(`members.${asking}Body`)}
          confirmLabel={t(asking === "remove" ? "common:people.remove" : `members.${asking}`)}
          required={asking === "ban"}
          danger={asking !== "timeout"}
          onConfirm={(reason) => sanction.send({ kind: asking, reason, seconds })}
          onClose={() => setOpen(undefined)}
        >
          {lengths && (
            <Field label={t("members.length")}>
              <ChoiceChips
                wrap
                testID="member-length"
                label={t("members.length")}
                options={lengths.map((value) => ({ value, label: durationLabel(value) }))}
                value={seconds}
                onChange={(next) => {
                  if (!sanction.isPending) setSeconds(next);
                }}
              />
            </Field>
          )}
        </ReasonDialog>
      )}
    </>
  );
}
