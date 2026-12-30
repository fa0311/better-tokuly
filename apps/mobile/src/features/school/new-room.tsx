import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { createRoomRequest, newRoomForm, refreshSchool } from "@tokuly/core/school";
import { ROOM_FIELD_OF_REASON } from "@tokuly/core/school/rules";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { PeopleField } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import type { FromGroup } from "#/features/create/start-together";
import { asAccount, NS, roomClient } from "./data";
import { type RoomDraft, RoomFormFields } from "./room-form";
import { takeSession } from "./session";
import { SubjectChoice } from "./subject-choice";

/**
 * Opens a study room, with what the host studies and the friends invited right away. The host is in
 * it at once; its timer waits for them.
 */
export function NewRoomFields({
  invited = [],
  group,
  onDone,
}: {
  invited?: common.UserSummary[];
  /** Started from it: everyone in it is asked in. */
  group?: FromGroup;
  onDone(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { ...newRoomForm(), subjectId: "", invitees: invited } as RoomDraft,
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await asAccount(() =>
          roomClient().createStudyRoom(
            createRoomRequest(
              value,
              value.subjectId,
              value.invitees.map((user) => user.id),
              group?.id,
            ),
          ),
        );
        if (!response) return;
        takeSession(response.session, { heartbeatSeconds: response.heartbeatIntervalSeconds });
        refreshSchool(queryClient, "rooms", "study");
        onDone();
        if (response.room) router.push(`/school/room?roomId=${response.room.id}`);
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, NS);
      }
    },
  });
  const invitees = useStore(form.store, (state) => state.values.invitees);

  return (
    <FormScrollView
      contentContainerClassName="gap-4 px-3 pt-1 pb-2"
      footer={
        <form.AppForm>
          <form.SubmitButton testID="room-create" block size="lg">
            {t("rooms.createAction")}
          </form.SubmitButton>
        </form.AppForm>
      }
    >
      <Text className="text-sm text-ink-soft">{t("rooms.createLead")}</Text>
      <RoomFormFields form={form} />
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice
                testID="room-subject"
                label={t("rooms.mySubject")}
                value={value}
                onChange={change}
              />
            )}
          </field.Control>
        )}
      </form.AppField>
      {!group && (
        <PeopleField
          testID="room-friend"
          label={t("rooms.inviteFriends")}
          addLabel={t("rooms.invite")}
          title={t("rooms.inviteFriends")}
          picked={invitees}
          onChange={(users) => form.setFieldValue("invitees", users)}
        />
      )}
    </FormScrollView>
  );
}
