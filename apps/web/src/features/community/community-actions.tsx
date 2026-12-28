import { useNavigate } from "@tanstack/react-router";
import { common, type community } from "@tokuly/api";
import { type ActionId, offers } from "@tokuly/core/actions";
import { isMember } from "@tokuly/core/community";
import { useEffect } from "react";
import { create } from "zustand";
import { ActionTiles, ReportDialog, useShareEntries } from "#/features/engagement";
import { InviteSheet } from "#/features/invites";
import { useChannels } from "./api";
import { ThreadComposer } from "./composer";
import { EventFormDialog } from "./events";
import { useCommunityRoom } from "./invites";

/** The form open over the community's page, from its tiles or from an empty tab. */
const useForm = create<{ open?: "thread" | "event" | "report" | "invite" }>(() => ({}));
const openForm = (open: "thread" | "event" | "report" | "invite") => () =>
  useForm.setState({ open });

const NEW = { thread: openForm("thread"), event: openForm("event") };

function useCommunityOffers(c: community.Community) {
  const channels = useChannels(c.id, isMember(c)).data;
  const shown = offers(
    "community",
    { handle: c.handle },
    {
      viewer: c.viewer,
      visibility: c.visibility,
      posts: channels ? channels.some((channel) => channel.canPost) : "unknown",
      now: Date.now(),
    },
    { surface: "page", client: "web" },
  );
  return { shown, channels };
}

/**
 * What fills an empty tab of the community's page, for whoever may make it there right now;
 * `undefined` for the rest, who are told what will be here.
 */
export function useMakeHere(c: community.Community, id: Extract<ActionId, "thread" | "event">) {
  const { front, more } = useCommunityOffers(c).shown;
  const may = [...front, ...more].some((slot) => slot.id === id && !slot.dimmed);
  return may ? { things: { community: { handle: c.handle } }, runs: NEW } : undefined;
}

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
  const { open } = useForm();
  const { shown, channels } = useCommunityOffers(c);
  const subject = { type: common.SubjectType.COMMUNITY, id: c.id };
  const share = useShareEntries(subject, { title: c.name });
  const done = () => useForm.setState({ open: undefined });
  // A form does not wait for the next community.
  useEffect(() => done, []);
  return (
    <>
      <ActionTiles
        offers={shown}
        about={c.name}
        runs={{
          ...NEW,
          invite: openForm("invite"),
          share: share.actions,
          report: openForm("report"),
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
      <InviteSheet
        room={useCommunityRoom(c)}
        open={open === "invite"}
        onOpenChange={(next) => !next && done()}
      />
      {open === "event" && <EventFormDialog community={c} onClose={done} />}
    </>
  );
}
