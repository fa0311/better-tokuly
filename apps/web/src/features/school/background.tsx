import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { errorReason, school } from "@tokuly/api";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { refreshSchool, schoolKeys } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { useEffect } from "react";
import { useNameOf } from "#/components/identity";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { studyClient } from "./api";
import {
  loadActiveSession,
  setActiveSession,
  setActiveTimer,
  useActiveSession,
} from "./session-store";

/**
 * Runs while someone is signed in: restores their study timer after a
 * reload, keeps telling the server "still here" while it runs (on any page,
 * and in a background tab), follows the timer of the room they are in, and
 * turns the school's realtime events into fresh data and small toasts
 * (a cheer, an invitation to a room, being out of a room).
 */
export default function SchoolBackground() {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const router = useRouter();
  const sessionId = useActiveSession((state) => state.session?.id);
  const roomId = useActiveSession((state) => state.session?.roomId);
  const heartbeatSeconds = useActiveSession((state) => state.heartbeatSeconds);

  useEffect(() => saysItself(SAID_BY.school), []);

  // The timer as the server has it: on sign-in, and on every Welcome of the connection.
  useEffect(() => {
    const load = () => loadActiveSession(() => studyClient().getCurrentStudySession({}));
    void load();
    const client = realtime();
    // Friends who started or stopped studying before the connection was up, or while it was down.
    const offWelcome = rereadOnWelcome(queryClient, client, [schoolKeys.studying]);
    const off = client.onFrame((frame) => {
      if (frame.body.case === "welcome") {
        void load();
        return;
      }
      if (frame.body.case !== "school") return;
      const event = frame.body.value.event;
      switch (event.case) {
        case "session": {
          setActiveSession(event.value);
          if (event.value.state === school.SessionState.ENDED)
            refreshSchool(queryClient, "study", "rooms");
          break;
        }
        case "friendStudying":
          void queryClient.invalidateQueries({ queryKey: schoolKeys.studying });
          break;
        case "cheer": {
          say(SCHOOL_ANSWERS, "study.cheered", { name: nameOf({ user: event.value.from }) });
          void queryClient.invalidateQueries({
            queryKey: schoolKeys.cheers(event.value.sessionId),
          });
          const current = useActiveSession.getState().session;
          if (current?.id === event.value.sessionId)
            useActiveSession.setState({
              session: { ...current, cheerCount: current.cheerCount + 1 },
            });
          break;
        }
        case "roomInvitation": {
          const room = event.value;
          say(
            SCHOOL_ANSWERS,
            "rooms.invited",
            { name: nameOf({ user: room.host }), title: room.title },
            {
              step: () =>
                void router.navigate({ to: "/school/rooms/$roomId", params: { roomId: room.id } }),
            },
          );
          refreshSchool(queryClient, "rooms");
          break;
        }
        case "roomLeft": {
          const reason = event.value.reason;
          if (event.value.session) setActiveSession(event.value.session);
          else setActiveSession(undefined);
          const closed = reason === school.RoomLeaveReason.CLOSED;
          if (!closed || useActiveSession.getState().closing !== event.value.roomId)
            say(
              SCHOOL_ANSWERS,
              closed
                ? "rooms.left.closed"
                : reason === school.RoomLeaveReason.REMOVED
                  ? "rooms.left.removed"
                  : "rooms.left.idle",
            );
          refreshSchool(queryClient, "rooms", "study");
          break;
        }
        case "roomTimer": {
          // A room's timer is also the timer of the session spent in it.
          const topicRoom = frame.topic.replace(/^study:/, "");
          setActiveTimer(topicRoom, event.value);
          if (useActiveSession.getState().session?.roomId === topicRoom) void load();
          break;
        }
        default:
      }
    });
    client.start();
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient, router]);

  // Whoever is in a room hears its timer wherever they are in the app.
  useEffect(() => {
    if (!roomId) return;
    const { release } = realtime().subscribe(`study:${roomId}`);
    realtime().start();
    return release;
  }, [roomId]);

  // "Still here": the server counts study time up to the last heartbeat only.
  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;
    const beat = async () => {
      try {
        const response = await studyClient().heartbeatStudySession({});
        if (stopped) return;
        setActiveSession(response.session, response.heartbeatIntervalSeconds);
        if (response.session?.state === school.SessionState.ENDED) {
          if (response.session.autoStopped) say(SCHOOL_ANSWERS, "study.autoStopped");
          refreshSchool(queryClient, "study", "rooms");
        }
      } catch (error) {
        if (!stopped && errorReason(error) === "NO_ACTIVE_SESSION") {
          setActiveSession(undefined);
          refreshSchool(queryClient, "study", "rooms");
        }
      }
    };
    const interval = window.setInterval(beat, Math.max(10, heartbeatSeconds) * 1000);
    // A background tab's timers are slowed down: catch up the moment it is looked at again.
    const onVisible = () => {
      if (document.visibilityState === "visible") void beat();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sessionId, heartbeatSeconds, queryClient]);

  return null;
}
