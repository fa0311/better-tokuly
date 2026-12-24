import { useQuery } from "@tanstack/react-query";
import { type common, identity, isNotFound, toDate } from "@tokuly/api";
import { profileQuery, relationshipOf } from "@tokuly/core/profile";
import { Music, Pencil } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { BeingChecked } from "#/components/being-checked";
import { BotMark, nameOf, UserHandle, UserLink, UserName } from "#/components/identity";
import {
  ProfileActionLink,
  ProfileCount,
  ProfileCounts,
  ProfileFailed,
  ProfileLayout,
  ProfileLinks,
  ProfileMissing,
  ProfileMoreButton,
  ProfileOwnerOnly,
  ProfileSkeleton,
  ProfileTabs,
} from "#/components/profile";
import { Avatar } from "#/components/ui/avatar";
import { useCreateSubject } from "#/features/create/store";
import { EmojiText } from "#/features/emoji";
import { TextLinkCard, useSlotMenu } from "#/features/engagement";
import { ActionButtons, ActionMain } from "#/features/engagement/action-buttons";
import { FriendButton, ProfileFollowButton, useFriendMenu } from "#/features/friends";
import { useFriendActions } from "#/features/friends/actions/use-friend-actions";
import { useFormatDistance } from "#/features/settings/preferences";
import { StoryRing } from "#/features/stories";
import { profileClient } from "#/lib/api";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { useOwnPicture } from "#/lib/withheld";
import {
  type ProfileSectionProps,
  ProfileSlotView,
  profileTabs,
  useProfileMenu,
} from "#/seams/profile";
import { useGuest } from "#/stores/session";

/**
 * A person's profile: who they are, how the viewer is tied to them, what one
 * can do, and what every feature shows of them (`#/seams/profile`), in the
 * shared `ProfileLayout`. `hub` takes the place of their lists on the own
 * profile at `/me`, which leads to the full page.
 */
export function ProfileScreen({
  handle,
  hub,
  tab,
  onTab,
}: {
  handle: string;
  hub?: ReactNode;
  /** The open tab's id (`?tab=`); the first tab when none. */
  tab?: string;
  /** Opens another tab (`undefined`: the first). */
  onTab?(tab: string | undefined): void;
}) {
  const { t } = useTranslation("profile");
  const { data, isPending, error, refetch } = useQuery(profileQuery(profileClient, handle));
  const profile = data?.profile;
  if (isPending) return <ProfileSkeleton />;
  // Offline or a server error is not "no such person": it says so and can be tried again.
  if (!profile?.user && error && !isNotFound(error))
    return <ProfileFailed error={error} retry={() => void refetch()} namespace="profile" />;
  if (!profile?.user) return <ProfileMissing emoji="🧭" title={t("notFound")} />;
  return <PersonProfile profile={profile} user={profile.user} hub={hub} tab={tab} onTab={onTab} />;
}

function PersonProfile({
  profile,
  user,
  hub,
  tab,
  onTab,
}: {
  profile: identity.Profile;
  user: common.UserSummary;
  hub?: ReactNode;
  tab?: string;
  onTab?(tab: string | undefined): void;
}) {
  const formatDistance = useFormatDistance();
  const { t, i18n } = useTranslation("profile");
  const { isSelf, isFriend } = relationshipOf(profile);
  const avatarPicture = useOwnPicture(user.avatar, isSelf, pictureUrl(user.avatar, 96));
  const bannerPicture = useOwnPicture(profile.banner, isSelf, profile.banner?.url);
  const blocked = profile.relationship === identity.Relationship.BLOCKED;
  // What every feature's profile section is handed (`src/features/<area>/profile.tsx`).
  const section: ProfileSectionProps = { profile, user, isSelf, isFriend };

  // Count the visit once per open profile (the server de-duplicates per day); a guest's is not counted.
  const userId = user.id;
  const guest = useGuest();
  useCreateSubject(() => (isFriend ? { friend: user } : {}));
  useEffect(() => {
    if (!isSelf && !guest)
      void profileClient()
        .recordProfileView({ userId })
        .catch(() => {});
  }, [userId, isSelf, guest]);

  const { offers, runs, dialogs } = useFriendActions(
    { user, relationship: profile.relationship, reach: profile.reach },
    "profile",
  );
  const [first, ...rest] = offers.front;
  const entries = useSlotMenu(
    offers.more.filter((slot) => slot.id !== "report"),
    runs,
  );
  const report = useSlotMenu(
    offers.more.filter((slot) => slot.id === "report"),
    runs,
  );
  const friend = useFriendMenu(user, profile.relationship);
  const features = useProfileMenu(section);
  // What the menu of a profile has of its own stands before the report, which is always the last.
  const more = isSelf
    ? entries
    : [...entries, ...features.actions, ...friend.remove, ...friend.block, ...report];

  // Nothing of a blocked person is shown, and the server would not hand it out.
  const tabs = hub || blocked ? [] : profileTabs(section);
  const open = tabs.find((each) => each.id === tab) ?? tabs[0];

  const stats = profile.stats;
  const friendsSince = toDate(profile.friendsSince);
  const status = profile.status;

  const primary = isSelf ? (
    <ProfileActionLink
      link={{ to: "/settings/profile" }}
      icon={<Pencil className="size-4" />}
      testId="profile-edit"
    >
      {t("actions.editProfile")}
    </ProfileActionLink>
  ) : blocked ? null : isFriend ? (
    first && <ActionMain slot={first} runs={runs} />
  ) : (
    <FriendButton user={user} relationship={profile.relationship} reach={profile.reach} />
  );
  const secondary =
    isSelf || blocked ? null : <ProfileFollowButton profile={profile} user={user} />;
  // A friend's first action is the main one; becoming friends is, for anyone else.
  const beside = isSelf || blocked ? [] : isFriend ? rest : offers.front;
  // While the person has stories to show, their face is ringed and plays them.
  const avatar = (
    <span className="relative block w-fit">
      <Avatar
        key={String(avatarPicture.withheld)}
        user={user}
        size="xl"
        outlined
        className="block [&>span]:size-28 [&>span]:rounded-[2rem]"
      />
      {avatarPicture.withheld && <BeingChecked className="rounded-[2rem] border-2 border-ink" />}
    </span>
  );

  return (
    <ProfileLayout
      testId="profile-page"
      banner={{
        url: profile.banner?.url,
        color: user.avatar?.dominantColor,
        over: bannerPicture.withheld && <BeingChecked />,
      }}
      face={
        hub ? (
          // On じぶん the face and the name lead to the full profile.
          <UserLink
            user={user}
            aria-label={t("actions.view")}
            className="inline-block rounded-[2rem]"
          >
            {avatar}
          </UserLink>
        ) : (
          <StoryRing user={user}>{avatar}</StoryRing>
        )
      }
      name={<UserName user={user} link={Boolean(hub)} />}
      handle={
        <>
          <UserHandle user={user} />
          {profile.extras?.pronouns && (
            <span className="text-sm text-ink-faint">{profile.extras.pronouns}</span>
          )}
        </>
      }
      facts={
        profile.bot &&
        (!user.bot || profile.botOwner) && (
          <>
            {!user.bot && <BotMark />}
            {profile.botOwner && (
              <UserLink
                user={profile.botOwner}
                className="text-sm font-bold text-ink-soft underline-offset-4 hover:underline"
              >
                {t("botOwner", { handle: profile.botOwner.handle })}
              </UserLink>
            )}
          </>
        )
      }
      bio={
        profile.bio && (
          <>
            <EmojiText text={profile.bio} />
            <TextLinkCard text={profile.bio} className="mt-2" />
          </>
        )
      }
      counts={
        <ProfileCounts>
          {stats && (
            <ProfileCount
              value={stats.friendCount}
              label={t("stats.friends", { count: stats.friendCount })}
              // The own friends are a list of their own; someone else's are theirs to keep.
              link={isSelf ? { to: "/friends" } : undefined}
              testId="profile-friends"
            />
          )}
          <ProfileSlotView slot="stat" {...section} />
        </ProfileCounts>
      }
      primary={primary}
      secondary={secondary}
      more={
        <>
          <ActionButtons raised slots={beside} runs={runs} />
          <ProfileMoreButton about={nameOf({ user })} actions={more} />
          {dialogs}
          {friend.dialogs}
          {features.dialogs}
        </>
      }
      about={
        <>
          {(status?.emoji || status?.text) && (
            <p className="sticker-sm mt-4 inline-flex max-w-full items-center gap-2 rounded-full bg-surface px-4 py-1.5 text-sm font-bold">
              <span>{status.emoji}</span>
              <span className="truncate">
                <EmojiText text={status.text} />
              </span>
            </p>
          )}
          {/* What features say about the person right now (勉強中, the class that is on). */}
          <ProfileSlotView slot="status" {...section} />
          <Ties profile={profile} friendsSince={friendsSince} language={i18n.language} />
        </>
      }
      links={
        // On じぶん the hub below holds the way into each area.
        !hub && (
          <ProfileLinks>
            <ProfileSlotView slot="link" {...section} />
          </ProfileLinks>
        )
      }
      ownerOnly={
        isSelf &&
        stats && (
          <ProfileOwnerOnly>
            <ProfileCount
              value={stats.introCount}
              label={t("stats.intros", { count: stats.introCount })}
            />
            <ProfileCount
              value={Number(stats.profileViewCount)}
              label={t("stats.views", { count: Number(stats.profileViewCount) })}
            />
            <ProfileCount
              value={stats.bumpCount}
              label={t("stats.bumps", { count: stats.bumpCount })}
            />
            <ProfileSlotView slot="own" {...section} />
          </ProfileOwnerOnly>
        )
      }
      tabs={
        open && (
          <ProfileTabs
            tabs={tabs}
            value={open.id}
            onChange={(next) => onTab?.(next === tabs[0]?.id ? undefined : next)}
          />
        )
      }
      cards={
        <>
          {/* Cards of features: ひま right now, countdowns, highlights, the プロフ帳. */}
          <ProfileSlotView slot="card" {...section} />
          {profile.distanceMeters !== undefined && (
            <p className="sticker-sm mt-5 rounded-2xl bg-lime px-4 py-3 font-black text-[#17122b]">
              {t("distance", { distance: formatDistance(profile.distanceMeters) })}
            </p>
          )}
          <NowPlaying profile={profile} />
          {stats && stats.daysSinceJoined > 0 && (
            <p className="mt-5 text-sm font-bold text-ink-soft">
              🎂 {t("joined", { name: nameOf({ user }), count: stats.daysSinceJoined })}
            </p>
          )}
        </>
      }
    >
      {hub ?? (open && <open.Component {...section} />)}
    </ProfileLayout>
  );
}

/** How the viewer and the person are tied: friends since, best friend, the friends they share. */
function Ties({
  profile,
  friendsSince,
  language,
}: {
  profile: identity.Profile;
  friendsSince: Date | undefined;
  language: string;
}) {
  const { t } = useTranslation("profile");
  const { isSelf, isFriend } = relationshipOf(profile);
  if (isSelf) return null;
  const mutual = profile.mutualFriendCount > 0;
  if (!(isFriend && friendsSince) && !profile.bestFriend && !mutual) return null;
  return (
    <div className="mt-4 flex flex-col gap-1 text-sm font-bold text-ink-soft">
      {isFriend && friendsSince && (
        <p>🤝 {t("friendsSince", { date: friendsSince.toLocaleDateString(language) })}</p>
      )}
      {profile.bestFriend && <p>💜 {t("bestFriend")}</p>}
      {mutual && (
        <p className="flex items-center gap-2">
          <span className="flex -space-x-2">
            {profile.mutualFriends.slice(0, 5).map((friend) => (
              <Avatar key={friend.id} user={friend} size="xs" />
            ))}
          </span>
          {t("mutual", { count: profile.mutualFriendCount })}
        </p>
      )}
    </div>
  );
}

/** What the person listens to now (friends and themselves only: the server decides). */
function NowPlaying({ profile }: { profile: identity.Profile }) {
  const { t } = useTranslation("profile");
  const playing = profile.nowPlaying;
  if (!playing?.title) return null;
  return (
    <a
      href={playing.trackUrl || undefined}
      target="_blank"
      rel="noreferrer"
      className="sticker mt-5 flex items-center gap-3 rounded-card bg-surface p-3"
    >
      {playing.artworkUrl ? (
        <img src={playing.artworkUrl} alt="" className="size-14 rounded-xl object-cover" />
      ) : (
        <div className="grid size-14 place-items-center rounded-xl bg-mint text-[#17122b]">
          <Music className="size-6" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-black text-success">{t("nowPlaying")}</p>
        <p className="truncate font-black">{playing.title}</p>
        <p className="truncate text-sm text-ink-soft">{playing.artist}</p>
      </div>
    </a>
  );
}
