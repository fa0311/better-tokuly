import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { spaces } from "@tokuly/api";
import { spacesKeys } from "@tokuly/core/spaces";
import { Button, buttonLook } from "#/components/ui/button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { useVoice, voice } from "#/features/voice";
import { useJoinAsked } from "#/lib/join-asked";
import { useTranslation } from "#/lib/use-translation";
import { useSpace } from "../api";
import { ExitNotice } from "../exit-notice";
import { useSpaceTopic } from "../live";
import { enterSpace } from "../session";
import { LiveRoom } from "./live-room";
import { EndedRoom, ScheduledRoom } from "./other-states";

/** One room, whatever state it is in: announced, on, or over. */
export function SpaceScreen({ spaceId }: { spaceId: string }) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const query = useSpace(spaceId);
  const space = query.data;
  // The topic is only open to people who may see the room.
  useSpaceTopic(space ? space.id : undefined);
  // Live, the room itself lets in who pressed 入る. One that is not lets nobody in, later neither.
  useJoinAsked(
    spaceId,
    space && space.state !== spaces.SpaceState.LIVE && !query.isFetching ? false : undefined,
  );
  const exit = useVoice((state) =>
    state.exit?.kind === "space" && state.exit.id === spaceId ? state.exit : null,
  );

  // A room that ended says so itself; every other way of being put outside gets its own page.
  if (exit && exit.reason !== "ended") {
    const comeBack = exit.reason !== "banned" && space?.state === spaces.SpaceState.LIVE;
    return (
      <ExitNotice
        reason={exit.reason}
        action={
          comeBack && (
            <Button
              onClick={() => {
                voice.acknowledgeExit();
                void queryClient.invalidateQueries({ queryKey: spacesKeys.space(spaceId) });
                void enterSpace(queryClient, space);
              }}
            >
              {t(exit.reason === "removed" ? "exit.enterAgain" : "exit.reconnect")}
            </Button>
          )
        }
      />
    );
  }
  if (notRead(query) || !space)
    return (
      <Page title={t("title")} back="/spaces">
        <NotRead
          query={query}
          namespace="spaces"
          loading={<Skeleton className="h-64" />}
          gone={
            <Link to="/spaces" className={buttonLook()}>
              {t("exit.toList")}
            </Link>
          }
        />
      </Page>
    );
  if (space.state === spaces.SpaceState.SCHEDULED) return <ScheduledRoom space={space} />;
  if (space.state === spaces.SpaceState.LIVE) return <LiveRoom space={space} />;
  return <EndedRoom space={space} />;
}
