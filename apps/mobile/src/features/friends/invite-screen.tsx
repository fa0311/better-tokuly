import { useQuery } from "@tanstack/react-query";
import { identity, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { nameOf, UserFace } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { notThere } from "#/lib/errors";
import { friendClient, useSendRequest } from "./data";

/** An invite link opened in the app: whose it is, and one tap to send them a request. */
export function InviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("mobile");
  const send = useSendRequest();
  const { data, isPending, isError, error, refetch, isLoadingError } = useQuery(
    friendQueries.resolvedInvite(friendClient, code),
  );
  if (isPending) return <Spinner />;
  const inviter = data?.inviter;
  // A read that failed is not "not found": it says so and can be tried again.
  if (isLoadingError && !notThere(error))
    return <LoadFailed error={error} retry={() => void refetch()} />;
  if ((isError && notThere(error)) || !inviter)
    return <EmptyState emoji="🤔" title={t("friends.invalidInvite")} />;
  const friends = data.relationship === identity.Relationship.FRIENDS;
  return (
    <Page testID="invite-screen">
      <View className="items-center gap-3 py-6">
        <UserFace user={inviter} size="xl" outlined />
        <Text className="text-center text-xl font-black text-ink">
          {t("friends.invitedBy", { name: nameOf({ user: inviter }) })}
        </Text>
        <Text className="text-center text-sm text-ink-soft">{t("friends.inviteLead")}</Text>
      </View>
      {friends ? (
        <Text className="text-center font-black text-success">{t("friends.alreadyFriends")}</Text>
      ) : (
        <Button
          testID="invite-send"
          size="lg"
          block
          loading={send.isPending}
          disabled={send.isSuccess}
          onPress={() =>
            send.mutate({
              userId: inviter.id,
              source: social.FriendSource.INVITE_LINK,
              inviteCode: code,
            })
          }
        >
          {t("friends.send")}
        </Button>
      )}
    </Page>
  );
}
