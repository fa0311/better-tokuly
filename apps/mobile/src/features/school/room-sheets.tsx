import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { maxItems, school } from "@tokuly/api";
import { roomInviteSubject, roomLinks } from "@tokuly/core/invites";
import { refreshSchool, roomFormOf, schoolKeys, updateRoomRequest } from "@tokuly/core/school";
import { ROOM_FIELD_OF_REASON } from "@tokuly/core/school/rules";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Heading } from "#/components/block";
import { showRefusal, useAppForm } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { roomInviteClient } from "#/features/invites/client";
import { InviteSheet } from "#/features/invites/sheet";
import { errorMessage } from "#/lib/errors";
import { asAccount, NS, roomClient } from "./data";
import { type RoomDraft, RoomFormFields } from "./room-form";

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** Friends that can be invited in one go. */
const MAX_INVITES = maxItems(school.InviteToStudyRoomRequestSchema, "userIds");

/** Host: the room's title, audience, timer and size. */
export function RoomSettingsSheet({
  room,
  visible,
  onClose,
}: {
  room: school.StudyRoom;
  visible: boolean;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="room-settings">
      {visible && <SettingsForm room={room} onDone={onClose} />}
    </Sheet>
  );
}

function SettingsForm({ room, onDone }: { room: school.StudyRoom; onDone(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { ...roomFormOf(room), subjectId: "", invitees: [] } as RoomDraft,
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await asAccount(() =>
          roomClient().updateStudyRoom(updateRoomRequest(room, value)),
        );
        if (!response) return;
        refreshSchool(queryClient, "rooms");
        onDone();
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, NS);
      }
    },
  });
  const mode = useStore(form.store, (state) => state.values.mode);
  return (
    <FormScrollView contentContainerClassName="gap-4 pb-4">
      <Heading>{t("rooms.settings")}</Heading>
      <RoomFormFields form={form} />
      {mode !== roomFormOf(room).mode && (
        <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
          {t("rooms.modeChangeNote")}
        </Text>
      )}
      <form.AppForm>
        <form.SubmitButton testID="room-settings-save" block>
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}

/** Host: inviting to the room (`#/features/invites`), and taking invitations back. */
export function InvitesSheet({
  room,
  visible,
  onClose,
}: {
  room: school.StudyRoom;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const reread = () => void queryClient.invalidateQueries({ queryKey: schoolKeys.room(room.id) });
  const uninvite = useMutation({
    mutationFn: (userId: string) =>
      asAccount(() => roomClient().uninviteFromStudyRoom({ roomId: room.id, userId })),
    onSuccess: reread,
    onError: fail,
  });
  return (
    <InviteSheet
      view={visible ? "invite" : undefined}
      onView={(view) => !view && onClose()}
      room={{
        name: room.title,
        namespace: NS,
        links: roomLinks(roomInviteClient, "studyRoom", room.id),
        subjectOf: roomInviteSubject,
        friends: {
          lead: t("rooms.inviteLead"),
          taken: [...room.invitees, ...room.members.flatMap(({ user }) => user ?? [])].map(
            ({ id }) => id,
          ),
          limit: MAX_INVITES,
          invite: async (userIds) => {
            await roomClient().inviteToStudyRoom({ roomId: room.id, userIds });
            reread();
            return userIds.length;
          },
        },
        invited: { people: room.invitees, takeBack: (userId) => uninvite.mutate(userId) },
      }}
    />
  );
}
