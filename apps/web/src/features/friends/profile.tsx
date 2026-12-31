import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { ProfileCount } from "#/components/profile";
import { Avatar } from "#/components/ui/avatar";
import { Held, usePlace } from "#/components/ui/held";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { summaryFromProfile, useFollowSummary } from "./follow-data";

/** The profile's follow numbers and relation: the card's values first, then the live summary. */
function useProfileFollows({ profile, user }: ProfileSectionProps) {
  return useFollowSummary(user.id, summaryFromProfile(profile));
}

/** Two of the header's numbers: followers and following, each opening its list. */
function FollowStats(props: ProfileSectionProps) {
  const { t } = useTranslation("follows");
  const { data: summary } = useProfileFollows(props);
  if (!summary) return null;
  const handle = props.user.handle;
  return (
    <>
      <ProfileCount
        value={summary.followerCount}
        label={t("stats.followers", { count: summary.followerCount })}
        link={{ to: "/u/$handle/followers", params: { handle } }}
        testId="profile-followers"
      />
      <ProfileCount
        value={summary.followingCount}
        label={t("stats.following")}
        link={{ to: "/u/$handle/following", params: { handle } }}
        testId="profile-following"
      />
    </>
  );
}

/** "フォローされているよ", the lock, and "followed by A, B and N others". */
function FollowContext(props: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  // Unread is quiet: the profile is whole without who follows whom; the lists say it.
  const { data, read } = useProfileFollows(props);
  const place = usePlace(read);
  if (props.isSelf) return null;
  // The profile knows the numbers, only this answer who of them the viewer knows.
  if (place === "waiting") return <Held />;
  const summary = place === "missed" ? summaryFromProfile(props.profile) : data;
  if (!summary) return null;
  const known = summary.knownFollowers;
  const others = Math.max(0, summary.knownFollowerCount - known.length);
  const followsYou = summary.relation?.followsYou;
  if (!followsYou && !summary.locked && known.length === 0) return null;
  return (
    <div className="mt-4 flex flex-col gap-2">
      {(followsYou || summary.locked) && (
        <div className="flex flex-wrap gap-2">
          {followsYou && (
            <span className="sticker-sm inline-flex h-7 items-center rounded-full bg-sky px-3 text-xs font-black text-[#17122b]">
              {t("tag.followsYou")}
            </span>
          )}
          {summary.locked && (
            <span className="sticker-sm inline-flex h-7 items-center gap-1 rounded-full bg-surface px-3 text-xs font-black">
              <Lock className="size-3.5" aria-hidden />
              {t("tag.locked")}
            </span>
          )}
        </div>
      )}
      {known.length > 0 && (
        <Link
          to="/u/$handle/known-followers"
          params={{ handle: props.user.handle }}
          className="flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-ink"
          data-testid="profile-known-followers"
        >
          <span className="flex -space-x-2">
            {known.slice(0, 3).map((follower) => (
              <Avatar key={follower.id} user={follower} size="xs" outlined />
            ))}
          </span>
          <span className="min-w-0">
            {others > 0
              ? t("known.withOthers", {
                  names: known
                    .map((follower) => nameOf({ user: follower }))
                    .join(t("known.separator")),
                  count: others,
                })
              : t("known.only", {
                  names: known
                    .map((follower) => nameOf({ user: follower }))
                    .join(t("known.separator")),
                })}
          </span>
        </Link>
      )}
    </div>
  );
}

export default [
  { id: "friends-follow-context", slot: "status", order: 5, Component: FollowContext },
  { id: "friends-follow-stats", slot: "stat", order: 5, Component: FollowStats },
] satisfies ProfileSection[];
