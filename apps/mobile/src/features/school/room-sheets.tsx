import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { maxItems, school } from "@tokuly/api";
import { roomInviteSubject, roomLinks } from "@tokuly/core/invites";
import { refreshSchool, roomFormOf, schoolKeys, updateRoomRequest } from "@tokuly/core/school";
import { ROOM_FIELD_OF_REASON } from "@tokuly/core/school/rules";
import { useTranslation } from "react-i18next";
import { Heading } from "#/components/block";
import { changedFrom, savedWhole, showRefusal, useAppForm } from "#/components/form";
import { Notice } from "#/components/notice";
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
  const opened: RoomDraft = { ...roomFormOf(room), subjectId: "", invitees: [] };
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await asAccount(() =>
          roomClient().updateStudyRoom(
            updateRoomRequest(room, value, changedFrom(formApi, opened).mode),
          ),
        );
        if (!response) return;
        refreshSchool(queryClient, "rooms");
        if (savedWhole(formApi, value)) onDone();
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, NS);
      }
    },
  });
  const mode = useStore(form.store, (state) => state.values.mode);
  return (
    <FormScrollView
      contentContainerClassName="gap-4 pb-4"
      footer={
        <form.AppForm>
          <form.SubmitButton testID="room-settings-save" block>
            {t("common:actions.save")}
          </form.SubmitButton>
        </form.AppForm>
      }
    >
      <Heading>{t("rooms.settings")}</Heading>
      <RoomFormFields form={form} />
      {mode !== roomFormOf(room).mode && <Notice>{t("rooms.modeChangeNote")}</Notice>}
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
      at={visible ? "invite" : undefined}
      onClose={onClose}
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
