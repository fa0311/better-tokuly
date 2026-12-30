import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { moments, notes, shorts, video } from "@tokuly/api";
import { DELETING, type DeletablePost, REFUSED } from "@tokuly/core/actions";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { dropSubject } from "@tokuly/core/happenings";
import { removeMoment, vlogsChanged } from "@tokuly/core/moments";
import { deleteNote } from "@tokuly/core/notes";
import { removeShortEverywhere } from "@tokuly/core/shorts";
import { removeStory } from "@tokuly/core/stories";
import { removeVideoEverywhere } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { markNoteDeleted } from "#/features/notes/data";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

/** Asks, then deletes one of the viewer's posts wherever it is shown; as the web's `DeletePostDialog`. */
export function useDeletePost(): (kind: DeletablePost, id: string, title: string) => void {
  const { t } = useTranslation(["common", "notes", "stories", "moments", "shorts", "video"]);
  const queryClient = useQueryClient();
  return (kind, id, title) => {
    const words = DELETING[kind];
    void confirm({
      title: t(words.title, { title }),
      description: t(words.body),
      confirmLabel: t("common:actions.delete"),
      danger: true,
      send: async () => {
        try {
          const done = await asAccount(async ({ api }) => {
            await DELETE[kind](queryClient, api, id);
            return true;
          });
          if (!done) return;
          dropSubject(queryClient, id);
          say(ENGAGEMENT_ANSWERS, words.done);
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "notes" }));
          return REFUSED;
        }
      },
    });
  };
}

const DELETE: Record<
  DeletablePost,
  (queryClient: QueryClient, api: Account["api"], id: string) => Promise<void>
> = {
  note: (queryClient, api, noteId) =>
    deleteNote(queryClient, api.service(notes.NoteService), noteId, {
      hide: (gone) => markNoteDeleted(queryClient, gone),
    }),
  story: async (queryClient, api, storyId) => {
    await api.service(notes.StoryService).deleteStory({ storyId });
    removeStory(queryClient, storyId);
  },
  moment: async (queryClient, api, momentId) => {
    await api.service(moments.MomentService).deleteMoment({ momentId });
    removeMoment(queryClient, momentId);
  },
  vlog: async (queryClient, api, vlogId) => {
    await api.service(moments.VlogService).deleteVlog({ vlogId });
    vlogsChanged(queryClient, vlogId);
  },
  short: async (queryClient, api, shortId) => {
    await api.service(shorts.ShortService).deleteShort({ shortId });
    removeShortEverywhere(queryClient, shortId);
  },
  video: async (queryClient, api, videoId) => {
    await api.service(video.VideoService).deleteVideo({ videoId });
    removeVideoEverywhere(queryClient, videoId);
  },
};
