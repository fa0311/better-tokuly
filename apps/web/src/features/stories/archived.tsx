import { type notes, toMillis } from "@tokuly/api";
import { storyPosts } from "@tokuly/core/stories";
import { Eye, Images, Sparkles } from "lucide-react";
import { Chip } from "#/components/ui/card";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { storyCover } from "./api";
import { StoryCover } from "./cover";
import { openStoryViewer } from "./viewer-store";

/**
 * The viewer's own stories as tiles, each opening the viewer among the others given: there it can go
 * into a highlight, be shared or deleted.
 */
export function ArchivedStories({ stories }: { stories: notes.Story[] }) {
  const { t, i18n } = useTranslation("stories");
  const me = useMe();
  const play = (story: notes.Story) =>
    me?.user &&
    openStoryViewer([{ user: me.user, posts: storyPosts(stories) }], { postId: story.id });
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-testid="archived-stories">
      {stories.map((story) => (
        <li key={story.id}>
          <button
            type="button"
            onClick={() => play(story)}
            className="pressable sticker relative block aspect-[3/4] w-full overflow-hidden rounded-card bg-surface-3 text-left text-white"
            data-testid="archived-story"
          >
            <StoryCover image={storyCover(story)} width={240} className="absolute inset-0" />
            <span className="absolute inset-x-0 top-0 flex flex-wrap gap-1 p-2">
              {!story.expired && (
                <Chip className="border-2 border-ink bg-lime text-[11px] font-black text-[#17122b]">
                  {t("archive.live")}
                </Chip>
              )}
              {story.highlighted && (
                <Chip className="border-2 border-ink bg-sun text-[11px] font-black text-[#17122b]">
                  <Sparkles className="size-3" />
                  {t("archive.highlighted")}
                </Chip>
              )}
            </span>
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pt-8 pb-2">
              {story.title && (
                <span className="line-clamp-2 text-sm font-black leading-snug">{story.title}</span>
              )}
              <span className="mt-0.5 flex items-center gap-2 text-xs font-bold text-white/85">
                <span>
                  {new Date(toMillis(story.createdAt)).toLocaleDateString(i18n.language, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <Eye className="size-3.5" />
                  {story.viewCount}
                </span>
                {story.items.length > 1 && (
                  <span className="inline-flex items-center gap-0.5">
                    <Images className="size-3.5" />
                    {story.items.length}
                  </span>
                )}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
