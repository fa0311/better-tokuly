import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, community } from "@tokuly/api";
import {
  can,
  categoryOf,
  communityHref,
  communityKeys,
  imageUrl,
  isStaff,
  refreshMembership,
  storeCommunity,
} from "@tokuly/core/community";
import { Bell, CheckCheck, Clock, DoorOpen, Settings, ShieldAlert, UserPlus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import {
  ProfileCount,
  ProfileCounts,
  ProfileLayout,
  ProfileMoreButton,
} from "#/components/profile";
import { RelationButton } from "#/components/relation-button";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import type { MenuAction } from "#/components/ui/menu";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { boardClient, communityClient, NS } from "./api";
import { useJoin } from "./join";
import { CommunityIcon, Notice, RoleChip, TagList, useWhen, VisibilityChip } from "./parts";
import { useShareMenu } from "./share";

const S = community.MembershipStatus;
const V = community.CommunityVisibility;
const P = community.Permission;

/**
 * A community's page in the one profile layout: what it is, the viewer's tie
 * to it (参加) and the staff's ways in, then `tabs` and the page below them.
 */
export function CommunityProfile({
  community: c,
  tabs,
  aside,
  children,
}: {
  community: community.Community;
  tabs?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const membership = useMembership(c);
  const category = categoryOf(c.category);
  return (
    <ProfileLayout
      testId="community-page"
      wide
      banner={{ url: imageUrl(c.banner, 1280) ?? undefined, color: "var(--brand-soft)" }}
      face={<CommunityIcon community={c} size="xl" />}
      name={<EmojiText text={c.name} />}
      handle={<span className="truncate">+{c.handle}</span>}
      facts={
        <>
          <Chip>
            <span aria-hidden>{category.emoji}</span>
            {t(`category.${category.key}`)}
          </Chip>
          <VisibilityChip visibility={c.visibility} />
          {c.viewer && <RoleChip role={c.viewer.role} />}
          {c.schoolName && <Chip>🏫 {c.schoolName}</Chip>}
        </>
      }
      bio={c.description && <EmojiText text={c.description} />}
      counts={
        <ProfileCounts>
          <ProfileCount value={c.memberCount} label={t("profile.members")} />
        </ProfileCounts>
      }
      primary={membership.primary}
      secondary={membership.secondary}
      more={
        <>
          <ProfileMoreButton about={c.name} actions={membership.more} />
          {membership.dialogs}
        </>
      }
      about={
        <>
          <TagList tags={c.tags} className="mt-3" />
          <StandingNotice community={c} />
        </>
      }
      tabs={tabs}
      aside={aside}
    >
      {children}
    </ProfileLayout>
  );
}

/** What the viewer should know about their own standing: banned, timed out, waiting. */
function StandingNotice({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const when = useWhen();
  const viewer = c.viewer;
  if (!viewer) return null;
  if (viewer.status === S.BANNED) {
    const until = viewer.banExpiresAt ? Number(viewer.banExpiresAt.seconds) * 1000 : 0;
    return (
      <Notice tone="warn" icon={<ShieldAlert />} className="mt-4">
        <p className="font-bold">{t("ban.you")}</p>
        {viewer.banReason && <p>{t("ban.reason", { reason: viewer.banReason })}</p>}
        <p>{until ? t("ban.until", { time: when(until) }) : t("ban.forever")}</p>
      </Notice>
    );
  }
  const timeout = viewer.timeoutUntil ? Number(viewer.timeoutUntil.seconds) * 1000 : 0;
  if (timeout > Date.now())
    return (
      <Notice tone="warn" icon={<Clock />} className="mt-4">
        {t("timeout.you", { time: when(timeout) })}
      </Notice>
    );
  if (viewer.status === S.REQUESTED)
    return (
      <Notice icon={<Clock />} className="mt-4">
        {t("join.requestedHint")}
      </Notice>
    );
  return null;
}

/**
 * The viewer and a community: `primary` is the `RelationButton` (参加 /
 * 参加を申請 / 申請中 / 参加中, whose menu holds a member's own settings and
 * leaving), `secondary` the staff's ways in (invite, manage), `more` a member's
 * inviting, the share and report entries. Render `dialogs` once.
 */
export function useMembership(c: community.Community): {
  primary: ReactNode;
  secondary: ReactNode;
  more: MenuAction[];
  dialogs: ReactNode;
} {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const status = c.viewer?.status ?? S.NONE;
  const joining = useJoin(c);
  const share = useShareMenu({
    path: communityHref(c.handle),
    title: c.name,
    subject: { type: common.SubjectType.COMMUNITY, id: c.id },
    share: c.visibility !== V.HIDDEN,
    report: c.viewer?.role !== community.MemberRole.OWNER,
  });

  const leave = useMutation({
    mutationFn: () => communityClient().leaveCommunity({ communityId: c.id }),
    onSuccess: () => {
      setLeaving(false);
      refreshMembership(queryClient, c.id);
      toast(t("leave.done"));
      if (c.visibility === V.HIDDEN) void navigate({ to: "/communities" });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const markRead = useMutation({
    mutationFn: () => boardClient().markRead({ target: { case: "communityId", value: c.id } }),
    onSuccess: () => {
      refreshMembership(queryClient, c.id);
      toast.success(t("read.done"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });

  const own: MenuAction[] = [
    { label: t("notify.title"), icon: <Bell />, onSelect: () => setSettings(true) },
    { label: t("read.all"), icon: <CheckCheck />, onSelect: () => markRead.mutate() },
  ];
  if (c.viewer?.role !== community.MemberRole.OWNER)
    own.push({
      label: t("leave.action"),
      icon: <DoorOpen />,
      danger: true,
      onSelect: () => setLeaving(true),
    });

  const primary =
    status === S.BANNED ? null : (
      <RelationButton
        kind="join"
        about={c.name}
        state={joining.state}
        reverse={c.visibility !== V.PUBLIC}
        size="sm"
        loading={joining.loading}
        onClick={joining.press}
        actions={status === S.MEMBER ? own : undefined}
        data-testid="join-button"
      />
    );

  const mayInvite = status === S.MEMBER && can(c, P.CREATE_INVITE);
  const invite: MenuAction = {
    label: t("invite.action"),
    icon: <UserPlus />,
    onSelect: () =>
      void navigate({
        to: "/g/$handle/manage/$section",
        params: { handle: c.handle, section: "invites" },
      }),
  };

  // The staff's only: what joining adds for a member (inviting) is in the more menu, so the row of
  // buttons under the finger is the same before and after 参加.
  const secondary = status === S.MEMBER && isStaff(c) && (
    <>
      {mayInvite && (
        <Button
          variant="secondary"
          size="sm"
          icon={<UserPlus className="size-4" />}
          onClick={invite.onSelect}
        >
          {invite.label}
        </Button>
      )}
      <span className="relative">
        <Button
          variant="secondary"
          size="icon-sm"
          aria-label={t("manage.title")}
          onClick={() => void navigate({ to: "/g/$handle/manage", params: { handle: c.handle } })}
        >
          <Settings className="size-5" />
        </Button>
        {(c.viewer?.pendingRequestCount ?? 0) + (c.viewer?.reviewQueueCount ?? 0) > 0 && (
          <span className="pointer-events-none absolute -top-1 -right-1 size-3.5 rounded-full border-2 border-surface bg-pink" />
        )}
      </span>
    </>
  );

  return {
    primary,
    secondary,
    more: [...(mayInvite && !isStaff(c) ? [invite] : []), ...share.actions],
    dialogs: (
      <>
        {share.sheets}
        <MembershipSettings community={c} open={settings} onOpenChange={setSettings} />
        <ConfirmDialog
          open={leaving}
          onOpenChange={setLeaving}
          title={t("leave.title", { name: c.name })}
          description={c.visibility === V.PUBLIC ? t("leave.body") : t("leave.bodyClosed")}
          confirmLabel={t("leave.action")}
          danger
          loading={leave.isPending}
          onConfirm={() => leave.mutate()}
        />
        {joining.dialogs}
      </>
    ),
  };
}

const LEVELS = [
  { value: community.NotificationLevel.ALL, key: "all" },
  { value: community.NotificationLevel.MENTIONS, key: "mentions" },
  { value: community.NotificationLevel.NONE, key: "none" },
] as const;

/** The member's own settings here: what they are notified about, whether the membership shows on their profile. */
function MembershipSettings({
  community: c,
  open,
  onOpenChange,
}: {
  community: community.Community;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: (change: {
      notificationLevel?: community.NotificationLevel;
      showOnProfile?: boolean;
    }) => communityClient().updateMembership({ communityId: c.id, ...change }),
    onSuccess: ({ viewer }) => {
      if (viewer) storeCommunity(queryClient, { ...c, viewer });
      void queryClient.invalidateQueries({ queryKey: communityKeys.my });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const level = c.viewer?.notificationLevel || community.NotificationLevel.ALL;
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t("notify.title")}>
      <div className="flex flex-col gap-3">
        <SelectField
          label={t("notify.level")}
          value={String(level)}
          onChange={(value) => update.mutate({ notificationLevel: Number(value) })}
          options={LEVELS.map(({ value, key }) => ({
            value: String(value),
            label: t(`notify.${key}`),
            hint: t(`notify.${key}Hint`),
          }))}
        />
        {c.visibility === V.PUBLIC && (
          <SwitchRow
            label={t("notify.showOnProfile")}
            hint={t("notify.showOnProfileHint")}
            checked={c.viewer?.showOnProfile ?? false}
            onChange={(showOnProfile) => update.mutate({ showOnProfile })}
          />
        )}
      </div>
    </Dialog>
  );
}
