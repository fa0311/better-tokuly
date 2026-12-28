import { useNavigate } from "@tanstack/react-router";
import { common, type geo, identity } from "@tokuly/api";
import { type Offers, offers, type Said, type Surface } from "@tokuly/core/actions";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useHandleOf, useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { openDirectChat, useCallPerson } from "#/features/chat";
import { type ActionRuns, ReportDialog, useShareEntries } from "#/features/engagement";
import { useFriendPositions, useGhostSettings, useNow } from "#/features/map/data";
import { useStoryTray } from "#/features/map/stories-api";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import type { AskedAction } from "./dialogs";
import { useStar } from "./star";

const FriendDialog = onDemand(
  () => import("./dialogs").then((module) => module.default),
  "toast",
  "nothing",
);
const nudges = () => loadNow(() => import("#/features/map/nudges"));

export interface FriendAbout {
  user: common.UserSummary;
  relationship: identity.Relationship;
  /**
   * Whether they take messages and calls from the viewer, as the answer that shows them says
   * (`Friend.reach`, `Profile.reach`, `ViewerState.reach`). Without one neither is offered.
   */
  reach: Said["friend"]["reach"];
  /** What they are called here, when it is not their name (a nickname). */
  name?: string;
}

/**
 * What can be done with a person (`@tokuly/core/actions`), for any surface of the web: the slots
 * to draw, what each does with this person filled in, and the dialogs they open, rendered once
 * beside them. The map's card, the profile, the head of a conversation and the rows of a list all
 * ask here, so an action does the same wherever it is pressed.
 */
export function useFriendActions(
  { user, relationship, reach, name: called }: FriendAbout,
  surface: Surface,
  { mode, inCall, runs: own }: { mode?: geo.TravelMode; inCall?: boolean; runs?: ActionRuns } = {},
): { offers: Offers; runs: ActionRuns; dialogs: ReactNode } {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const name = called ?? nameOf({ user });
  const isFriend = relationship === identity.Relationship.FRIENDS;
  const navigate = useNavigate();
  const callPerson = useCallPerson();
  const myId = useMe()?.user?.id;
  const location = useLocations((state) => state.friends[user.id]);
  const position = useLocations((state) => state.own);
  // The map keeps the positions itself.
  useFriendPositions(isFriend && surface !== "mapCard");
  const { data: ghost } = useGhostSettings(isFriend);
  const { data: tray } = useStoryTray(isFriend && surface !== "row");
  const [starred, star] = useStar(user.id, name, isFriend);
  const now = useNow(10_000);
  const subject = { type: common.SubjectType.USER, id: user.id };
  const share = useShareEntries(subject, { title: name });
  const [dialog, setDialog] = useState<{ action: AskedAction; open: boolean }>();
  const [report, setReport] = useState<boolean>();

  const ask = (action: AskedAction) => () => setDialog({ action, open: true });
  const poke = (send: (module: Awaited<ReturnType<typeof nudges>>) => Promise<unknown>) => () =>
    void nudges()
      .then(send)
      .catch((error: unknown) => toast.error(errorMessage(error)));

  return {
    offers: offers(
      "friend",
      { id: user.id, handle: user.handle },
      {
        relationship,
        reach,
        inCall,
        location,
        own: position,
        ghost,
        reel: tray ? tray.entries.some((entry) => entry.user?.id === user.id) : "unknown",
        starred,
        now,
      },
      { surface, client: "web" },
    ),
    runs: {
      message: () => void openDirectChat(user.id),
      call: () => void callPerson(user.id),
      wayThere: ask("wayThere"),
      react: ask("react"),
      bump: poke(({ tryBump }) => tryBump(myId)),
      buzz: poke(({ buzz }) => buzz({ user, name })),
      knock: poke(({ knock }) => knock({ user, name })),
      hangout: ask("hangout"),
      reel: () => void navigate({ to: "/map", search: { reel: user.id } }),
      alert: ask("alert"),
      share: share.actions,
      star: () => star(!starred),
      ghost: ask("ghost"),
      report: () => setReport(true),
      ...own,
    },
    dialogs: (
      <>
        {dialog && (
          <FriendDialog
            {...dialog}
            onOpenChange={(open) => setDialog({ ...dialog, open })}
            user={user}
            name={name}
            mode={mode}
            onTripStarted={surface === "mapCard" ? undefined : () => {}}
          />
        )}
        {share.sheets}
        {report !== undefined && (
          <ReportDialog
            subject={subject}
            open={report}
            onOpenChange={setReport}
            label={handleOf({ user })}
          />
        )}
      </>
    ),
  };
}
