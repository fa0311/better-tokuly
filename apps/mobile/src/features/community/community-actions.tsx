import { common, type community } from "@tokuly/api";
import { offers } from "@tokuly/core/actions";
import { isMember } from "@tokuly/core/community";
import { router } from "expo-router";
import { useState } from "react";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useChannels } from "./data";

/**
 * What the viewer can do in this community, on its page: asking it (a thread), an event, a plan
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
  const channels = useChannels(c.id, isMember(c)).data;
  const [reporting, setReporting] = useState(false);
  const subject = { type: common.SubjectType.COMMUNITY, id: c.id };
  const share = useShareSheet(subject, { title: c.name });
  return (
    <>
      <ActionTiles
        offers={offers(
          "community",
          { handle: c.handle },
          {
            viewer: c.viewer,
            visibility: c.visibility,
            posts: channels ? channels.some((channel) => channel.canPost) : "unknown",
            now: Date.now(),
          },
          { surface: "page", client: "app" },
        )}
        about={c.name}
        runs={{
          thread: () =>
            router.push(`/g/${c.handle}/new${channelId ? `?channel=${channelId}` : ""}`),
          event: () => router.push(`/g/${c.handle}/new-event`),
          invite: () => router.push(`/g/${c.handle}/manage/invites`),
          share: share.open,
          report: () => setReporting(true),
        }}
      />
      {share.sheet}
      <ReportSheet subject={reporting ? subject : null} onClose={() => setReporting(false)} />
    </>
  );
}
