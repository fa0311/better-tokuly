import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { pushTo } from "@tokuly/core/query";
import { answerSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { router } from "expo-router";
import { CalendarX, Pencil, Play, Trash2 } from "lucide-react-native";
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
 * What a host does with a room of their own outside the room itself, and the form that goes with it (`form`): a card of
 * a list and the room's page offer it in places of their own (the web's `useMySpace`).
 *
 * `onDeleted`: once the room is deleted, a page about it has nothing left to show.
 */
export function useMySpace(space: spaces.Space, onDeleted?: () => void) {
  const { t } = useTranslation("spaces");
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

  return {
    start: () => void start(),
    starting,
    edit: () => setEditing(true),
    callOff: () =>
      cancel.ask(
        {
          title: t("confirm.cancelTitle"),
          description: t("confirm.cancelBody"),
          confirmLabel: t("mine.cancel"),
          danger: true,
        },
        undefined,
      ),
    callingOff: cancel.isPending,
    remove: () =>
      remove.ask(
        {
          title: t("confirm.deleteTitle"),
          description: t("confirm.deleteBody"),
          confirmLabel: t("mine.delete"),
          danger: true,
        },
        undefined,
      ),
    removing: remove.isPending,
    form: <SpaceForm visible={editing} space={space} onClose={() => setEditing(false)} />,
  };
}

export type MySpace = ReturnType<typeof useMySpace>;

export function StartButton({ mine }: { mine: MySpace }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  return (
    <Button
      testID="my-space-start"
      size="sm"
      icon={<Play size={16} color={colors["on-brand"]} />}
      loading={mine.starting}
      onPress={mine.start}
    >
      {t("mine.start")}
    </Button>
  );
}

export function DeleteButton({ mine }: { mine: MySpace }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  return (
    <Button
      testID="my-space-delete"
      size="sm"
      variant="ghost"
      tint="danger"
      icon={<Trash2 size={16} color={colors["word-danger"]} />}
      loading={mine.removing}
      onPress={mine.remove}
    >
      {t("mine.delete")}
    </Button>
  );
}

/**
 * Under a room of one's own in a list, on one line: start, change or call off one ahead, go to one that is on, delete
 * one that is over.
 */
export function MySpaceActions({ space }: { space: spaces.Space }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const mine = useMySpace(space);
  if (space.state === SpaceState.LIVE)
    return (
      <Button
        testID="my-space-open"
        size="sm"
        onPress={() => router.navigate(`/spaces/${space.id}`)}
      >
        {t("mine.open")}
      </Button>
    );
  if (space.state !== SpaceState.SCHEDULED) return <DeleteButton mine={mine} />;
  return (
    <>
      <StartButton mine={mine} />
      <Button
        testID="my-space-edit"
        size="sm"
        variant="secondary"
        icon={<Pencil size={16} color={colors.ink} />}
        onPress={mine.edit}
      >
        {t("mine.edit")}
      </Button>
      <Button
        testID="my-space-cancel"
        size="sm"
        variant="ghost"
        iconAlone
        icon={<CalendarX size={20} color={colors.ink} />}
        loading={mine.callingOff}
        onPress={mine.callOff}
      >
        {t("mine.cancel")}
      </Button>
      {mine.form}
    </>
  );
}
