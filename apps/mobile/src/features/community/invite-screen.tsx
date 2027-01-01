import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import { refreshMembership, storeCommunity } from "@tokuly/core/community";
import { INVITES_ANSWERS } from "@tokuly/core/invites";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Users } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { InviteFact, InviteLanding, type InviteStanding } from "#/features/invites/landing";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, communityClient, NS, useInvitePreview } from "./data";
import { CategoryChip, CommunityIcon, useMemberCount, VisibilityChip } from "./parts";

const S = community.MembershipStatus;

/**
 * `/join/<code>`: the landing page (`#/features/invites`) of an invite to a community. An invite
 * skips the join questions and the approval.
 */
export function InviteScreen({ code }: { code: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const members = useMemberCount();
  const { colors } = useTheme();
  const withEmoji = useEmojiText();
  const preview = useInvitePreview(code);
  const [joining, setJoining] = useState(false);
  const open = (handle: string) => router.replace(`/g/${handle}`);
  const join = async (handle: string) => {
    setJoining(true);
    try {
      const answer = await asAccount(() => communityClient().joinCommunity({ inviteCode: code }));
      if (!answer) return;
      const { community: joined, status } = answer;
      if (joined) storeCommunity(queryClient, joined);
      refreshMembership(queryClient, joined?.id);
      if (status === S.MEMBER) say(INVITES_ANSWERS, "landing.welcome");
      open(handle);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setJoining(false);
    }
  };

  const standing = (c: community.Community): InviteStanding => {
    if (c.viewer?.status === S.MEMBER)
      return { is: "in", open: () => open(c.handle), label: t("invite.open") };
    if (c.viewer?.status === S.BANNED) return { is: "out", says: t("ban.you") };
    return { is: "welcome", join: () => void join(c.handle), joining };
  };
  const c = preview.data?.community;
  const inviter = preview.data?.inviter;
  return (
    <InviteLanding
      query={preview}
      namespace={NS}
      invitation={
        c && {
          cover: (
            <Image
              testID="invitation-banner"
              source={pictureUrl(c.banner, 400)}
              style={{ height: 112, backgroundColor: colors["brand-soft"] }}
              contentFit="cover"
            />
          ),
          picture: <CommunityIcon community={c} size="lg" />,
          name: c.name,
          inviter: inviter && { user: inviter },
          facts: (
            <>
              <CategoryChip category={c.category} />
              {c.visibility !== community.CommunityVisibility.PUBLIC && (
                <VisibilityChip visibility={c.visibility} />
              )}
              <InviteFact icon={Users}>{members(c.memberCount)}</InviteFact>
            </>
          ),
          about: (c.description !== "" || c.rules.length > 0) && (
            <View className="gap-3">
              {c.description !== "" && (
                <Text className="text-sm leading-5 text-ink">{withEmoji(c.description, 18)}</Text>
              )}
              {c.rules.map((rule, index) => (
                <Text key={index} className="text-sm text-ink-soft">
                  {`${index + 1}. `}
                  {withEmoji(rule.title, 18)}
                </Text>
              ))}
            </View>
          ),
          standing: standing(c),
        }
      }
    />
  );
}
