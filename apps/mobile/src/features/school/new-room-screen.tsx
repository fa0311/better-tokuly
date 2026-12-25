import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { createRoomRequest, newRoomForm, refreshSchool } from "@tokuly/core/school";
import { ROOM_FIELD_OF_REASON } from "@tokuly/core/school/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { UserFace, useNameOf } from "#/components/identity";
import { Page, Row, Section } from "#/components/page";
import { FriendPicker } from "#/features/friends/friend-picker";
import { asAccount, NS, roomClient } from "./data";
import { type RoomDraft, RoomFormFields } from "./room-form";
import { takeSession } from "./session";
import { SubjectChoice } from "./subject-choice";

/**
 * `/school/new-room`: opens a study room, with what the host studies and the
 * friends invited right away. The host is in it at once; its timer waits for them.
 */
export function NewRoomScreen() {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const form = useAppForm({
    defaultValues: { ...newRoomForm(), subjectId: "", invitees: [] } as RoomDraft,
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await asAccount(() =>
          roomClient().createStudyRoom(
            createRoomRequest(
              value,
              value.subjectId,
              value.invitees.map((user) => user.id),
            ),
          ),
        );
        if (!response) return;
        takeSession(response.session, { heartbeatSeconds: response.heartbeatIntervalSeconds });
        refreshSchool(queryClient, "rooms", "study");
        if (response.room) router.replace(`/school/room?roomId=${response.room.id}`);
        else router.back();
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, NS);
      }
    },
  });
  const invitees = useStore(form.store, (state) => state.values.invitees);

  return (
    <Page testID="new-room">
      <Text className="text-sm text-ink-soft">{t("rooms.createLead")}</Text>
      <RoomFormFields form={form} />
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice testID="room-subject" value={value} onChange={change} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <Section title={t("rooms.inviteFriends")}>
        {invitees.map((user) => (
          <Row
            key={user.id}
            icon={<UserFace link={false} user={user} size="sm" />}
            label={nameOf({ user })}
            onPress={() => setPicking(true)}
          />
        ))}
        <Row testID="room-invite" label={t("rooms.invite")} onPress={() => setPicking(true)} />
      </Section>
      <form.AppForm>
        <form.SubmitButton testID="room-create" block size="lg">
          {t("rooms.createAction")}
        </form.SubmitButton>
      </form.AppForm>
      <FriendPicker
        testID="room-friend"
        visible={picking}
        title={t("rooms.inviteFriends")}
        initial={invitees}
        confirmLabel={t("common:actions.done")}
        onConfirm={(chosen) => {
          form.setFieldValue("invitees", chosen);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </Page>
  );
}
