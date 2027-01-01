import { useQuery } from "@tanstack/react-query";
import { type common, identity, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { profileQuery, relationshipOf } from "@tokuly/core/profile";
import { router } from "expo-router";
import { Pencil } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { BeingChecked, OwnFace } from "#/components/being-checked";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import {
  profileHref,
  UserFace,
  UserName,
  useHeldAccount,
  useIdentity,
  useNameOf,
} from "#/components/identity";
import { Gone, NotRead, notRead, ProfileSkeleton } from "#/components/page";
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
import { useCreateSubject } from "#/features/create/store";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { ActionButtons, ActionMain, useSlotActions } from "#/features/engagement/action-tiles";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useFriendActions } from "#/features/friends/actions";
import { FriendButton, ProfileFollowButton, useFriendMenu } from "#/features/friends/relation";
import { TextMiniAppCard } from "#/features/miniapps/card";
import { useFormatDistance } from "#/features/settings/preferences";
import { StoryRing } from "#/features/stories/tray";
import { profileClient } from "#/lib/api";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useOwnPicture } from "#/lib/withheld";
import {
  type ProfileSectionProps,
  ProfileSlotView,
  profileTabs,
  useProfileMenu,
} from "#/seams/profile";
import { SongLine } from "./profile-book";

/**
 * A person's profile in the one profile layout (`ProfileLayout`, as on the
 * web): who they are, their numbers, one main action (プロフィールを編集 for
 * oneself, メッセージ for a friend, else ともだちになる) with フォロー beside it,
 * everything else in the more sheet, the owner's own numbers in their block,
 * the features' links and cards (`#/seams/profile`), and their tabs. With a
 * `hub` (じぶん) the hub takes the place of the links and the tabs.
 */
export function ProfileScreen({
  handle,
  hub,
  tab,
}: {
  handle: string;
  hub?: ReactNode;
  /** The tab it opens on (`?tab=`, the web's ids); the first when none. */
  tab?: string;
}) {
  const read = useQuery({
    ...profileQuery(profileClient, handle),
    enabled: Boolean(handle),
  });
  const profile = read.data?.profile;
  const user = useHeldAccount(profile?.user);
  if (notRead(read))
    return <NotRead testID="profile-failed" query={read} loading={<ProfileSkeleton />} />;
  if (!profile || !user) return <Gone />;
  return <PersonProfile key={user.id} profile={profile} user={user} hub={hub} tab={tab} />;
}

function PersonProfile({
  profile,
  user,
  hub,
  tab: asked,
}: {
  profile: identity.Profile;
  user: common.UserSummary;
  hub?: ReactNode;
  tab?: string;
}) {
  const nameOf = useNameOf();
  const emojiText = useEmojiText();
  const botOwner = useIdentity({ user: profile.botOwner });
  const botOwnerPage = profileHref(botOwner);
  const { t, i18n } = useTranslation("profile");
  const formatDistance = useFormatDistance();
  const { colors } = useTheme();
  const { isSelf, isFriend } = relationshipOf(profile);
  useCreateSubject(() => (isFriend ? { friend: user } : {}));
  // The visit counts once per open profile (the server counts one a day).
  const userId = user.id;
  useEffect(() => {
    if (isSelf) return;
    profileClient()
      .recordProfileView({ userId })
      .catch(() => {});
  }, [userId, isSelf]);
  const banner = useOwnPicture(profile.banner, isSelf);
  const blocked = profile.relationship === identity.Relationship.BLOCKED;
  const stats = profile.stats;
  const section: ProfileSectionProps = { profile, user, isSelf, isFriend };
  const features = useProfileMenu(section);
  const friend = useFriendMenu(user, profile.relationship);
  const person = useFriendActions(
    { user, relationship: profile.relationship, reach: profile.reach },
    "profile",
  );
  // A friend's first action is the main button; for anyone else that is ともだちになる, and what
  // they take from me stands beside it.
  const [first, ...rest] = person.offers.front;
  const main = isFriend ? first : undefined;
  const beside = isSelf || blocked ? [] : main ? rest : person.offers.front;
  const entries = useSlotActions(person.offers.more, person.runs);
  const report = entries.filter(({ key }) => key === "report");
  const tabs = hub || blocked ? [] : profileTabs(section);
  const [tab, setTab] = useState(asked);
  const open = tabs.find((each) => each.id === tab) ?? tabs[0];

  const more: SheetAction[] = isSelf
    ? entries
    : [
        ...entries.filter(({ key }) => key !== "report"),
        ...features.actions,
        ...friend.remove,
        ...friend.block,
        ...report,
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
  ) : blocked ? null : main ? (
    <ActionMain slot={main} runs={person.runs} />
  ) : (
    <FriendButton user={user} relationship={profile.relationship} reach={profile.reach} block />
  );

  const friendsSince = toDate(profile.friendsSince);
  const status = profile.status;
  return (
    <ProfileLayout
      testID={`profile-${user.handle}`}
      banner={{
        url: profile.banner?.url,
        color: user.avatar?.dominantColor,
        onError: banner.onError,
        over: banner.withheld && <BeingChecked />,
      }}
      // On じぶん the face and the name lead to the full profile.
      face={
        hub ? (
          <OwnFace mine={isSelf} link user={user} size="xl" outlined />
        ) : (
          <StoryRing user={user}>
            <OwnFace mine={isSelf} link={false} user={user} size="xl" outlined />
          </StoryRing>
        )
      }
      name={
        <UserName link={Boolean(hub)} user={{ ...user, bot: user.bot || profile.bot }} size="xl" />
      }
      handle={
        <ProfileHandle
          text={`@${user.handle}${profile.extras?.pronouns ? `  ${profile.extras.pronouns}` : ""}`}
        />
      }
      facts={
        botOwner &&
        botOwnerPage && (
          <Pressable
            testID="profile-bot-owner"
            accessibilityRole="link"
            hitSlop={12}
            onPress={() => router.push(botOwnerPage)}
            className="active:opacity-60"
          >
            <Text className="text-sm font-bold text-ink-soft">
              {t("botOwner", { handle: botOwner.handle })}
            </Text>
          </Pressable>
        )
      }
      bio={
        profile.bio ? (
          <View className="gap-2">
            <ProfileBio>{emojiText(profile.bio, 20)}</ProfileBio>
            <TextMiniAppCard
              text={profile.bio}
              otherwise={<TextLinkCard text={profile.bio} preview={profile.linkPreview} />}
            />
          </View>
        ) : undefined
      }
      counts={
        <ProfileCounts>
          {stats && (
            <ProfileCount
              testID="profile-friends"
              value={stats.friendCount}
              label={t("stats.friends", { count: stats.friendCount })}
              // The own friends are a list of their own; someone else's are theirs to keep.
              onPress={isSelf ? () => router.push("/friends") : undefined}
            />
          )}
          <ProfileSlotView slot="stat" {...section} />
        </ProfileCounts>
      }
      primary={primary}
      secondary={!isSelf && !blocked && <ProfileFollowButton profile={profile} block />}
      more={
        <>
          <ActionButtons look="raised" slots={beside} runs={person.runs} />
          <ProfileMoreButton actions={more} title={nameOf({ user })} />
          {features.dialogs}
          {person.sheets}
        </>
      }
      about={
        <>
          {status?.text || status?.emoji ? (
            <View className="self-start rounded-full bg-surface px-4 py-1.5">
              <Text className="text-sm font-bold text-ink">
                {status.emoji} {emojiText(status.text, 18)}
              </Text>
            </View>
          ) : null}
          {/* What features say about the person right now (フォローされているよ). */}
          <ProfileSlotView slot="status" {...section} />
          {!isSelf &&
          (profile.bestFriend || (isFriend && friendsSince) || profile.mutualFriendCount > 0) ? (
            <View className="gap-1">
              {isFriend && friendsSince && (
                <Text className="text-sm font-bold text-ink-soft">
                  🤝{" "}
                  {t("friendsSince", {
                    date: formatDate(i18n.language, friendsSince, "dateNumeric"),
                  })}
                </Text>
              )}
              {profile.bestFriend && (
                <Text className="text-sm font-bold text-ink-soft">💜 {t("bestFriend")}</Text>
              )}
              {profile.mutualFriendCount > 0 && (
                <View testID="profile-mutual" className="flex-row items-center gap-2">
                  <View className="flex-row">
                    {profile.mutualFriends.slice(0, 5).map((friend, index) => (
                      <View key={friend.id} style={{ marginLeft: index === 0 ? 0 : -8 }}>
                        <UserFace user={friend} size="xs" link={false} />
                      </View>
                    ))}
                  </View>
                  <Text className="min-w-0 shrink text-sm font-bold text-ink-soft">
                    {t("mutual", { count: profile.mutualFriendCount })}
                  </Text>
                </View>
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
        ) : undefined
      }
      cards={
        <>
          <ProfileSlotView slot="card" {...section} />
          {profile.distanceMeters !== undefined && (
            <Card testID="profile-distance" tone="lime" className="px-4 py-3">
              <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
                {t("distance", { distance: formatDistance(profile.distanceMeters) })}
              </Text>
            </Card>
          )}
          <NowPlaying profile={profile} />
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

/** What the person listens to right now, leading to the track. */
function NowPlaying({ profile }: { profile: identity.Profile }) {
  const { t } = useTranslation("profile");
  const playing = profile.nowPlaying;
  if (!playing?.title) return null;
  const { trackUrl } = playing;
  return (
    <Pressable
      testID="profile-playing"
      accessibilityRole="link"
      disabled={!trackUrl}
      onPress={() => void Linking.openURL(trackUrl)}
    >
      <Card className="p-3">
        <SongLine song={playing} lead={t("nowPlaying")} />
      </Card>
    </Pressable>
  );
}
