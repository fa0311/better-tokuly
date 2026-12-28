import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { pushTo } from "@tokuly/core/query";
import { answerSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { router } from "expo-router";
import { Pencil, Play, Trash2, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { startSpace } from "./session";
import { SpaceForm } from "./space-form";

const { SpaceState } = spaces;

/**
 * What a host does with a room of their own outside the room itself (the web's `MySpaceActions`):
 * start, change or call off one ahead, go to one that is on, delete one that is over.
 */
export function MySpaceActions({
  space,
  onDeleted,
}: {
  space: spaces.Space;
  /** Once the room is deleted: a page about it has nothing left to show. */
  onDeleted?(): void;
}) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [starting, setStarting] = useState(false);
  const spaceId = space.id;
  const refreshLists = () => void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });

  const start = async () => {
    setStarting(true);
    const started = await startSpace(queryClient, spaceId);
    setStarting(false);
    if (!started) return;
    refreshLists();
    router.navigate(`/spaces/${spaceId}`);
  };
  const cancel = useWrite({
    scope: `spaces:own:${spaceId}`,
    namespace: "spaces",
    once: true,
    send: (account, _asked: undefined) =>
      answerSpace(
        queryClient,
        spaceId,
        account.api.service(spaces.SpaceService).cancelSpace({ spaceId }),
      ),
    done: () => {
      refreshLists();
      say(SPACES_ANSWERS, "toast.cancelled");
    },
  });
  const remove = useWrite({
    scope: `spaces:own:${spaceId}`,
    namespace: "spaces",
    once: true,
    send: (account, _asked: undefined) =>
      account.api.service(spaces.SpaceService).deleteSpace({ spaceId }),
    done: () => {
      pushTo<spaces.Space | null>(queryClient, spacesKeys.space(spaceId), () => null);
      refreshLists();
      say(SPACES_ANSWERS, "toast.deleted");
      onDeleted?.();
    },
  });

  if (space.state === SpaceState.LIVE)
    return (
      <Button
        testID="my-space-open"
        size="sm"
        onPress={() => router.navigate(`/spaces/${spaceId}`)}
      >
        {t("mine.open")}
      </Button>
    );
  if (space.state !== SpaceState.SCHEDULED)
    return (
      <Button
        testID="my-space-delete"
        size="sm"
        variant="ghost"
        tint="danger"
        icon={<Trash2 size={16} color={colors.danger} />}
        loading={remove.isPending}
        onPress={() =>
          remove.ask(
            {
              title: t("confirm.deleteTitle"),
              description: t("confirm.deleteBody"),
              confirmLabel: t("mine.delete"),
              danger: true,
            },
            undefined,
          )
        }
      >
        {t("mine.delete")}
      </Button>
    );
  return (
    <>
      <Button
        testID="my-space-start"
        size="sm"
        icon={<Play size={16} color={colors["on-brand"]} />}
        loading={starting}
        onPress={() => void start()}
      >
        {t("mine.start")}
      </Button>
      <Button
        testID="my-space-edit"
        size="sm"
        variant="secondary"
        icon={<Pencil size={16} color={colors.ink} />}
        onPress={() => setEditing(true)}
      >
        {t("mine.edit")}
      </Button>
      <Button
        testID="my-space-cancel"
        size="sm"
        variant="ghost"
        tint="danger"
        icon={<X size={16} color={colors.danger} />}
        loading={cancel.isPending}
        onPress={() =>
          cancel.ask(
            {
              title: t("confirm.cancelTitle"),
              description: t("confirm.cancelBody"),
              confirmLabel: t("mine.cancel"),
              danger: true,
            },
            undefined,
          )
        }
      >
        {t("mine.cancel")}
      </Button>
      <SpaceForm visible={editing} space={space} onClose={() => setEditing(false)} />
    </>
  );
}
