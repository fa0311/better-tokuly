import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { feed } from "@tokuly/api";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "#/components/ui/confirm";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { ActivityRow } from "./activity-row";
import { activityClient, feedKeys } from "./api";

/** Entries of the viewer's own log, each leading to what it is about and to be taken out of the log. */
export function LogRows({ activities }: { activities: feed.Activity[] }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState<feed.Activity>();
  const remove = useMutation({
    mutationFn: (activity: feed.Activity) =>
      activityClient().deleteActivity({ activityId: activity.id }),
    onSuccess: async () => {
      setRemoving(undefined);
      await queryClient.invalidateQueries({ queryKey: feedKeys.all });
      say(NOTES_ANSWERS, "activity.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });
  return (
    <>
      <div className="flex flex-col gap-1.5">
        {activities.map((activity) => (
          <ActivityRow
            key={activity.id}
            activity={activity}
            showAudience
            trailing={
              <button
                type="button"
                aria-label={t("activity.delete")}
                onClick={() => setRemoving(activity)}
                className="grid size-9 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2 hover:text-danger"
              >
                <Trash2 className="size-4" />
              </button>
            }
          />
        ))}
      </div>
      <ConfirmDialog
        open={removing !== undefined}
        onOpenChange={(open) => !open && setRemoving(undefined)}
        title={t("activity.deleteTitle")}
        description={t("activity.deleteBody")}
        confirmLabel={t("activity.deleteConfirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing)}
      >
        {removing && (
          <p className="rounded-2xl bg-surface-2 px-3 py-2.5 text-[15px] font-bold">
            {removing.summary}
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
