import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { shortKeys } from "@tokuly/core/shorts";
import { storyKeys } from "@tokuly/core/stories";
import { videoKeys } from "@tokuly/core/video";
import { addNetworkStateListener } from "expo-network";
import { useEffect } from "react";
import { AppState } from "react-native";
import { toast } from "#/components/toast";
import { accountsOnDevice, currentAccount } from "#/features/session/account";
import i18n from "#/lib/i18n";
import { dismissPost, type Post, resumeInterrupted, resumePosts, usePosts } from "./posts";

const DONE = {
  story: "posts.doneStory",
  short: "posts.doneShort",
  video: "posts.doneVideo",
  videoFile: "posts.doneVideoFile",
} as const;

/** Says which posts of the account in use are up, and lets them go: once someone is looking. */
function announceDone(): void {
  if (AppState.currentState !== "active") return;
  const sessionId = currentAccount()?.sessionId;
  for (const post of usePosts.getState().posts) {
    if (post.status !== "done" || post.sessionId !== sessionId) continue;
    toast.success(i18n.t(DONE[post.kind], { ns: "mobile" }));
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
    // The new draft shows in the studio's list, and the channel's count of videos moves.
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

  useEffect(() => {
    const resume = () => {
      announceDone();
      void accountsOnDevice()
        .then(resumePosts)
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

  useEffect(
    () =>
      usePosts.subscribe((state, previous) => {
        let finished = false;
        for (const post of state.posts) {
          if (post.status !== "done") continue;
          if (previous.posts.find((held) => held.id === post.id)?.status === "done") continue;
          refreshLists(queryClient, post.kind);
          finished = true;
        }
        if (finished) announceDone();
      }),
    [queryClient],
  );

  return null;
}
