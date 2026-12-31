import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { spaces } from "@tokuly/api";
import { pushTo } from "@tokuly/core/query";
import { answerSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { CalendarX, Pencil, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonLook } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { voice } from "#/features/voice";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { spaceClient } from "./api";
import { adoptSpace } from "./session";
import { SpaceForm } from "./space-form";

/**
 * What a host can do with a room of their own outside the room itself, and the questions and the form that go with it
 * (`dialogs`): a card of a list and the room's page offer it in places of their own.
 */
export function useMySpace(space: spaces.Space, onDeleted?: () => void) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState<"cancel" | "delete" | null>(null);
  const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));
  const refreshLists = () => void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });

  const start = useMutation({
    mutationFn: async () =>
      (await voice.mayLeaveFor({ kind: "space", id: space.id }))
        ? answerSpace(queryClient, space.id, spaceClient().startSpace({ spaceId: space.id }))
        : null,
    onSuccess: async (response) => {
      if (!response) return;
      refreshLists();
      if (!response.space) return;
      void navigate({ to: "/spaces/$spaceId", params: { spaceId: space.id } });
      await adoptSpace(queryClient, response.space, response.credentials);
    },
    onError: fail,
  });
  const cancel = useMutation({
    mutationFn: () =>
      answerSpace(queryClient, space.id, spaceClient().cancelSpace({ spaceId: space.id })),
    onSuccess: () => {
      refreshLists();
      say(SPACES_ANSWERS, "toast.cancelled");
    },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => spaceClient().deleteSpace({ spaceId: space.id }),
    onSuccess: () => {
      pushTo<spaces.Space | null>(queryClient, spacesKeys.space(space.id), () => null);
      refreshLists();
      say(SPACES_ANSWERS, "toast.deleted");
      onDeleted?.();
    },
    onError: fail,
  });

  return {
    start: () => start.mutate(),
    starting: start.isPending,
    edit: () => setEditing(true),
    callOff: () => setConfirming("cancel"),
    remove: () => setConfirming("delete"),
    dialogs: (
      <>
        <SpaceForm open={editing} onOpenChange={setEditing} space={space} />
        <ConfirmDialog
          open={confirming === "cancel"}
          onOpenChange={(open) => !open && setConfirming(null)}
          title={t("confirm.cancelTitle")}
          description={t("confirm.cancelBody")}
          confirmLabel={t("mine.cancel")}
          danger
          send={() => cancel.mutateAsync()}
        />
        <ConfirmDialog
          open={confirming === "delete"}
          onOpenChange={(open) => !open && setConfirming(null)}
          title={t("confirm.deleteTitle")}
          description={t("confirm.deleteBody")}
          confirmLabel={t("mine.delete")}
          danger
          send={() => remove.mutateAsync()}
        />
      </>
    ),
  };
}

/**
 * Under a room of one's own in a list: start, change or call off an upcoming one, go to a live one, delete one that
 * is over.
 */
export function MySpaceActions({ space }: { space: spaces.Space }) {
  const { t } = useTranslation("spaces");
  const mine = useMySpace(space);
  const state = space.state;
  return (
    <>
      {state === spaces.SpaceState.SCHEDULED && (
        <>
          <Button
            size="sm"
            variant="lime"
            icon={<Play className="size-4" />}
            loading={mine.starting}
            onClick={mine.start}
          >
            {t("mine.start")}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={<Pencil className="size-4" />}
            onClick={mine.edit}
          >
            {t("mine.edit")}
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("mine.cancel")}
            onClick={mine.callOff}
          >
            <CalendarX className="size-5" />
          </Button>
        </>
      )}
      {state === spaces.SpaceState.LIVE && (
        <Link
          to="/spaces/$spaceId"
          params={{ spaceId: space.id }}
          className={buttonLook({ size: "sm" })}
        >
          {t("mine.open")}
        </Link>
      )}
      {(state === spaces.SpaceState.ENDED || state === spaces.SpaceState.CANCELLED) && (
        <Button
          size="sm"
          variant="ghost"
          icon={<Trash2 className="size-4" />}
          onClick={mine.remove}
        >
          {t("mine.delete")}
        </Button>
      )}
      {mine.dialogs}
    </>
  );
}
