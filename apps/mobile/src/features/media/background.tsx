import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { AFTER } from "@tokuly/core/actions";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import { shortKeys } from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import { storyKeys } from "@tokuly/core/stories";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import { storeVideo, videoKeys } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { addNetworkStateListener } from "expo-network";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useNextStep } from "#/features/engagement/next-step";
import { accountsOnDevice, currentAccount } from "#/features/session/account";
import { say } from "#/lib/say";
import {
  dismissPost,
  followVideos,
  isWatched,
  type Post,
  resumeInterrupted,
  resumePosts,
  usePosts,
} from "./posts";

/** What is said about a video: the newest word on it takes the place of the last. */
export const videoToastId = (post: Pick<Post, "id">) => `video-${post.id}`;

/** A video is published, or will be by itself, or is a draft: the studio goes on from here. */
function announceVideo(post: Post): void {
  const studio = {
    pathname: "/studio/videos/[videoId]",
    params: { videoId: post.resultId ?? "" },
  } as const;
  const watched = isWatched(post.id);
  say(
    VIDEO_ANSWERS,
    post.published === "now"
      ? "studio.toast.published"
      : post.published
        ? "studio.toast.publishWhenReady"
        : "studio.upload.left.draft",
    {},
    watched ? {} : { id: videoToastId(post), step: () => router.push(studio) },
  );
  if (watched) router.replace(studio);
}

/** A video that was refused with nobody looking at its page: why, and the way there. */
function announceRefused(post: Post): void {
  if (post.sessionId !== currentAccount()?.sessionId || isWatched(post.id)) return;
  say(
    VIDEO_ANSWERS,
    "studio.upload.left.failed",
    { reason: post.error },
    {
      id: videoToastId(post),
      step: () => router.push({ pathname: "/studio/upload", params: { post: post.id } }),
    },
  );
}

type NextStep = ReturnType<typeof useNextStep>;

/** The next step of what is up (`AFTER`), where it has a page to see it on. */
interface Next {
  story: NextStep;
  short: NextStep;
}

/** Says which posts of the account in use are up, and lets them go: once someone is looking. */
function announceDone(next: Next): void {
  if (AppState.currentState !== "active") return;
  const sessionId = currentAccount()?.sessionId;
  for (const post of usePosts.getState().posts) {
    if (post.status !== "done" || post.sessionId !== sessionId) continue;
    const id = post.resultId;
    if (post.kind === "video") announceVideo(post);
    else if (post.kind === "videoFile") say(MEDIA_ANSWERS, "mobile:posts.doneVideoFile");
    else if (post.kind === "story")
      say(
        STORIES_ANSWERS,
        "create.posted",
        {},
        id ? next.story({ post: { kind: "story", id } }) : {},
      );
    else
      say(SHORTS_ANSWERS, "create.done", {}, id ? next.short({ post: { kind: "short", id } }) : {});
    dismissPost(post.id);
  }
}

/** What a post became shows up in the lists. */
function refreshLists(queryClient: QueryClient, kind: Post["kind"]): void {
  if (kind === "story") {
    void queryClient.invalidateQueries({ queryKey: storyKeys.tray });
    void queryClient.invalidateQueries({ queryKey: ["stories", "user"] });
  } else if (kind === "videoFile") {
    // The video now has a new file on its way in: its editor and watch page show it.
    void queryClient.invalidateQueries({ queryKey: videoKeys.videos });
    void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
  } else if (kind === "video") {
    // The new video shows in the studio's list and as it is now, and the channel's count moves.
    void queryClient.invalidateQueries({ queryKey: videoKeys.videos });
    void queryClient.invalidateQueries({ queryKey: videoKeys.studio });
    void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
  } else void queryClient.invalidateQueries({ queryKey: shortKeys.lists });
}

/**
 * Runs while someone is signed in: posts on their way go on (at start, and
 * whenever the app comes back to the front), and what they became shows up
 * in the lists and is said in a toast. They stop before the account leaves (`lifecycle.ts`).
 */
export default function PostsBackground() {
  const queryClient = useQueryClient();
  const next = useRef<Next>(null!);
  next.current = {
    story: useNextStep(AFTER.storyPosted),
    short: useNextStep(AFTER.shortPosted),
  };

  useEffect(() => {
    const resume = () => {
      announceDone(next.current);
      void accountsOnDevice()
        .then((held) => held && resumePosts(held))
        .catch(() => {});
    };
    resume();
    const appState = AppState.addEventListener("change", (next) => {
      if (next === "active") resume();
    });
    let networkDown = false;
    const network = addNetworkStateListener((state) => {
      if (state.isConnected === false) {
        networkDown = true;
        return;
      }
      if (!networkDown) return;
      networkDown = false;
      resumeInterrupted();
    });
    return () => {
      appState.remove();
      network.remove();
    };
  }, []);

  // What a video became is what its pages know of it: the studio opens as it was published.
  useEffect(
    () => followVideos((item) => storeVideo(queryClient, item.summary?.shortId ?? "", item)),
    [queryClient],
  );

  useEffect(
    () =>
      usePosts.subscribe((state, previous) => {
        let finished = false;
        for (const post of state.posts) {
          if (previous.posts.find((held) => held.id === post.id)?.status === post.status) continue;
          if (post.status === "failed" && post.kind === "video") announceRefused(post);
          if (post.status !== "done") continue;
          refreshLists(queryClient, post.kind);
          finished = true;
        }
        if (finished) announceDone(next.current);
      }),
    [queryClient],
  );

  return null;
}
