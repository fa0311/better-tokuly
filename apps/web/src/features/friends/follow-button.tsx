import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, type identity, social, toDate } from "@tokuly/api";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { BellRing, Clock, UserMinus, VolumeX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { RelationButton } from "#/components/relation-button";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useUntilReread } from "#/lib/until-reread";
import { useTranslation } from "#/lib/use-translation";
import { relationChanged } from "#/seams/relation-changed";
import {
  followClient,
  followKeys,
  refreshFollows,
  summaryFromProfile,
  takesNoFollow,
  useFollowSummary,
} from "./follow-data";

const NS = { namespace: "follows" };

/** Mute lengths offered, in seconds (0 = until unmuted). */
const MUTE_SECONDS = [
  { key: "hour", seconds: 3600 },
  { key: "day", seconds: 86_400 },
  { key: "week", seconds: 604_800 },
  { key: "forever", seconds: 0 },
] as const;

/**
 * フォロー / フォローバック / 申請中 / フォロー中 / 相互フォロー for one person,
 * as a `RelationButton`. Following someone opens
 * a sheet with their notifications, mute and unfollow; a pending request can
 * be withdrawn. Renders nothing for the viewer and for someone they blocked.
 */
export function FollowButton({
  user,
  relation,
  locked,
  size = "sm",
  block,
  quiet,
  className,
}: {
  user: common.UserSummary;
  relation: social.FollowRelation | undefined;
  /** The account approves its followers (known on profiles; lists learn it on follow). */
  locked?: boolean;
  size?: "sm" | "md";
  block?: boolean;
  /** Beside the page's main action: the quiet look (`RelationButton`). */
  quiet?: boolean;
  className?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  const shown = relation?.following ?? social.FollowState.NONE;
  // What the last tap made of it, until the lists that carry `relation` have re-read.
  const [state, setState] = useUntilReread(shown);
  const [sheet, setSheet] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const follow = useMutation({
    mutationFn: () => followClient().follow({ target: { case: "userId", value: user.id } }),
    onSuccess: (response) => {
      setState(response.state);
      if (response.state === social.FollowState.FOLLOWING) relationChanged(queryClient);
      say(
        FRIENDS_ANSWERS,
        response.state === social.FollowState.REQUESTED ? "toast.requested" : "toast.followed",
        { name: nameOf({ user }) },
      );
      return refreshFollows(queryClient);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });
  const unfollow = useMutation({
    mutationFn: () => followClient().unfollow({ userId: user.id }),
    onSuccess: () => {
      setState(social.FollowState.NONE);
      relationChanged(queryClient);
      setSheet(false);
      setWithdrawing(false);
      say(
        FRIENDS_ANSWERS,
        state === social.FollowState.REQUESTED ? "toast.withdrawn" : "toast.unfollowed",
      );
      return refreshFollows(queryClient);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });

  if (!relation || relation.self || relation.blocked || user.deleted) return null;

  const following = state === social.FollowState.FOLLOWING;
  const requested = state === social.FollowState.REQUESTED;
  return (
    <>
      <RelationButton
        kind="follow"
        about={nameOf({ user })}
        state={
          following ? (relation.followsYou ? "mutual" : "active") : requested ? "requested" : "none"
        }
        reverse={relation.followsYou}
        size={size}
        block={block}
        quiet={quiet}
        className={className}
        loading={follow.isPending}
        onClick={
          following
            ? () => setSheet(true)
            : requested
              ? () => setWithdrawing(true)
              : () => follow.mutate()
        }
        data-testid="follow-button"
      />
      {following && (
        <FollowingSheet
          open={sheet}
          onOpenChange={setSheet}
          user={user}
          locked={locked}
          unfollowing={unfollow.isPending}
          onUnfollow={() => unfollow.mutate()}
        />
      )}
      {requested && (
        <ConfirmDialog
          open={withdrawing}
          onOpenChange={setWithdrawing}
          title={t("withdraw.title")}
          description={t("withdraw.body", { name: nameOf({ user }) })}
          confirmLabel={t("withdraw.confirm")}
          loading={unfollow.isPending}
          onConfirm={() => unfollow.mutate()}
        />
      )}
    </>
  );
}

/** What following someone can be tuned with: the bell, mute, and unfollow. */
function FollowingSheet({
  open,
  onOpenChange,
  user,
  locked,
  unfollowing,
  onUnfollow,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  user: common.UserSummary;
  locked?: boolean;
  unfollowing: boolean;
  onUnfollow(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("follows");
  const queryClient = useQueryClient();
  // The prefs are the viewer's own: read them when the sheet opens.
  const summary = useFollowSummary(open ? user.id : undefined);
  const prefs = summary.data?.prefs;
  const isLocked = locked ?? summary.data?.locked ?? false;

  const update = useMutation({
    mutationFn: (input: {
      muted?: boolean;
      muteSeconds?: bigint;
      notifyLevel?: social.FollowNotifyLevel;
    }) => followClient().updateFollowPrefs({ userId: user.id, ...input }),
    onSuccess: (response, input) => {
      queryClient.setQueryData<social.FollowSummary | undefined>(
        followKeys.summary(user.id),
        (current) => (current ? { ...current, prefs: response.prefs } : current),
      );
      if (input.muted !== undefined)
        say(FRIENDS_ANSWERS, input.muted ? "toast.muted" : "toast.unmuted");
      return queryClient.invalidateQueries({ queryKey: followKeys.lists });
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });

  const mutedUntil = prefs?.mutedUntil ? toDate(prefs.mutedUntil) : undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("sheet.title", { name: nameOf({ user }) })}
      description={t("sheet.lead")}
    >
      <div className="flex flex-col gap-5">
        <SwitchRow
          label={
            <span className="inline-flex items-center gap-2">
              <BellRing className="size-4" aria-hidden />
              {t("sheet.notify")}
            </span>
          }
          hint={t("sheet.notifyHint")}
          checked={prefs?.notifyLevel === social.FollowNotifyLevel.ALL}
          disabled={!prefs || update.isPending}
          onChange={(on) =>
            update.mutate({
              notifyLevel: on ? social.FollowNotifyLevel.ALL : social.FollowNotifyLevel.NONE,
            })
          }
        />

        <section aria-labelledby="follow-mute-title" className="px-3">
          <h3 id="follow-mute-title" className="flex items-center gap-2 font-bold">
            <VolumeX className="size-4" aria-hidden />
            {t("sheet.mute")}
          </h3>
          <p className="text-sm text-ink-soft">{t("sheet.muteHint")}</p>
          {prefs?.muted ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-sm font-black text-[#17122b]">
                <Clock className="size-4" aria-hidden />
                {mutedUntil
                  ? t("sheet.mutedUntil", {
                      when: mutedUntil.toLocaleString(i18n.language, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                    })
                  : t("sheet.mutedForever")}
              </span>
              <Button
                size="sm"
                variant="secondary"
                loading={update.isPending}
                onClick={() => update.mutate({ muted: false })}
              >
                {t("sheet.unmute")}
              </Button>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MUTE_SECONDS.map((option) => (
                <Button
                  key={option.key}
                  size="sm"
                  variant="secondary"
                  disabled={!prefs || update.isPending}
                  onClick={() =>
                    update.mutate({ muted: true, muteSeconds: BigInt(option.seconds) })
                  }
                >
                  {t(`sheet.muteFor.${option.key}`)}
                </Button>
              ))}
            </div>
          )}
        </section>

        <div className="border-t-2 border-line pt-4">
          {isLocked && <p className="mb-2 px-3 text-sm text-ink-soft">{t("sheet.lockedNote")}</p>}
          <Button
            block
            variant="danger"
            icon={<UserMinus className="size-4" />}
            loading={unfollowing}
            onClick={onUnfollow}
          >
            {t("sheet.unfollow")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/** The follow button of a profile, beside its main action: the profile's own numbers first, then the live summary. */
export function ProfileFollowButton({
  profile,
  user,
  size = "md",
}: {
  profile: identity.Profile;
  user: common.UserSummary;
  size?: "sm" | "md";
}) {
  const summary = useFollowSummary(user.id, summaryFromProfile(profile)).data;
  if (!summary || takesNoFollow(profile, summary)) return null;
  return (
    <FollowButton
      user={user}
      relation={summary.relation}
      locked={summary.locked}
      size={size}
      quiet
    />
  );
}
