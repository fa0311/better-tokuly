import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { isNotFound } from "@tokuly/api";
import { storyPosts } from "@tokuly/core/stories";
import { useEffect, useRef } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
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
  const loaded = story.data;

  useEffect(() => {
    if (!loaded || opened.current) return;
    opened.current = true;
    openStoryViewer([{ user: loaded.owner, posts: storyPosts([loaded]) }], {
      postId: loaded.id,
      onClose: () =>
        router.history.canGoBack() ? router.history.back() : void navigate({ to: "/notes" }),
    });
  }, [loaded, router, navigate]);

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

  if (story.isPending || loaded) {
    return (
      <Page title={t("page.title")} back="/notes">
        <AdultsRating on={loaded?.adultsOnly} />
        <Skeleton className="mx-auto aspect-[9/16] max-h-[70dvh] rounded-[1.75rem]" />
      </Page>
    );
  }
  if (story.error && !isNotFound(story.error))
    return (
      <Page title={t("page.title")} back="/notes">
        <LoadFailed error={story.error} retry={() => void story.refetch()} namespace="stories" />
      </Page>
    );
  return (
    <Page title={t("page.title")} back="/notes">
      <EmptyState
        emoji="🫧"
        title={t("page.gone")}
        body={t("page.goneBody")}
        action={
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
}
