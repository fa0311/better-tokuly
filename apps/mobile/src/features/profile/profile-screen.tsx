import { useQuery, useQueryClient } from "@tanstack/react-query";
import { common, engagement, identity, toDate } from "@tokuly/api";
import { engagementKeys, type Subject } from "@tokuly/core/engagement";
import { profileQuery, relationshipOf } from "@tokuly/core/profile";
import { router } from "expo-router";
import { MessageCircle, Pencil } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { nameOf, UserFace, UserName } from "#/components/identity";
import { EmptyState, ProfileSkeleton } from "#/components/page";
import {
  ProfileBio,
  ProfileCount,
  ProfileCounts,
  ProfileHandle,
  ProfileLayout,
  ProfileLinks,
  ProfileMoreButton,
  ProfileOwnerOnly,
  ProfileTabs,
} from "#/components/profile";
import { toast } from "#/components/toast";
import { ReportSheet } from "#/features/engagement/report-sheet";
import {
  FriendButton,
  messageFriend,
  ProfileFollowButton,
  useFriendMenu,
} from "#/features/friends/relation";
import { api, profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import {
  type ProfileSectionProps,
  ProfileSlotView,
  profileTabs,
  useProfileMenu,
} from "#/seams/profile";

/**
 * A person's profile in the one profile layout (`ProfileLayout`, as on the
 * web): who they are, their numbers, one main action (プロフィールを編集 for
 * oneself, メッセージ for a friend, else ともだちになる) with フォロー beside it,
 * everything else in the more sheet, the owner's own numbers in their block,
 * the features' links and cards (`#/seams/profile`), and their tabs. With a
 * `hub` (じぶん) the hub takes the place of the links and the tabs.
 */
export function ProfileScreen({ handle, hub }: { handle: string; hub?: ReactNode }) {
  const { t } = useTranslation("profile");
  const { data, isPending, isError } = useQuery({
    ...profileQuery(profileClient, handle),
    enabled: Boolean(handle),
  });
  if (isPending) return <ProfileSkeleton />;
  const profile = data?.profile;
  if (isError || !profile?.user) return <EmptyState emoji="🫥" title={t("notFound")} />;
  return <PersonProfile profile={profile} user={profile.user} hub={hub} />;
}

function PersonProfile({
  profile,
  user,
  hub,
}: {
  profile: identity.Profile;
  user: common.UserSummary;
  hub?: ReactNode;
}) {
  const { t, i18n } = useTranslation("profile");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const { isSelf, isFriend } = relationshipOf(profile);
  const blocked = profile.relationship === identity.Relationship.BLOCKED;
  const stats = profile.stats;
  const section: ProfileSectionProps = { profile, user, isSelf, isFriend };
  const features = useProfileMenu(section);
  const friend = useFriendMenu(user, profile.relationship);
  const share = useShareProfile(user);
  const [reporting, setReporting] = useState(false);
  const tabs = hub || blocked ? [] : profileTabs(section);
  const [tab, setTab] = useState<string>();
  const open = tabs.find((each) => each.id === tab) ?? tabs[0];

  const more: SheetAction[] = isSelf
    ? share
    : [
        ...features.actions,
        ...share,
        ...friend.remove,
        ...friend.block,
        {
          key: "report",
          label: tm("comments.report"),
          destructive: true,
          onPress: () => setReporting(true),
        },
      ];

  const primary = isSelf ? (
    <Button
      testID="profile-edit"
      block
      icon={<Pencil size={16} color={colors["on-brand"]} />}
      onPress={() => router.push("/settings/profile")}
    >
      {t("actions.editProfile")}
    </Button>
  ) : blocked ? null : isFriend ? (
    <Button
      testID="profile-message"
      block
      icon={<MessageCircle size={16} color={colors["on-brand"]} />}
      onPress={() => void messageFriend(user.id)}
    >
      {t("actions.message")}
    </Button>
  ) : (
    <FriendButton user={user} relationship={profile.relationship} block />
  );

  const friendsSince = toDate(profile.friendsSince);
  const status = profile.status;
  return (
    <ProfileLayout
      testID={`profile-${user.handle}`}
      banner={{ url: profile.banner?.url, color: user.avatar?.dominantColor }}
      // On じぶん the face and the name lead to the full profile.
      face={<UserFace link={Boolean(hub)} user={user} size="xl" outlined />}
      name={
        <UserName link={Boolean(hub)} user={{ ...user, bot: user.bot || profile.bot }} size="xl" />
      }
      handle={
        <ProfileHandle
          text={`@${user.handle}${profile.extras?.pronouns ? `  ${profile.extras.pronouns}` : ""}`}
        />
      }
      bio={profile.bio ? <ProfileBio>{profile.bio}</ProfileBio> : undefined}
      counts={
        <ProfileCounts>
          {stats && (
            <ProfileCount
              testID="profile-friends"
              value={stats.friendCount}
              label={t("stats.friends")}
              // The own friends are a list of their own; someone else's are theirs to keep.
              onPress={isSelf ? () => router.push("/friends") : undefined}
            />
          )}
          <ProfileSlotView slot="stat" {...section} />
        </ProfileCounts>
      }
      primary={primary}
      secondary={!isSelf && !blocked && <ProfileFollowButton profile={profile} />}
      more={
        <>
          <ProfileMoreButton actions={more} title={nameOf({ user })} />
          {features.dialogs}
          <ReportSheet
            subject={reporting ? { type: common.SubjectType.USER, id: user.id } : null}
            onClose={() => setReporting(false)}
          />
        </>
      }
      about={
        <>
          {status?.text || status?.emoji ? (
            <View className="self-start rounded-full bg-surface px-4 py-1.5">
              <Text className="text-sm font-bold text-ink">
                {status.emoji} {status.text}
              </Text>
            </View>
          ) : null}
          {/* What features say about the person right now (フォローされています). */}
          <ProfileSlotView slot="status" {...section} />
          {!isSelf &&
          (profile.bestFriend || (isFriend && friendsSince) || profile.mutualFriendCount > 0) ? (
            <View className="gap-1">
              {isFriend && friendsSince && (
                <Text className="text-sm font-bold text-ink-soft">
                  🤝 {t("friendsSince", { date: friendsSince.toLocaleDateString(i18n.language) })}
                </Text>
              )}
              {profile.bestFriend && (
                <Text className="text-sm font-bold text-ink-soft">💜 {t("bestFriend")}</Text>
              )}
              {profile.mutualFriendCount > 0 && (
                <Text className="text-sm font-bold text-ink-soft">
                  {t("mutual", { count: profile.mutualFriendCount })}
                </Text>
              )}
            </View>
          ) : null}
        </>
      }
      links={
        // On じぶん the hub below holds the way into each area.
        !hub && !blocked ? (
          <ProfileLinks>
            <ProfileSlotView slot="link" {...section} />
          </ProfileLinks>
        ) : undefined
      }
      ownerOnly={
        isSelf && stats ? (
          <ProfileOwnerOnly>
            <ProfileCount value={stats.introCount} label={t("stats.intros")} />
            <ProfileCount value={Number(stats.profileViewCount)} label={t("stats.views")} />
            <ProfileCount value={stats.bumpCount} label={t("stats.bumps")} />
            <ProfileSlotView slot="own" {...section} />
          </ProfileOwnerOnly>
        ) : undefined
      }
      cards={
        <>
          <ProfileSlotView slot="card" {...section} />
          {stats && stats.daysSinceJoined > 0 ? (
            <Text className="text-sm font-bold text-ink-soft">
              🎂 {t("joined", { name: nameOf({ user }), count: stats.daysSinceJoined })}
            </Text>
          ) : null}
        </>
      }
      tabs={open ? <ProfileTabs tabs={tabs} value={open.id} onChange={setTab} /> : undefined}
    >
      {hub ?? (open && <open.Component {...section} />)}
    </ProfileLayout>
  );
}

/** シェアする for a profile: its link, recorded as a share, to the system's share sheet. */
function useShareProfile(user: common.UserSummary): SheetAction[] {
  const { t } = useTranslation("mobile");
  const queryClient = useQueryClient();
  if (user.deleted) return [];
  const subject: Subject = { type: common.SubjectType.USER, id: user.id };
  const share = async () => {
    try {
      const answer = await api()
        .service(engagement.EngagementService)
        .recordShare({ subject, target: engagement.ShareTarget.EXTERNAL });
      void queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) });
      await Share.share({ url: answer.url, message: `${nameOf({ user })}\n${answer.url}` });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return [{ key: "share", label: t("actions.share"), onPress: () => void share() }];
}
