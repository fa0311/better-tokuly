import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { roomInvites } from "@tokuly/api";
import {
  INVITES_ANSWERS,
  ROOM_INVITE_REFUSALS,
  type RoomKindKey,
  roomInviteQuery,
  roomKindOf,
} from "@tokuly/core/invites";
import { spacesKeys } from "@tokuly/core/spaces";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { Redirect, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useScreenInFront } from "#/lib/screen-in-front";
import { sticker, useTheme } from "#/lib/theme";
import { roomInviteClient } from "./client";
import { InviteFact, InviteLanding } from "./landing";

const EMOJI: Record<RoomKindKey, string> = { space: "🎙️", studyRoom: "📚" };

/**
 * Over this page, as on the web: in its place a space, which covers the tabs, would take theirs too.
 * `joining`: the press was to be in the room, not at its door.
 */
function open(room: roomInvites.Room | undefined, { joining = false } = {}) {
  if (!room) return;
  const { id } = room;
  switch (roomKindOf(room.kind)) {
    case "space":
      if (joining) askToJoin(id, `/spaces/${id}`);
      return router.push({ pathname: "/spaces/[id]", params: { id } });
    case "studyRoom":
      if (joining) askToJoin(id, "/school/room");
      return router.push({ pathname: "/school/room", params: { roomId: id } });
  }
}

/** `/join/room/<code>`: the landing page of a link to a space or a study room, as on the web. The links of hangouts have this address too: those are groups, whose links have a page of their own. */
export function RoomInviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("invites");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const query = roomInviteQuery(roomInviteClient, code);
  // Read again at every return: back from the room it says whether they are still in it.
  const enabled = useScreenInFront();
  const preview = useQuery({ ...query, retry: false, staleTime: 0, enabled });
  const join = useMutation({
    mutationFn: () => roomInviteClient().joinRoomByInvite({ code }),
    onSuccess: ({ room }) => {
      void queryClient.invalidateQueries({ queryKey: spacesKeys.all });
      say(INVITES_ANSWERS, "landing.welcome");
      open(room, { joining: true });
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "invites" }));
      void queryClient.invalidateQueries({ queryKey: query.queryKey });
    },
  });

  const room = preview.data;
  if (room?.group) return <Redirect href={`/chat/join/${encodeURIComponent(code)}`} />;
  const kind = room && roomKindOf(room.kind);
  return (
    <InviteLanding
      query={preview}
      namespace="invites"
      refusals={ROOM_INVITE_REFUSALS}
      invitation={
        room &&
        kind && {
          picture: (
            <View
              className="size-24 items-center justify-center rounded-[28px] bg-brand-soft"
              style={sticker(colors)}
            >
              <Text className="text-5xl">{EMOJI[kind]}</Text>
            </View>
          ),
          inviter: { user: room.inviter },
          name: room.title || t(`room.${kind}`),
          facts: room.title && (
            <>
              <InviteFact>{t(`room.${kind}`)}</InviteFact>
              <InviteFact>{t("room.inside", { count: room.peopleCount })}</InviteFact>
            </>
          ),
          about: !room.title && (
            <Text className="text-center text-sm text-ink-soft">{t("room.friendsOnly")}</Text>
          ),
          standing: room.room
            ? { is: "in", open: () => open(room.room), label: t("room.open") }
            : { is: "welcome", join: () => join.mutate(), joining: join.isPending },
        }
      }
    />
  );
}
