import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type common, school } from "@tokuly/api";
import { STUDY_ROOM_FOR } from "@tokuly/core/audience/school";
import {
  createRoomRequest,
  newRoomForm,
  type RoomForm,
  refreshSchool,
  roomFormOf,
  updateRoomRequest,
} from "@tokuly/core/school";
import {
  ROOM_FIELD_OF_REASON,
  roomCapRule,
  roomTitleRule,
  SCHOOL_NAME_MAX,
} from "@tokuly/core/school/rules";
import { AudienceField } from "#/components/audience-field";
import { PeopleField } from "#/components/people-picker";
import { changedFrom, savedWhole, showRefusal, useAppForm, withForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Notice } from "#/components/ui/notice";
import type { FromGroup } from "#/features/create/start";
import { useTranslation } from "#/lib/use-translation";
import { roomClient } from "./api";
import { Segmented } from "./parts";
import { setActiveSession } from "./session-store";
import { SubjectSelect } from "./subject-select";

/** What the form of a room holds: its settings, and what only opening one takes. */
type RoomDraft = RoomForm & { subjectId: string; invitees: common.UserSummary[] };

/** Changes a room (its host): title, who may enter, the kind of timer, how many fit. */
export function RoomDialog({ room, onClose }: { room: school.StudyRoom; onClose(): void }) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const opened: RoomDraft = { ...roomFormOf(room), subjectId: "", invitees: [] };
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      try {
        await roomClient().updateStudyRoom(
          updateRoomRequest(room, value, changedFrom(formApi, opened).mode),
        );
        refreshSchool(queryClient, "rooms");
        if (savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, "school");
      }
    },
  });
  const mode = useStore(form.store, (state) => state.values.mode);
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("rooms.settings")}
        submitLabel={t("common:actions.save")}
      >
        <RoomFields form={form} />
        {mode !== roomFormOf(room).mode && <Notice>{t("rooms.modeChangeNote")}</Notice>}
      </FormDialog>
    </form.AppForm>
  );
}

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
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useAppForm({
    defaultValues: { ...newRoomForm(), subjectId: "", invitees: invited } as RoomDraft,
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await roomClient().createStudyRoom(
          createRoomRequest(
            value,
            value.subjectId,
            value.invitees.map((user) => user.id),
            group?.id,
          ),
        );
        setActiveSession(response.session, response.heartbeatIntervalSeconds);
        refreshSchool(queryClient, "rooms", "study");
        onDone();
        if (response.room)
          void navigate({ to: "/school/rooms/$roomId", params: { roomId: response.room.id } });
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, "school");
      }
    },
  });
  const invitees = useStore(form.store, (state) => state.values.invitees);
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <p className="text-sm text-ink-soft">{t("rooms.createLead")}</p>
        <RoomFields form={form} />
        <form.AppField name="subjectId">
          {(field) => (
            <field.Control>
              {(value: string, change) => (
                <SubjectSelect label={t("rooms.mySubject")} value={value} onChange={change} />
              )}
            </field.Control>
          )}
        </form.AppField>
        {!group && (
          <PeopleField
            label={t("rooms.inviteFriends")}
            picked={invitees}
            onChange={(users) => form.setFieldValue("invitees", users)}
            addLabel={t("rooms.invite")}
            title={t("rooms.inviteFriends")}
          />
        )}
        <form.SubmitButton size="lg" block>
          {t("rooms.createAction")}
        </form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}

/** A room's title, who may enter, the kind of timer, how many fit: to open one and to change one. */
const RoomFields = withForm({
  defaultValues: {} as RoomDraft,
  render: function RoomFieldsRender({ form }) {
    const { t } = useTranslation("school");
    const { audience, mode } = useStore(form.store, (state) => state.values);
    return (
      <>
        <form.AppField name="title" validators={{ onChange: roomTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("rooms.titleField")}
              maxLength={SCHOOL_NAME_MAX}
              placeholder={t("rooms.titlePlaceholder")}
            />
          )}
        </form.AppField>

        <AudienceField
          offer={STUDY_ROOM_FOR}
          value={audience}
          onChange={(next) => form.setFieldValue("audience", next)}
          note={t("rooms.audienceNote")}
        />
        <div>
          <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("timer.mode")}</p>
          <Segmented
            label={t("timer.mode")}
            className="w-full"
            value={mode}
            onChange={(next) => form.setFieldValue("mode", next)}
            options={[
              { value: school.StudyMode.POMODORO, label: t("timer.pomodoro") },
              { value: school.StudyMode.STOPWATCH, label: t("timer.stopwatch") },
            ]}
          />
        </div>
        <form.AppField name="memberCap" validators={{ onChange: roomCapRule }}>
          {(field) => (
            <field.TextField
              kind="whole"
              namespace="school"
              label={t("rooms.cap")}
              hint={t("rooms.capHint")}
            />
          )}
        </form.AppField>
      </>
    );
  },
});
