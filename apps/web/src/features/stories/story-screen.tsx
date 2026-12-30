import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { storyPosts } from "@tokuly/core/stories";
import { useEffect, useRef } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { NotRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { usePageArrived } from "#/lib/visit";
import { useStory } from "./api";
import { closeStoryViewer, openStoryViewer, useStoryViewer } from "./viewer-store";

/**
 * `/stories/<id>`: where notifications, the feed and reports point for a
 * story. It plays the story full screen and, once the viewer is closed,
 * returns to where the person came from.
 */
export function StoryScreen({ storyId }: { storyId: string }) {
  const { t } = useTranslation("stories");
  const router = useRouter();
  const navigate = useNavigate();
  const story = useStory(storyId);
  const opened = useRef(false);
  const arrived = usePageArrived();
  const loaded = story.data;

  useEffect(() => {
    // Left for a page: come back to, it plays again.
    if (!arrived) opened.current = false;
    if (!arrived || !loaded || opened.current) return;
    opened.current = true;
    openStoryViewer([{ user: loaded.owner, posts: storyPosts([loaded]) }], {
      postId: loaded.id,
      onClose: () =>
        router.history.canGoBack() ? router.history.back() : void navigate({ to: "/notes" }),
    });
  }, [arrived, loaded, router, navigate]);

  // Leaving the page by other means (a link inside the viewer) closes the viewer without navigating again.
  useEffect(
    () => () => {
      if (useStoryViewer.getState().reels) {
        useStoryViewer.setState({ onClose: undefined });
        closeStoryViewer();
      }
    },
    [],
  );

  const waiting = <Skeleton className="mx-auto aspect-[9/16] max-h-[70dvh] rounded-[1.75rem]" />;
  if (!loaded)
    return (
      <Page title={t("page.title")} back="/notes">
        <NotRead
          query={story}
          namespace="stories"
          loading={waiting}
          gone={
            <Link
              to="/notes"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("page.toNotes")}
            </Link>
          }
        />
      </Page>
    );
  return (
    <Page title={t("page.title")} back="/notes">
      <AdultsRating on={loaded.adultsOnly} />
      {waiting}
    </Page>
  );
}
