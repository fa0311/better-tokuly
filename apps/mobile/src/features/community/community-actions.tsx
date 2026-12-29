import { common, type community } from "@tokuly/api";
import { type ActionId, offers } from "@tokuly/core/actions";
import { isMember } from "@tokuly/core/community";
import { router } from "expo-router";
import { useState } from "react";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { InviteSheet, type InviteView } from "#/features/invites/sheet";
import { useChannels } from "./data";
import { useCommunityRoom } from "./invites";

function useCommunityOffers(c: community.Community) {
  const channels = useChannels(c.id, isMember(c)).data;
  return offers(
    "community",
    { handle: c.handle },
    {
      viewer: c.viewer,
      visibility: c.visibility,
      posts: channels ? channels.some((channel) => channel.canPost) : "unknown",
      now: Date.now(),
    },
    { surface: "page", client: "app" },
  );
}

const makes = (handle: string, channelId = "") => ({
  thread: () => router.push(`/g/${handle}/new${channelId ? `?channel=${channelId}` : ""}`),
  communityPlan: () => router.push(`/plans/new?community=${handle}&circle=community`),
});

/**
 * What fills an empty tab of the community's page, for whoever may make it there right now;
 * `undefined` for the rest, who are told what will be here.
 */
export function useMakeHere(
  c: community.Community,
  id: Extract<ActionId, "thread" | "communityPlan">,
  channelId?: string,
) {
  const { front, more } = useCommunityOffers(c);
  const may = [...front, ...more].some((slot) => slot.id === id && !slot.dimmed);
  return may
    ? { things: { community: { handle: c.handle } }, runs: makes(c.handle, channelId) }
    : undefined;
}

/**
 * What the viewer can do in this community, on its page: asking it (a thread), a plan of its own, a plan
 * with the friends in it, inviting, sharing, reporting. `channelId` is the channel its board
 * shows, where a thread starts.
 */
export function CommunityActions({
  community: c,
  channelId,
}: {
  community: community.Community;
  channelId?: string;
}) {
  const [reporting, setReporting] = useState(false);
  const [inviting, setInviting] = useState<InviteView>();
  const room = useCommunityRoom(c);
  const subject = { type: common.SubjectType.COMMUNITY, id: c.id };
  const share = useShareSheet(subject, { title: c.name });
  return (
    <>
      <ActionTiles
        offers={useCommunityOffers(c)}
        about={c.name}
        runs={{
          ...makes(c.handle, channelId),
          invite: () => setInviting("invite"),
          share: share.open,
          report: () => setReporting(true),
        }}
      />
      {share.sheet}
      <InviteSheet room={room} at={inviting} onClose={() => setInviting(undefined)} />
      <ReportSheet subject={reporting ? subject : null} onClose={() => setReporting(false)} />
    </>
  );
}
