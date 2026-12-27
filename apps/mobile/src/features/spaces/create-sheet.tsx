import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { fromDate, spaces } from "@tokuly/api";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { dayLabel } from "@tokuly/core/school";
import { parseTags, rememberSpace, spacesKeys } from "@tokuly/core/spaces";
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
import { reasonOf, SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { PickerSheet } from "#/components/picker-sheet";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { sticker, useTheme } from "#/lib/theme";
import { spaceClient, useSpacesConfig } from "./data";
import { createSpaceNow } from "./session";

const CHOICES = [
  { audience: spaces.SpaceAudience.FRIENDS, key: "friends" },
  { audience: spaces.SpaceAudience.PUBLIC, key: "public" },
] as const;

const HOUR = 3_600_000;

/** The next full hour at least half an hour away, as the web suggests. */
function suggestedStart(now: number): Date {
  return new Date(Math.ceil((now + HOUR / 2) / HOUR) * HOUR);
}

/**
 * Opens a room on the spot, or plans one ahead (`later`): what it is about,
 * its tags, who may come in and, when planned, the day and the time.
 */
export function CreateSheet({
  visible,
  onClose,
  initialMode = "now",
}: {
  visible: boolean;
  onClose(): void;
  initialMode?: "now" | "later";
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="spaces-create-sheet">
      {/* Mounted on every opening, so it starts empty. */}
      {visible && <Fields initialMode={initialMode} onDone={onClose} />}
    </Sheet>
  );
}

function Fields({ initialMode, onDone }: { initialMode: "now" | "later"; onDone(): void }) {
  const { t, i18n } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const config = useSpacesConfig().data;
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  const audioOff = config?.audioEnabled === false;
  const maxTags = config?.maxTags || SPACE_TAGS_MAX;
  const maxDays = config?.maxScheduleDays || 30;
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const [startsWith] = useState(() => {
    const start = suggestedStart(Date.now());
    return {
      mode: initialMode,
      title: "",
      tags: "",
      audience: spaces.SpaceAudience.FRIENDS as spaces.SpaceAudience,
      date: ymd(start, zone),
      clock: timeOf(start, zone),
    };
  });

  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      const title = value.title.trim();
      const tags = parseTags(value.tags);
      try {
        if (value.mode === "now") {
          const space = await createSpaceNow(queryClient, title, value.audience, tags);
          if (!space) return;
          onDone();
          router.push(`/spaces/${space.id}`);
          return;
        }
        const at = combine(value.date, value.clock, zone);
        const answer = await asAccount(() =>
          spaceClient().scheduleSpace({
            title,
            tags,
            audience: value.audience,
            scheduledAt: at ? fromDate(at) : undefined,
          }),
        );
        const space = answer?.space;
        if (!space) return;
        // A room just made: nothing reads it yet.
        rememberSpace(queryClient, space);
        void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });
        toast.success(t("toast.scheduled"));
        onDone();
        router.push(`/spaces/${space.id}`);
      } catch (error) {
        showRefusal(formApi, error, PLANNED_SPACE_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { mode, audience, date, clock } = useStore(form.store, (state) => state.values);
  const at = combine(date, clock, zone);

  return (
    <FormScrollView contentContainerClassName="gap-4 px-3 pt-1 pb-2">
      <Text className="text-xl font-black text-ink">{t("form.createTitle")}</Text>
      <SentFields sending={submitting}>
        <form.AppField name="mode">
          {(field) => (
            <View className="flex-row gap-2">
              {(["now", "later"] as const).map((choice) => {
                const chosen = mode === choice;
                return (
                  <Pressable
                    key={choice}
                    testID={`spaces-create-${choice}`}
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
        <form.AppField
          name="title"
          validators={{ onChange: spaceTitleRule(config?.maxTitleLength || undefined) }}
        >
          {(field) => (
            <field.TextField
              namespace="spaces"
              testID="spaces-create-title"
              label={t("form.title")}
              placeholder={t("form.titlePlaceholder")}
              maxLength={config?.maxTitleLength || SPACE_TITLE_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="tags" validators={{ onChange: spaceTagsRule(maxTags) }}>
          {(field) => (
            <field.TextField
              live
              namespace="spaces"
              testID="spaces-create-tags"
              label={t("form.tags")}
              placeholder={t("form.tagsPlaceholder")}
              hint={t("form.tagsHint", { count: maxTags })}
              autoCapitalize="none"
            />
          )}
        </form.AppField>
        <View className="gap-2">
          <Text className="text-sm font-black text-ink">{t("form.audience")}</Text>
          <View className="flex-row gap-2">
            {CHOICES.map((choice) => {
              const chosen = audience === choice.audience;
              return (
                <Pressable
                  key={choice.key}
                  testID={`spaces-audience-${choice.key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: chosen }}
                  onPress={() => form.setFieldValue("audience", choice.audience)}
                  className={`flex-1 rounded-2xl px-3 py-3 ${chosen ? "bg-brand-soft" : "bg-surface-2"}`}
                  style={chosen ? sticker(colors, "sm") : undefined}
                >
                  <Text className="text-center text-sm font-black text-ink">
                    {t(`audience.${choice.key}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text className="text-xs text-ink-soft">
            {t(
              `form.audienceHint.${audience === spaces.SpaceAudience.PUBLIC ? "public" : "friends"}`,
            )}
          </Text>
        </View>
        {mode === "later" && (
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
                hint={t("form.laterHint", { days: maxDays })}
              >
                {(day: string) => (
                  <View className="flex-row gap-2">
                    <Pressable
                      testID="spaces-create-day"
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
                              testID="spaces-create-time"
                              accessibilityRole="button"
                              accessibilityLabel={t("form.time")}
                              onPress={() => setPicking("time")}
                              className="min-h-12 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
                            >
                              <Text className="text-base font-bold text-ink">{time}</Text>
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
      </SentFields>
      <View className="gap-1">
        <FormError>{mode === "now" && audioOff ? t("audioOff") : undefined}</FormError>
        <form.AppForm>
          <form.SubmitButton
            testID="spaces-create-start"
            size="lg"
            block
            disabled={mode === "now" && audioOff}
          >
            {t(mode === "now" ? "form.start" : "form.schedule")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
      <PickerSheet
        testID="spaces-create"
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
