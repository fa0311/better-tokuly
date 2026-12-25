import { useStore } from "@tanstack/react-form";
import { type common, school } from "@tokuly/api";
import { audienceKey, type RoomForm } from "@tokuly/core/school";
import { roomCapRule, roomTitleRule, SCHOOL_NAME_MAX } from "@tokuly/core/school/rules";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { withForm } from "#/components/form";
import { Tabs } from "#/components/tabs";
import { Field } from "#/components/text-field";
import { NS } from "./data";

const AUDIENCES = {
  friends: school.RoomAudience.FRIENDS,
  public: school.RoomAudience.PUBLIC,
  invited: school.RoomAudience.INVITED,
} as const;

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
    const audience = audienceKey(values.audience);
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
        <Field label={t("rooms.audienceLabel")}>
          <Tabs
            testID="room-audience"
            value={audience}
            onChange={(key) => form.setFieldValue("audience", AUDIENCES[key])}
            items={[
              { value: "friends", label: t("rooms.audience.friends") },
              { value: "public", label: t("rooms.audience.public") },
              { value: "invited", label: t("rooms.audience.invited") },
            ]}
          />
          <Text className="px-1 text-xs text-ink-faint">{t(`rooms.audienceHint.${audience}`)}</Text>
        </Field>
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
