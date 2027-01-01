import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { community } from "@tokuly/api";
import { BELONGED } from "@tokuly/core/actions";
import {
  categoryOf,
  communityKeys,
  goneOnceLeft,
  imageUrl,
  isStaff,
  mayLeave,
  ROLE_KEYS,
  refreshMembership,
  storeCommunity,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { Bell, CheckCheck, Clock, DoorOpen, Settings, ShieldAlert } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { ABOVE_FACE, OwnBackdrop, OwnFace } from "#/components/being-checked";
import { RoleChip } from "#/components/identity";
import { ProfileCount, ProfileCounts, ProfileLayout } from "#/components/profile";
import { RelationButton } from "#/components/relation-button";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import type { MenuAction } from "#/components/ui/menu";
import { Notice } from "#/components/ui/notice";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiText } from "#/features/emoji";
import { TextLinkCard } from "#/features/engagement";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boardClient, communityClient, NS } from "./api";
import { CommunityActions } from "./community-actions";
import { useReadsMembers } from "./context";
import { useJoin } from "./join";
import { CommunityIcon, TagList, useWhen, VisibilityChip } from "./parts";

const S = community.MembershipStatus;
const V = community.CommunityVisibility;

/**
 * A community's page in the one profile layout: what it is, the viewer's tie
 * to it (参加) and the staff's ways in, then `tabs` and the page below them.
 */
export function CommunityProfile({
  community: c,
  channelId,
  tabs,
  aside,
  children,
}: {
  community: community.Community;
  /** The channel its board shows: a thread started from the page starts there. */
  channelId?: string;
  tabs?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const membership = useMembership(c);
  const readsMembers = useReadsMembers(c);
  const category = categoryOf(c.category);
  // Whoever could have chosen its pictures: only the one who did is told.
  const staff = isStaff(c);
  const banner = imageUrl(c.banner, 1280) ?? undefined;
  return (
    <ProfileLayout
      testId="community-page"
      wide
      banner={{
        url: banner,
        color: "var(--brand-soft)",
        over: (
          <OwnBackdrop image={c.banner} mine={staff} url={banner} checkedClassName={ABOVE_FACE} />
        ),
      }}
      face={
        <OwnFace
          image={c.icon}
          mine={staff}
          url={imageUrl(c.icon, 112) ?? undefined}
          checkedClassName="rounded-[2rem]"
        >
          <CommunityIcon community={c} size="xl" />
        </OwnFace>
      }
      name={<EmojiText text={c.name} />}
      handle={<span className="truncate">+{c.handle}</span>}
      facts={
        <>
          <Chip>
            <span aria-hidden>{category.emoji}</span>
            {t(`category.${category.key}`)}
          </Chip>
          <VisibilityChip visibility={c.visibility} />
          {c.viewer && <RoleChip personRole={ROLE_KEYS[c.viewer.role]} />}
          {c.schoolName && <Chip>🏫 {c.schoolName}</Chip>}
        </>
      }
      bio={
        c.description && (
          <>
            <EmojiText text={c.description} />
            <TextLinkCard text={c.description} preview={c.linkPreview} className="mt-2" />
          </>
        )
      }
      counts={
        <ProfileCounts>
          <ProfileCount
            value={c.memberCount}
            label={t("profile.members", { count: Number(c.memberCount) })}
            link={
              readsMembers
                ? { to: "/g/$handle", params: { handle: c.handle }, search: { tab: "members" } }
                : undefined
            }
          />
        </ProfileCounts>
      }
      primary={membership.primary}
      more={
        <>
          {membership.manage}
          {membership.dialogs}
        </>
      }
      about={
        <>
          <TagList tags={c.tags} className="mt-3" />
          <StandingNotice community={c} />
          <div className="mt-4">
            <CommunityActions community={c} channelId={channelId} />
          </div>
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
 * leaving), `manage` the staff's way in. Render `dialogs` once.
 */
export function useMembership(c: community.Community): {
  primary: ReactNode;
  manage: ReactNode;
  dialogs: ReactNode;
} {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const status = c.viewer?.status ?? S.NONE;
  const joining = useJoin(c);

  const leave = useMutation({
    mutationFn: () => communityClient().leaveCommunity({ communityId: c.id }),
    onSuccess: () => {
      refreshMembership(queryClient, c.id);
      say(COMMUNITY_ANSWERS, "common:people.left");
      if (goneOnceLeft(c)) void navigate({ to: BELONGED.community.list });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const markRead = useMutation({
    mutationFn: () => boardClient().markRead({ target: { case: "communityId", value: c.id } }),
    onSuccess: () => {
      refreshMembership(queryClient, c.id);
      say(COMMUNITY_ANSWERS, "read.done");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });

  const own: MenuAction[] = [
    { label: t("notify.title"), icon: <Bell />, onSelect: () => setSettings(true) },
    { label: t("read.all"), icon: <CheckCheck />, onSelect: () => markRead.mutate() },
  ];
  if (mayLeave(c))
    own.push({
      label: t("common:people.leave"),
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

  const manage = status === S.MEMBER && isStaff(c) && (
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
  );

  return {
    primary,
    manage,
    dialogs: (
      <>
        <MembershipSettings community={c} open={settings} onOpenChange={setSettings} />
        <ConfirmDialog
          open={leaving}
          onOpenChange={setLeaving}
          title={t("common:people.leaveTitle", { name: c.name })}
          description={c.visibility === V.PUBLIC ? t("leave.body") : t("leave.bodyClosed")}
          confirmLabel={t("common:people.leave")}
          danger
          send={() => leave.mutateAsync()}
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
