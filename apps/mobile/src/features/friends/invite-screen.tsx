import { useQuery } from "@tanstack/react-query";
import { type common, identity, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { UserFace, UserHandle, useNameOf } from "#/components/identity";
import { InviteLanding, type InviteStanding } from "#/features/invites/landing";
import { friendClient, useSendRequest, useTakeBackRequest } from "./data";

const R = identity.Relationship;

/**
 * What a friend's invite link opens: the landing page of every invite (`#/features/invites/landing`), with
 * who invites and one button to become friends, as on the web. Signing up from it carries the code, so the
 * inviter gets the intro.
 */
export function InviteScreen({ code }: { code: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("friends");
  const invite = useQuery(friendQueries.resolvedInvite(friendClient, code));
  const add = useSendRequest();
  const cancel = useTakeBackRequest();
  const inviter = invite.data?.inviter;

  const standing = (user: common.UserSummary): InviteStanding => {
    switch (invite.data?.relationship) {
      case R.SELF:
        return {
          is: "in",
          says: t("link.mine"),
          label: t("otherWays.action"),
          open: () => router.push("/add-friend"),
        };
      case R.FRIENDS:
        return {
          is: "in",
          says: t("link.friends"),
          label: t("link.toFriends"),
          open: () => router.push("/friends"),
        };
      case R.REQUEST_SENT:
        return {
          is: "asked",
          says: t("link.sent"),
          cancel: () => cancel.mutate(user.id),
          cancelling: cancel.isPending,
        };
      default:
        return {
          is: "welcome",
          label: t("link.add"),
          // Holding the link is meeting in person: the request gets through whatever the inviter's settings.
          join: () =>
            add.mutate({ user, source: social.FriendSource.INVITE_LINK, inviteCode: code }),
          joining: add.isPending,
        };
    }
  };

  return (
    <InviteLanding
      query={invite}
      namespace="friends"
      refusals={["INVITE_NOT_FOUND"]}
      invalid={{ title: t("link.invalid"), body: t("link.invalidBody") }}
      outside={{
        friendInvite: code,
        words: { signUp: t("link.signUp"), signIn: t("link.signIn") },
      }}
      invitation={
        inviter && {
          picture: <UserFace user={inviter} size="xl" outlined />,
          name: t("link.from", { name: nameOf({ user: inviter }) }),
          facts: <UserHandle user={inviter} />,
          about: <Text className="text-center leading-6 text-ink-soft">{t("link.lead")}</Text>,
          standing: standing(inviter),
        }
      }
    />
  );
}
