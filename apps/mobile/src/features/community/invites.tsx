import type { community } from "@tokuly/api";
import { communityLinks } from "@tokuly/core/community";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Notice } from "#/components/notice";
import { LinksPanel } from "#/features/invites/link";
import type { InviteRoom } from "#/features/invites/room";
import { InviteSheet, type InviteView } from "#/features/invites/sheet";
import { communityClient, NS } from "./data";

/**
 * A community as a room to invite to (`#/features/invites`), for whoever may make invites there: its
 * links, and friends, who are sent one.
 */
export function useCommunityRoom(c: community.Community) {
  const { t } = useTranslation(NS);
  return {
    name: c.name,
    lead: t("invite.hint"),
    namespace: NS,
    links: communityLinks(communityClient, c.id),
    friends: "byLink",
  } satisfies InviteRoom;
}

/** The staff's page of a community's links. */
export function InvitesSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const room = useCommunityRoom(c);
  const [at, setAt] = useState<InviteView>();
  return (
    <>
      <Notice>{t("invite.hint")}</Notice>
      <LinksPanel room={room} links={room.links} onOpen={setAt} />
      <InviteSheet room={room} at={at} onClose={() => setAt(undefined)} />
    </>
  );
}
