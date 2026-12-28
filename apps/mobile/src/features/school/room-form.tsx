import { useStore } from "@tanstack/react-form";
import { type common, school } from "@tokuly/api";
import { STUDY_ROOM_FOR } from "@tokuly/core/audience/school";
import type { RoomForm } from "@tokuly/core/school";
import { roomCapRule, roomTitleRule, SCHOOL_NAME_MAX } from "@tokuly/core/school/rules";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { withForm } from "#/components/form";
import { Tabs } from "#/components/tabs";
import { Field } from "#/components/text-field";
import { NS } from "./data";

const MODES = {
  pomodoro: school.StudyMode.POMODORO,
  stopwatch: school.StudyMode.STOPWATCH,
} as const;

/** What the form of a room holds: its settings, and what only opening one takes. */
export type RoomDraft = RoomForm & { subjectId: string; invitees: common.UserSummary[] };

/** A room's title, who may enter, the kind of timer, how many fit: to open one and to change one. */
export const RoomFormFields = withForm({
  defaultValues: {} as RoomDraft,
  render: function Fields({ form }) {
    const { t } = useTranslation(NS);
    const values = useStore(form.store, (state) => state.values);
    const mode = values.mode === school.StudyMode.STOPWATCH ? "stopwatch" : "pomodoro";
    return (
      <>
        <form.AppField name="title" validators={{ onChange: roomTitleRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="room-title"
              label={t("rooms.titleField")}
              maxLength={SCHOOL_NAME_MAX}
              placeholder={t("rooms.titlePlaceholder")}
            />
          )}
        </form.AppField>
        <View className="overflow-hidden rounded-2xl bg-surface-2">
          <AudienceField
            testID="room-audience"
            offer={STUDY_ROOM_FOR}
            value={values.audience}
            onChange={(next) => form.setFieldValue("audience", next)}
            note={t("rooms.audienceNote")}
          />
        </View>
        <Field label={t("timer.mode")}>
          <Tabs
            testID="room-mode"
            value={mode}
            onChange={(key) => form.setFieldValue("mode", MODES[key])}
            items={[
              { value: "pomodoro", label: t("timer.pomodoro") },
              { value: "stopwatch", label: t("timer.stopwatch") },
            ]}
          />
        </Field>
        <form.AppField name="memberCap" validators={{ onChange: roomCapRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="room-cap"
              label={t("rooms.cap")}
              hint={t("rooms.capHint")}
              keyboardType="number-pad"
              maxLength={2}
            />
          )}
        </form.AppField>
      </>
    );
  },
});
