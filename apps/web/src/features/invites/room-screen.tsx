import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { roomInvites } from "@tokuly/api";
import {
  INVITES_ANSWERS,
  ROOM_INVITE_REFUSALS,
  type RoomKindKey,
  roomInviteHref,
  roomInviteQuery,
  roomKindOf,
} from "@tokuly/core/invites";
import { spacesKeys } from "@tokuly/core/spaces";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStatus } from "#/stores/session";
import { roomInviteClient } from "./client";
import { InviteLanding } from "./landing";

const EMOJI: Record<RoomKindKey, string> = { hangout: "🛋️", space: "🎙️", studyRoom: "📚" };

/** `/join/room/<code>`: the landing page of a link to a hangout, a space or a study room. */
export function RoomInviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("invites");
  const status = useSessionStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = roomInviteQuery(roomInviteClient, code);
  const preview = useQuery({
    ...query,
    // What it answers a visitor is not what it answers the account they come back with.
    queryKey: [...query.queryKey, status],
    enabled: status !== "unknown",
    retry: false,
  });
  const open = (room: roomInvites.Room | undefined) => {
    if (!room) return;
    switch (roomKindOf(room.kind)) {
      case "hangout":
        return void navigate({ to: "/spaces/hangouts/$hangoutId", params: { hangoutId: room.id } });
      case "space":
        return void navigate({ to: "/spaces/$spaceId", params: { spaceId: room.id } });
      case "studyRoom":
        return void navigate({ to: "/school/rooms/$roomId", params: { roomId: room.id } });
    }
  };
  const join = useMutation({
    mutationFn: () => roomInviteClient().joinRoomByInvite({ code }),
    onSuccess: ({ room }) => {
      void queryClient.invalidateQueries({ queryKey: spacesKeys.all });
      say(INVITES_ANSWERS, "landing.welcome");
      // The press was to be in the room, not at its door.
      if (room) askToJoin(room.id);
      open(room);
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "invites" }));
      void queryClient.invalidateQueries({ queryKey: query.queryKey });
    },
  });

  const room = preview.data;
  const kind = room && roomKindOf(room.kind);
  return (
    <InviteLanding
      query={preview}
      namespace="invites"
      refusals={ROOM_INVITE_REFUSALS}
      outside={{
        here: roomInviteHref(code),
        says: room && !room.title ? t("room.friendsOnly") : undefined,
      }}
      invitation={
        room &&
        kind && {
          picture: (
            <div
              aria-hidden
              className="grid size-24 place-items-center rounded-3xl border-2 border-ink bg-brand-soft text-5xl"
            >
              {room.emoji || EMOJI[kind]}
            </div>
          ),
          inviter: { user: room.inviter },
          name: room.title || t(`room.${kind}`),
          facts: room.title && (
            <>
              <span>{t(`room.${kind}`)}</span>
              <span>
                {t(kind === "hangout" ? "room.members" : "room.inside", {
                  count: room.peopleCount,
                })}
              </span>
            </>
          ),
          standing: room.room
            ? { is: "in", open: () => open(room.room), label: t("room.open") }
            : { is: "welcome", join: () => join.mutate(), joining: join.isPending },
        }
      }
    />
  );
}
