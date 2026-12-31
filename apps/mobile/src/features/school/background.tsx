import { useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { SAID_BY, saysItself } from "@tokuly/core/notifications/said-here";
import { rereadOnWelcome } from "@tokuly/core/query";
import { refreshSchool, schoolKeys } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { router } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";
import { useNameOf } from "#/components/identity";
import { currentAccount } from "#/features/session/account";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import {
  followAccount,
  forgetReminder,
  heartbeat,
  loadSession,
  remindBeforeIdle,
  seenAutoStop,
  takeRoomTimer,
  takeSession,
  timerAccount,
  useStudyTimer,
} from "./session";

const Leave = school.RoomLeaveReason;

/**
 * Runs while someone is signed in: restores the study timer, keeps telling
 * the server "still here" while the app is open, reminds before the server
 * stops a timer left behind in the background, follows the room the person
 * studies in, and keeps friends who are studying current.
 */
export default function SchoolBackground() {
  const queryClient = useQueryClient();
  const nameOf = useNameOf();
  const sessionId = useStudyTimer((state) => state.session?.id);
  const roomId = useStudyTimer((state) => state.session?.roomId);
  const heartbeatSeconds = useStudyTimer((state) => state.heartbeatSeconds);
  const autoStopped = useStudyTimer((state) => state.autoStopped);

  useEffect(() => saysItself(SAID_BY.school), []);

  // The timer as the server has it: on sign-in, and on every Welcome of the connection.
  useEffect(() => {
    const account = currentAccount();
    if (!account) return;
    followAccount(account);
    void loadSession(account);
    const client = realtime();
    // Friends who started or stopped studying before the connection was up, or while it was down.
    const offWelcome = rereadOnWelcome(queryClient, client, [schoolKeys.studying]);
    const off = client.onFrame((frame) => {
      if (frame.body.case === "welcome") {
        void loadSession(account);
        return;
      }
      if (frame.body.case !== "school") return;
      const event = frame.body.value.event;
      switch (event.case) {
        case "session":
          takeSession(event.value);
          if (event.value.state === school.SessionState.ENDED)
            refreshSchool(queryClient, "study", "rooms");
          return;
        case "friendStudying":
          void queryClient.invalidateQueries({ queryKey: schoolKeys.studying });
          return;
        case "cheer": {
          say(SCHOOL_ANSWERS, "study.cheered", { name: nameOf({ user: event.value.from }) });
          void queryClient.invalidateQueries({
            queryKey: schoolKeys.cheers(event.value.sessionId),
          });
          const { session } = useStudyTimer.getState();
          if (session?.id === event.value.sessionId)
            useStudyTimer.setState({ session: { ...session, cheerCount: session.cheerCount + 1 } });
          return;
        }
        case "roomInvitation": {
          const { id: invitedTo, host, title } = event.value;
          say(
            SCHOOL_ANSWERS,
            "rooms.invited",
            { name: nameOf({ user: host }), title },
            { step: () => router.push(`/school/room?roomId=${invitedTo}`) },
          );
          refreshSchool(queryClient, "rooms");
          return;
        }
        case "roomLeft": {
          takeSession(event.value.session, { explained: true });
          const reason = event.value.reason;
          const closed = reason === Leave.CLOSED;
          if (!closed || useStudyTimer.getState().closing !== event.value.roomId)
            say(
              SCHOOL_ANSWERS,
              closed
                ? "rooms.left.closed"
                : reason === Leave.REMOVED
                  ? "rooms.left.removed"
                  : "rooms.left.idle",
            );
          refreshSchool(queryClient, "rooms", "study");
          return;
        }
        case "roomTimer": {
          // A room's timer is also the timer of the session spent in it.
          const topicRoom = frame.topic.replace(/^study:/, "");
          takeRoomTimer(topicRoom, event.value);
          if (useStudyTimer.getState().session?.roomId === topicRoom) void loadSession(account);
          return;
        }
        default:
      }
    });
    client.start();
    return () => {
      off();
      offWelcome();
    };
  }, [queryClient]);

  // Whoever is in a room hears its timer wherever they are in the app.
  useEffect(() => {
    if (!roomId) return;
    const { release } = realtime().subscribe(`study:${roomId}`);
    realtime().start();
    return release;
  }, [roomId]);

  // "Still here" while the app is open, from the moment the timer is known.
  // Off screen the phone runs no timers: a last heartbeat on the way out, a
  // reminder before the server's limit, and a heartbeat the moment the app is
  // back (which counts the time between).
  useEffect(() => {
    if (!sessionId) return;
    const beat = () => {
      const account = timerAccount();
      if (account) void heartbeat(account);
    };
    let interval: ReturnType<typeof setInterval> | undefined;
    const onScreen = () => {
      clearInterval(interval);
      interval = setInterval(beat, Math.max(10, heartbeatSeconds) * 1000);
    };
    // A timer found running (the app was closed, or opened from the reminder)
    // is spoken for at once: the next interval may be past the server's limit.
    if (AppState.currentState === "active") {
      beat();
      onScreen();
    }
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void forgetReminder();
        beat();
        onScreen();
      } else if (state === "background") {
        clearInterval(interval);
        beat();
        void remindBeforeIdle();
      }
    });
    return () => {
      clearInterval(interval);
      appState.remove();
    };
  }, [sessionId, heartbeatSeconds]);

  useEffect(() => {
    if (!autoStopped) return;
    seenAutoStop();
    refreshSchool(queryClient, "study", "rooms");
    say(SCHOOL_ANSWERS, "study.autoStopped");
  }, [autoStopped, queryClient]);

  return null;
}
