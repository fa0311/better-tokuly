import { useRouterState } from "@tanstack/react-router";
import { Suspense, useEffect } from "react";
import { onDemand } from "#/components/on-demand";
import { usePageArrived, useVisitMemory } from "#/lib/visit";
import { type LeftStory, returnToStories, useStoryViewer } from "./viewer-store";

const StoryViewer = onDemand(
  () => import("./viewer").then((module) => module.StoryViewer),
  "toast",
);

/** On a page that was left from the viewer, it is open again. One for each visit. */
function Returned() {
  const { left } = useVisitMemory<LeftStory>("story");
  const arrived = usePageArrived();
  useEffect(() => {
    if (arrived && left?.playing) returnToStories(left.playing);
  }, [arrived, left]);
  return null;
}

/** The viewer, mounted once with the stories background; it loads the first time a story opens. */
export function StoryViewerHost() {
  const reels = useStoryViewer((state) => state.reels);
  const opening = useStoryViewer((state) => state.opening);
  const reelIndex = useStoryViewer((state) => state.reelIndex);
  const postId = useStoryViewer((state) => state.postId);
  // Not the page that is drawn: back can come before the one that was opened from here.
  const visit = useRouterState({ select: ({ location }) => location.state.__TSR_key });
  return (
    <>
      <Returned key={visit} />
      {reels && (
        <Suspense fallback={null}>
          <StoryViewer key={opening} reels={reels} startReel={reelIndex} startPostId={postId} />
        </Suspense>
      )}
    </>
  );
}
