import { useQueryClient } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import { hintTimelines } from "@tokuly/core/notes/hints";
import type { ServerFrame } from "@tokuly/realtime";
import { useEffect } from "react";
import { onDemand } from "#/components/on-demand";
import { loadModule, loadNow } from "#/lib/load-module";
import { onFramesLoading, realtime } from "#/lib/realtime";
import { useMe } from "#/stores/session";
import { ComposeHost } from "./compose-host";

const NoteSubjectCard = onDemand(
  () => import("./subject-card").then((module) => module.NoteSubjectCard),
  "notice",
);

// Saved and reacted-to notes are drawn as notes on `/bookmarks`. Registered once engagement has
// loaded, off the way of the first page: a list drawn before then draws again.
loadModule(
  () => import("#/features/engagement"),
  ({ registerSubjectCard }) => registerSubjectCard(common.SubjectType.NOTE, NoteSubjectCard),
);

/**
 * Runs while someone is signed in: keeps cached notes current from the
 * realtime connection (counters, deletions, link previews), tells timelines
 * when to look for new notes, and hosts the composer so any page can open
 * it. (Someone who stops being a friend: `./forget-user.ts`.) When the session
 * ends, what this browser kept for the account (drafts, reported views, the
 * notes known to be deleted) goes with it.
 */
export default function NotesBackground() {
  const queryClient = useQueryClient();
  const userId = useMe()?.user?.id;

  useEffect(() => {
    const client = realtime();
    // Pushes arrive from `Welcome` on: whatever was posted before it — while a timeline was
    // already loading or on screen, or while the connection was down — was not announced.
    const offWelcome = client.onFrame((frame) => {
      if (frame.body.case === "welcome") hintTimelines();
    });
    const applyFrame = () =>
      loadNow(() => import("./live")).then(
        ({ applyNotesFrame }) =>
          (_: unknown, frame: ServerFrame) =>
            applyNotesFrame(queryClient, frame),
      );
    const offNotes = onFramesLoading("notes", applyFrame);
    const offNotify = onFramesLoading("notify", applyFrame);
    client.start();
    const onVisible = () => {
      if (document.visibilityState === "visible") hintTimelines();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      offWelcome();
      offNotes();
      offNotify();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [queryClient]);

  useEffect(() => {
    if (!userId) return;
    let ended = false;
    let stop: (() => void) | undefined;
    loadModule(
      () => import("./drafted"),
      ({ followDrafted }) => {
        if (!ended) stop = followDrafted(queryClient, userId);
      },
    );
    return () => {
      ended = true;
      stop?.();
    };
  }, [queryClient, userId]);

  return <ComposeHost />;
}
