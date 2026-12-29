import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DELETING, type DeletablePost } from "@tokuly/core/actions";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { dropSubject } from "@tokuly/core/happenings";
import type { PostRef } from "@tokuly/core/map";
import { removeMoment, vlogsChanged } from "@tokuly/core/moments";
import { deleteNote } from "@tokuly/core/notes";
import { removeShortEverywhere } from "@tokuly/core/shorts";
import { removeStory } from "@tokuly/core/stories";
import { removeVideoEverywhere } from "@tokuly/core/video";
import { toast } from "sonner";
import { ConfirmDialog } from "#/components/ui/confirm";
import { momentClient, vlogClient } from "#/features/moments/api";
import { markNoteDeleted, noteClient } from "#/features/notes/api";
import { shortClient } from "#/features/shorts/api";
import { storyClient } from "#/features/stories/api";
import { videoClient } from "#/features/video/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";

/** Asks, then deletes one of the viewer's posts wherever it is shown. */
export function DeletePostDialog({
  post: { kind, id },
  title,
  onClose,
}: {
  post: PostRef & { kind: DeletablePost };
  title: string;
  onClose(): void;
}) {
  const { t } = useTranslation(["common", "notes", "stories", "moments", "shorts", "video"]);
  const queryClient = useQueryClient();
  const words = DELETING[kind];
  const remove = useMutation({
    mutationFn: async () => {
      switch (kind) {
        case "note":
          await deleteNote(queryClient, noteClient(), id, { hide: markNoteDeleted });
          break;
        case "story":
          await storyClient().deleteStory({ storyId: id });
          removeStory(queryClient, id);
          break;
        case "moment":
          await momentClient().deleteMoment({ momentId: id });
          removeMoment(queryClient, id);
          break;
        case "vlog":
          await vlogClient().deleteVlog({ vlogId: id });
          vlogsChanged(queryClient, id);
          break;
        case "short":
          await shortClient().deleteShort({ shortId: id });
          removeShortEverywhere(queryClient, id);
          break;
        case "video":
          await videoClient().deleteVideo({ videoId: id });
          removeVideoEverywhere(queryClient, id);
      }
      dropSubject(queryClient, id);
    },
    onSuccess: () => {
      onClose();
      say(ENGAGEMENT_ANSWERS, words.done);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });
  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title={t(words.title, { title })}
      description={t(words.body)}
      confirmLabel={t("common:actions.delete")}
      danger
      loading={remove.isPending}
      onConfirm={() => remove.mutate()}
    />
  );
}
