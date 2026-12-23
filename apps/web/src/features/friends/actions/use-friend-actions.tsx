import { useNavigate } from "@tanstack/react-router";
import { common, type geo, identity } from "@tokuly/api";
import { type Offers, offers, type Surface, type Told } from "@tokuly/core/actions";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { handleOf, nameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { openDirectChat, useCallPerson } from "#/features/chat";
import { type ActionRuns, ReportDialog, useShareEntries } from "#/features/engagement";
import { useFriendPositions, useGhostSettings, useNow } from "#/features/map/data";
import { useStoryTray } from "#/features/map/stories-api";
import { useMapUi } from "#/features/map/ui-store";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import type { AskedAction } from "./dialogs";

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
   * Whether they take messages and calls from the viewer. No response says it yet (#2223): from a
   * friend it is not known and the server refuses, and nobody else is offered them.
   */
  messages?: Told;
  calls?: Told;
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
  {
    user,
    relationship,
    messages = relationship === identity.Relationship.FRIENDS ? "unknown" : false,
    calls = messages,
    name = nameOf({ user }),
  }: FriendAbout,
  surface: Surface,
  { mode, inCall, runs: own }: { mode?: geo.TravelMode; inCall?: boolean; runs?: ActionRuns } = {},
): { offers: Offers; runs: ActionRuns; dialogs: ReactNode } {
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
        messages,
        calls,
        inCall,
        location,
        own: position,
        ghost,
        reel: tray ? tray.entries.some((entry) => entry.user?.id === user.id) : "unknown",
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
      reel: () => {
        useMapUi.getState().open({ kind: "story", userId: user.id });
        void navigate({ to: "/map" });
      },
      alert: ask("alert"),
      share: share.actions,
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
