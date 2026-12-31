import { useQuery } from "@tanstack/react-query";
import { identity, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { UserFace, UserHandle, useNameOf } from "#/components/identity";
import { Notice } from "#/components/notice";
import { EmptyState, NotRead, Page, Spinner } from "#/components/page";
import { leaveInvitation, WaysToAccount } from "#/features/invites/landing";
import { useSessionStore } from "#/features/session/store";
import { notThere } from "#/lib/errors";
import { friendClient, useSendRequest } from "./data";

/**
 * An invite link opened in the app, as the web's page of it: whose it is, and one tap to send them
 * a request; what the viewer already is to them (themselves, a friend, asked) in its place. Signed out
 * the ways to an account are there, which come back here.
 */
export function InviteScreen({ code }: { code: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("friends");
  const signedIn = useSessionStore((s) => s.state.status) === "signedIn";
  const send = useSendRequest();
  const invite = useQuery(friendQueries.resolvedInvite(friendClient, code));
  const { data, isPending, isError, error, isLoadingError } = invite;
  if (isPending) return <Spinner />;
  const inviter = data?.inviter;
  // A read that failed is not "not found": it says so and can be tried again.
  if (isLoadingError && !notThere(error)) return <NotRead query={invite} loading={null} />;
  if ((isError && notThere(error)) || !inviter)
    return (
      <EmptyState
        emoji="💔"
        title={t("link.invalid")}
        body={t("link.invalidBody")}
        action={
          <Button testID="invite-home" variant="secondary" onPress={leaveInvitation}>
            {t("link.home")}
          </Button>
        }
      />
    );
  // The request's answer first: the invite is read again after it, but says so at once.
  const relationship = send.data?.relationship ?? data.relationship;
  return (
    <Page testID="invite-screen">
      <View className="items-center gap-3 py-6">
        <UserFace user={inviter} size="xl" outlined />
        <Heading level={1} centered>
          {t("link.from", { name: nameOf({ user: inviter }) })}
        </Heading>
        <UserHandle user={inviter} />
        <Text className="text-center text-sm text-ink-soft">{t("link.lead")}</Text>
      </View>
      {!signedIn ? (
        <View className="gap-3">
          <WaysToAccount signUp={t("link.signUp")} signIn={t("link.signIn")} friendInvite={code} />
        </View>
      ) : relationship === identity.Relationship.SELF ? (
        <Notice testID="invite-mine">{t("link.mine")}</Notice>
      ) : relationship === identity.Relationship.FRIENDS ? (
        <View className="gap-3">
          <Text testID="invite-friends" className="text-center font-black text-success">
            {t("link.friends")}
          </Text>
          <Button block variant="secondary" onPress={() => router.push("/friends")}>
            {t("link.toFriends")}
          </Button>
        </View>
      ) : relationship === identity.Relationship.REQUEST_SENT ? (
        <Notice testID="invite-sent">{t("link.sent")}</Notice>
      ) : (
        <Button
          testID="invite-send"
          size="lg"
          block
          loading={send.isPending}
          onPress={() =>
            send.mutate({
              user: inviter,
              source: social.FriendSource.INVITE_LINK,
              inviteCode: code,
            })
          }
        >
          {t("link.add")}
        </Button>
      )}
    </Page>
  );
}
