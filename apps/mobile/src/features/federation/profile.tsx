import { useQuery } from "@tanstack/react-query";
import { federation } from "@tokuly/api";
import { federationQueries } from "@tokuly/core/federation";
import { profileQuery } from "@tokuly/core/profile";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { Skeleton } from "#/components/page";
import { ProfileFollowButton } from "#/features/friends/relation";
import { api, profileClient } from "#/lib/api";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { MovedToRow, openRemoteProfile, RemoteAccountView } from "./remote-account";

/** That the person moved to another account, and the way to follow them there (as on the web). */
function MovedNotice({ profile, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("federation");
  const moved = profile.movedTo;
  if (!moved) return null;
  return (
    <MovedToRow movedTo={moved} testID="profile-moved">
      {isSelf ? (
        <Button
          testID="profile-moved-settings"
          size="sm"
          variant="secondary"
          onPress={() => router.push("/settings/move")}
        >
          {t("move.manage")}
        </Button>
      ) : moved.handle ? (
        <FollowHere handle={moved.handle} />
      ) : (
        <FollowElsewhere actorUrl={moved.actorUrl} address={moved.address} />
      )}
    </MovedToRow>
  );
}

const Loading = () => <Skeleton className="h-9 w-24 rounded-full" />;

/** Follows the new account when it is one of this server's. */
function FollowHere({ handle }: { handle: string }) {
  // Unread is quiet: the row's name leads to the account, where it can be followed.
  const { data, isPending } = useQuery(profileQuery(profileClient, handle));
  if (isPending) return <Loading />;
  return data?.profile ? <ProfileFollowButton profile={data.profile} size="sm" /> : null;
}

/** Follows it on its own server. Who does not federate is led to its page, which says how. */
function FollowElsewhere({ actorUrl, address }: { actorUrl: string; address: string }) {
  const { t } = useTranslation("federation");
  // Unread is quiet: the button then leads to the account, where it can be followed.
  const { data, isPending } = useQuery(
    federationQueries.account(() => api().service(federation.FederationService), actorUrl),
  );
  if (isPending) return <Loading />;
  return data?.account ? (
    <RemoteAccountView account={data.account} followOnly />
  ) : (
    <Button testID="profile-see-new" size="sm" onPress={() => openRemoteProfile(address)}>
      {t("account.seeNew")}
    </Button>
  );
}

export default [
  { id: "federation-moved", slot: "status", order: 5, Component: MovedNotice },
] satisfies ProfileSection[];
