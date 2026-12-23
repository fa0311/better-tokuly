import { useNavigate } from "@tanstack/react-router";
import { common, type community } from "@tokuly/api";
import { offers } from "@tokuly/core/actions";
import { communityHref, isMember } from "@tokuly/core/community";
import { useState } from "react";
import { ActionTiles, ReportDialog, useShareEntries } from "#/features/engagement";
import { useChannels } from "./api";
import { ThreadComposer } from "./composer";
import { EventFormDialog } from "./events";

/**
 * What the viewer can do in this community, on its page: asking it (a thread), an event, a plan
 * with the friends in it, inviting, sharing, reporting. `channelId` is the channel its board
 * shows, where a thread starts.
 */
export function CommunityActions({
  community: c,
  channelId = "",
}: {
  community: community.Community;
  channelId?: string;
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState<"thread" | "event" | "report">();
  const member = isMember(c);
  const channels = useChannels(c.id, member).data;
  const subject = { type: common.SubjectType.COMMUNITY, id: c.id };
  const share = useShareEntries(subject, { title: c.name, path: communityHref(c.handle) });
  const done = () => setOpen(undefined);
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
          { surface: "page", client: "web" },
        )}
        about={c.name}
        runs={{
          thread: () => setOpen("thread"),
          event: () => setOpen("event"),
          invite: () =>
            void navigate({
              to: "/g/$handle/manage/$section",
              params: { handle: c.handle, section: "invites" },
            }),
          share: share.actions,
          report: () => setOpen("report"),
        }}
      />
      {share.sheets}
      {channels && (
        <ThreadComposer
          community={c}
          channels={channels}
          channelId={channelId}
          open={open === "thread"}
          onOpenChange={(next) => !next && done()}
          onCreated={(thread) =>
            void navigate({
              to: "/g/$handle/t/$threadId",
              params: { handle: c.handle, threadId: thread.shortId || thread.id },
            })
          }
        />
      )}
      <ReportDialog
        subject={subject}
        open={open === "report"}
        onOpenChange={(next) => !next && done()}
        label={c.name}
      />
      {open === "event" && <EventFormDialog community={c} onClose={done} />}
    </>
  );
}
