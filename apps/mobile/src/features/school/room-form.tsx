import { school } from "@tokuly/api";
import { audienceKey, type RoomForm } from "@tokuly/core/school";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Tabs } from "#/components/tabs";
import { Field, TextField } from "#/components/text-field";
import { useMe } from "#/features/session/store";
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

/** A room's title, who may enter, the kind of timer, how many fit: to open one and to change one. */
export function RoomFormFields({
  form,
  onChange,
}: {
  form: RoomForm;
  onChange(form: RoomForm): void;
}) {
  const { t } = useTranslation(NS);
  const audience = audienceKey(form.audience);
  const mode = form.mode === school.StudyMode.STOPWATCH ? "stopwatch" : "pomodoro";
  // Under 16 a room is not opened to everyone (the server keeps it for friends); what it is now stays shown.
  const offerPublic = !useMe()?.publicPostingLimited || audience === "public";
  return (
    <>
      <TextField
        testID="room-title"
        label={t("rooms.titleField")}
        value={form.title}
        maxLength={40}
        placeholder={t("rooms.titlePlaceholder")}
        onChangeText={(title) => onChange({ ...form, title })}
      />
      <Field label={t("rooms.audienceLabel")}>
        <Tabs
          testID="room-audience"
          value={audience}
          onChange={(key) => onChange({ ...form, audience: AUDIENCES[key] })}
          items={[
            { value: "friends", label: t("rooms.audience.friends") },
            ...(offerPublic
              ? [{ value: "public" as const, label: t("rooms.audience.public") }]
              : []),
            { value: "invited", label: t("rooms.audience.invited") },
          ]}
        />
        <Text className="px-1 text-xs text-ink-faint">{t(`rooms.audienceHint.${audience}`)}</Text>
      </Field>
      <Field label={t("timer.mode")}>
        <Tabs
          testID="room-mode"
          value={mode}
          onChange={(key) => onChange({ ...form, mode: MODES[key] })}
          items={[
            { value: "pomodoro", label: t("timer.pomodoro") },
            { value: "stopwatch", label: t("timer.stopwatch") },
          ]}
        />
      </Field>
      <TextField
        testID="room-cap"
        label={t("rooms.cap")}
        hint={t("rooms.capHint")}
        keyboardType="number-pad"
        maxLength={2}
        value={form.memberCap}
        onChangeText={(memberCap) => onChange({ ...form, memberCap })}
      />
    </>
  );
}
