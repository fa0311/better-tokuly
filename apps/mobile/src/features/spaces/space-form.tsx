import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, fromDate, spaces, toMillis } from "@tokuly/api";
import { SPACE_FOR } from "@tokuly/core/audience/spaces";
import { DEFAULT_TIME_ZONE, formatClock } from "@tokuly/core/format";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { dayLabel } from "@tokuly/core/school";
import { answerSpace, parseTags, rememberSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  PLANNED_SPACE_FIELD_OF_REASON,
  SPACE_TAGS_MAX,
  SPACE_TITLE_MAX,
  spaceStartRule,
  spaceTagsRule,
  spaceTitleRule,
} from "@tokuly/core/spaces/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { Heading } from "#/components/block";
import {
  reasonOf,
  SentFields,
  savedWhole,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { Section } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { PickerSheet } from "#/components/picker-sheet";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { spaceClient, useSpacesConfig } from "./data";
import { createSpaceNow } from "./session";

type Language = "none" | "ja" | "en";

const HOUR = 3_600_000;

/** The next full hour at least half an hour away, as the web suggests. */
function suggestedStart(now: number): Date {
  return new Date(Math.ceil((now + HOUR / 2) / HOUR) * HOUR);
}

/** Changes a room, as the web's `SpaceForm`. Who may come in and when can only change while it is still ahead. */
export function SpaceForm({
  visible,
  onClose,
  space,
}: {
  visible: boolean;
  onClose(): void;
  space: spaces.Space;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="space-form-sheet">
      {/* Mounted on every opening, so it starts from the room as it is now. */}
      {visible && <SpaceFields space={space} onDone={onClose} />}
    </Sheet>
  );
}

/**
 * Opens a room on the spot, plans one ahead (`schedule`), or changes one (`space`): title, tags, who
 * may come in, the language, the time and friends to invite right away.
 */
export function SpaceFields({
  space,
  schedule,
  invited = [],
  onDone,
}: {
  space?: spaces.Space;
  schedule?: boolean;
  /** Who a new one is started with: chosen already, and still to change. */
  invited?: common.UserSummary[];
  onDone(): void;
}) {
  const { t, i18n } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const config = useSpacesConfig().data;
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  const audioOff = config?.audioEnabled === false;
  const maxTags = config?.maxTags || SPACE_TAGS_MAX;
  const maxDays = config?.maxScheduleDays || 30;
  const upcoming = space?.state === spaces.SpaceState.SCHEDULED;
  const ahead = !space || upcoming;
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const [startsWith] = useState(() => {
    const start = upcoming ? new Date(toMillis(space.scheduledAt)) : suggestedStart(Date.now());
    return {
      mode: (schedule || upcoming ? "later" : "now") as "now" | "later",
      title: space?.title ?? "",
      tags: space?.tags.map((tag) => `#${tag}`).join(" ") ?? "",
      audience: space?.audience ?? spaces.SpaceAudience.FRIENDS,
      language: (space?.language === "ja" || space?.language === "en"
        ? space.language
        : "none") as Language,
      date: ymd(start, zone),
      clock: timeOf(start, zone),
      invitees: invited,
    };
  });

  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      const shared = {
        title: value.title.trim(),
        tags: parseTags(value.tags),
        language: value.language === "none" ? "" : value.language,
      };
      const at = value.mode === "later" ? combine(value.date, value.clock, zone) : null;
      const scheduledAt = at ? fromDate(at) : undefined;
      try {
        if (space) {
          const answer = await asAccount(() =>
            answerSpace(
              queryClient,
              space.id,
              spaceClient().updateSpace({
                spaceId: space.id,
                ...shared,
                setTags: true,
                ...(upcoming ? { audience: value.audience, scheduledAt } : {}),
              }),
            ),
          );
          if (!answer) return;
          void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });
          if (savedWhole(formApi, value)) onDone();
          return void say(SPACES_ANSWERS, "toast.saved");
        }
        const made = {
          ...shared,
          audience: value.audience,
          inviteeIds: value.invitees.map((user) => user.id),
        };
        const room =
          value.mode === "now"
            ? await createSpaceNow(queryClient, made)
            : (await asAccount(() => spaceClient().scheduleSpace({ ...made, scheduledAt })))?.space;
        if (!room) return;
        if (value.mode === "later") {
          // A room just made: nothing reads it yet.
          rememberSpace(queryClient, room);
          say(SPACES_ANSWERS, "toast.scheduled");
        }
        void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });
        onDone();
        router.push(`/spaces/${room.id}`);
      } catch (error) {
        showRefusal(formApi, error, PLANNED_SPACE_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { mode, audience, date, clock, invitees } = useStore(form.store, (state) => state.values);
  const at = combine(date, clock, zone);

  return (
    <FormScrollView
      contentContainerClassName="gap-4 px-3 pt-1 pb-2"
      footer={
        <View className="gap-1">
          <FormError>{!space && mode === "now" && audioOff ? t("audioOff") : undefined}</FormError>
          <form.AppForm>
            <form.UnsentFields />
            <form.SubmitButton
              testID="space-form-save"
              size="lg"
              block
              disabled={!space && mode === "now" && audioOff}
            >
              {t(space ? "form.save" : mode === "now" ? "form.start" : "form.schedule")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      }
    >
      {space && <Heading>{t("form.editTitle")}</Heading>}
      <SentFields sending={submitting}>
        <form.AppField
          name="title"
          validators={{ onChange: spaceTitleRule(config?.maxTitleLength || undefined) }}
        >
          {(field) => (
            <field.TextField
              namespace="spaces"
              testID="space-form-title"
              label={t("form.title")}
              placeholder={t("form.titlePlaceholder")}
              maxLength={config?.maxTitleLength || SPACE_TITLE_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="tags" validators={{ onChange: spaceTagsRule(maxTags) }}>
          {(field) => (
            <field.TextField
              kind="verbatim"
              live
              namespace="spaces"
              testID="space-form-tags"
              label={t("form.tags")}
              placeholder={t("form.tagsPlaceholder")}
              hint={t("form.tagsHint", { count: maxTags })}
            />
          )}
        </form.AppField>
        {ahead && (
          <Section onSheet>
            <AudienceField<spaces.SpaceAudience>
              testID="space-form-audience"
              offer={SPACE_FOR}
              value={audience}
              onChange={(next) => form.setFieldValue("audience", next)}
              note={t("form.audienceNote")}
            />
          </Section>
        )}
        <Section onSheet>
          <form.AppField name="language">
            {(field) => (
              <field.Select<Language>
                testID="space-form-language"
                label={t("form.language")}
                options={[
                  { value: "none", label: t("language.none") },
                  { value: "ja", label: t("language.ja") },
                  { value: "en", label: t("language.en") },
                ]}
              />
            )}
          </form.AppField>
        </Section>
        {!space && (
          <form.AppField name="mode">
            {(field) => (
              <View className="flex-row gap-2">
                {(["now", "later"] as const).map((choice) => {
                  const chosen = mode === choice;
                  return (
                    <Pressable
                      key={choice}
                      testID={`space-form-${choice}`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: chosen }}
                      onPress={() => field.handleChange(choice)}
                      className={`flex-1 rounded-2xl px-3 py-3 ${chosen ? "bg-brand-soft" : "bg-surface-2"}`}
                      style={chosen ? sticker(colors, "sm") : undefined}
                    >
                      <Text className="text-center text-sm font-black text-ink">
                        {t(`form.${choice}`)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </form.AppField>
        )}
        {ahead && mode === "later" && (
          <form.AppField
            name="date"
            validators={{
              onChangeListenTo: ["clock", "mode"],
              onChange: ({ value, fieldApi }) =>
                fieldApi.form.getFieldValue("mode") === "later"
                  ? reasonOf(
                      spaceStartRule(Date.now(), maxDays),
                      combine(value, fieldApi.form.getFieldValue("clock"), zone)?.getTime(),
                    )
                  : undefined,
            }}
          >
            {(field) => (
              <field.Field
                live
                namespace="spaces"
                label={`${t("form.date")} / ${t("form.time")}`}
                hint={t("form.laterHint", { count: maxDays, days: maxDays })}
              >
                {(day: string) => (
                  <View className="flex-row gap-2">
                    <Pressable
                      testID="space-form-day"
                      accessibilityRole="button"
                      accessibilityLabel={t("form.date")}
                      onPress={() => setPicking("date")}
                      className="min-h-12 flex-1 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
                    >
                      <Text className="text-base font-bold text-ink">
                        {dayLabel(day, i18n.language)}
                      </Text>
                    </Pressable>
                    <form.AppField name="clock">
                      {(field) => (
                        <field.Control>
                          {(time: string) => (
                            <Pressable
                              testID="space-form-time"
                              accessibilityRole="button"
                              accessibilityLabel={t("form.time")}
                              onPress={() => setPicking("time")}
                              className="min-h-12 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
                            >
                              <Text className="text-base font-bold text-ink">
                                {formatClock(i18n.language, time)}
                              </Text>
                            </Pressable>
                          )}
                        </field.Control>
                      )}
                    </form.AppField>
                  </View>
                )}
              </field.Field>
            )}
          </form.AppField>
        )}
        {!space && (
          <PeopleField
            testID="space-form-invitees"
            label={t("form.invitees")}
            addLabel={t("form.addInvitees")}
            title={t("form.pickInvitees")}
            picked={invitees}
            onChange={(users) => form.setFieldValue("invitees", users)}
          />
        )}
      </SentFields>
      <PickerSheet
        testID="space-form"
        visible={picking !== null}
        title={t(picking === "time" ? "form.time" : "form.date")}
        value={at ?? suggestedStart(Date.now())}
        zone={zone}
        mode={picking ?? "date"}
        minimumDate={new Date()}
        maximumDate={new Date(Date.now() + maxDays * 86_400_000)}
        confirmLabel={t("picker.confirm")}
        onSelect={(picked) =>
          picking === "time"
            ? form.setFieldValue("clock", timeOf(picked, zone))
            : form.setFieldValue("date", ymd(picked, zone))
        }
        onClose={() => setPicking(null)}
      />
    </FormScrollView>
  );
}
