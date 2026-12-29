import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { profileQuery } from "@tokuly/core/profile";
import { ArrowRight } from "lucide-react";
import { buttonLook } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/page";
import { ProfileFollowButton } from "#/features/friends";
import { profileClient } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useGuest } from "#/stores/session";
import { federationClient, federationQueries } from "./data";
import { MovedToLink, movedToAddress, RemoteFollowButton } from "./remote-account";

/** That the person moved to another account, and the way to follow them there. */
function MovedNotice({ profile, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("federation");
  const guest = useGuest();
  const moved = profile.movedTo;
  if (!moved) return null;
  return (
    // Drawn by hand: where the account moved to, with the way to follow it there.
    <div
      data-testid="profile-moved"
      className="mt-4 flex min-h-14 items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2"
    >
      <MovedToLink
        account={moved}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-sm font-bold text-brand hover:underline"
      >
        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
          {t("account.movedTo", { address: movedToAddress(moved) })}
        </span>
        <ArrowRight className="size-4 shrink-0" aria-hidden />
      </MovedToLink>
      {isSelf ? (
        <Link to="/settings/move" className={buttonLook({ size: "sm", variant: "secondary" })}>
          {t("move.manage")}
        </Link>
      ) : guest ? null : moved.handle ? (
        <FollowHere handle={moved.handle} />
      ) : (
        <FollowElsewhere actorUrl={moved.actorUrl} address={moved.address} />
      )}
    </div>
  );
}

const Loading = () => <Skeleton className="h-9 w-24 shrink-0 rounded-full" />;

/** Follows the new account when it is one of this server's. */
function FollowHere({ handle }: { handle: string }) {
  // Unread is quiet: the row's name leads to the account, where it can be followed.
  const { data, isPending } = useQuery(profileQuery(profileClient, handle));
  if (isPending) return <Loading />;
  const profile = data?.profile;
  return profile?.user ? (
    <ProfileFollowButton profile={profile} user={profile.user} size="sm" />
  ) : null;
}

/** Follows it on its own server. Who does not federate is led to its page, which says how. */
function FollowElsewhere({ actorUrl, address }: { actorUrl: string; address: string }) {
  const { t } = useTranslation("federation");
  // Unread is quiet: the button then leads to the account, where it can be followed.
  const { data, isPending } = useQuery(federationQueries.account(federationClient, actorUrl));
  if (isPending) return <Loading />;
  return data?.account ? (
    <RemoteFollowButton account={data.account} />
  ) : (
    <MovedToLink account={{ address, handle: "" }} className={buttonLook({ size: "sm" })}>
      {t("account.seeNew")}
    </MovedToLink>
  );
}

export default [
  { id: "federation-moved", slot: "status", order: 5, Component: MovedNotice },
] satisfies ProfileSection[];
