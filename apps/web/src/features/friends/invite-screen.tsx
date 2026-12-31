import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { identity, social } from "@tokuly/api";
import { friendInviteHref, friendKeys, friendQueries } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { toast } from "sonner";
import { UserHandle, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { InviteLanding, type InviteStanding } from "#/features/invites";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { relationChanged } from "#/seams/relation-changed";
import { useSessionStatus } from "#/stores/session";
import { useNewFriend } from "./new-friend";

const R = identity.Relationship;

const friendClient = () => api().service(social.FriendService);

/**
 * What a friend invite link opens: the landing page of every invite (`#/features/invites`), with who
 * invites and one button to become friends. Signing up from it carries the code, so the inviter gets
 * the intro.
 */
export function InviteScreen({ code }: { code: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("friends");
  const status = useSessionStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const invite = useQuery({
    ...friendQueries.resolvedInvite(friendClient, code),
    // What the viewer is to the inviter is known once the session is.
    enabled: status !== "unknown",
  });
  const inviter = invite.data?.inviter;
  const reread = () => queryClient.invalidateQueries({ queryKey: friendKeys.all });
  const next = useNewFriend();
  const add = useMutation({
    mutationFn: (userId: string) =>
      friendClient().sendFriendRequest({
        target: { case: "userId", value: userId },
        source: social.FriendSource.INVITE_LINK,
        // Holding the link is meeting in person: the request gets through
        // whatever the inviter's request settings.
        inviteCode: code,
      }),
    onSuccess: (response) => {
      if (response.relationship === R.FRIENDS) {
        relationChanged(queryClient);
        say(FRIENDS_ANSWERS, "friends:toast.accepted", {}, { ...next(inviter) });
      } else say(FRIENDS_ANSWERS, "friends:toast.sent");
      return reread();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const cancel = useMutation({
    mutationFn: (userId: string) => friendClient().cancelFriendRequest({ toUserId: userId }),
    onSuccess: () => {
      say(FRIENDS_ANSWERS, "friends:toast.cancelled");
      return reread();
    },
    onError: (error) => {
      toast.error(errorMessage(error));
      // It was answered meanwhile: what the two are to each other now is read again.
      return reread();
    },
  });

  const toFriends = (tab?: "invite") => void navigate({ to: "/friends", search: { tab } });
  const standing = (userId: string): InviteStanding => {
    switch (invite.data?.relationship) {
      case R.SELF:
        return {
          is: "in",
          says: t("link.mine"),
          label: t("otherWays.action"),
          open: () => toFriends("invite"),
        };
      case R.FRIENDS:
        return {
          is: "in",
          says: t("link.friends"),
          label: t("link.toFriends"),
          open: () => toFriends(),
        };
      case R.REQUEST_SENT:
        return {
          is: "asked",
          says: t("link.sent"),
          cancel: () => cancel.mutate(userId),
          cancelling: cancel.isPending,
        };
      default:
        return {
          is: "welcome",
          label: t("link.add"),
          join: () => add.mutate(userId),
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
        here: friendInviteHref(code),
        friendInvite: code,
        words: { signUp: t("link.signUp"), signIn: t("link.signIn") },
      }}
      invitation={
        inviter && {
          picture: <Avatar user={inviter} size="xl" outlined />,
          name: t("link.from", { name: nameOf({ user: inviter }) }),
          facts: <UserHandle user={inviter} />,
          about: <p className="text-center leading-relaxed text-ink-soft">{t("link.lead")}</p>,
          standing: standing(inviter.id),
        }
      }
    />
  );
}
