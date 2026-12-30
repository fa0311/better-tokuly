import type { community } from "@tokuly/api";
import { communityLinks } from "@tokuly/core/community";
import { Notice } from "#/components/ui/notice";
import type { InviteRoom } from "#/features/invites";
import { LinksPanel } from "#/features/invites";
import { useTranslation } from "#/lib/use-translation";
import { communityClient, NS } from "./api";

/**
 * A community as a room to invite to (`#/features/invites`), for whoever may make invites there: its
 * links, and friends, who are sent one.
 */
export function useCommunityRoom(c: community.Community): InviteRoom {
  const { t } = useTranslation(NS);
  return {
    name: c.name,
    lead: t("invite.hint"),
    namespace: NS,
    links: communityLinks(communityClient, c.id),
    friends: "byLink",
  };
}

/** The staff's page of a community's links. */
export function InvitesSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const room = useCommunityRoom(c);
  return (
    <div className="flex flex-col gap-3">
      <Notice>{t("invite.hint")}</Notice>
      <section className="rounded-card bg-surface p-4">
        {room.links && <LinksPanel room={room} links={room.links} />}
      </section>
    </div>
  );
}
