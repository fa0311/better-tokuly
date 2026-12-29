import { useStore } from "@tanstack/react-form";
import { type common, media } from "@tokuly/api";
import { formatClock } from "@tokuly/core/format";
import {
  addDays,
  CURRENCIES,
  EMPTY_FORM,
  formatDay,
  PLAN_MAX_LENGTH_DAYS,
  type PlanCircle,
  type PlanFormValue,
  planStartRange,
  reminderChoices,
  timeProblem,
  todayYmd,
  type WhenKind,
  withEndTime,
} from "@tokuly/core/plans";
import {
  CAPACITY_MAX,
  capacityRule,
  onlineUrlRule,
  PLACE_ADDRESS_MAX,
  PLACE_NAME_MAX,
  PLAN_DESCRIPTION_MAX,
  PLAN_TITLE_MAX,
  placeAddressRule,
  placeNameRule,
  planDescriptionRule,
  planTitleRule,
} from "@tokuly/core/plans/rules";
import { MapPinned } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { withForm } from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { Field } from "#/components/text-field";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { BANNER_FRAME } from "#/features/settings/profile-image";
import { pictureUrl } from "#/lib/picture";
import { sticker, useTheme } from "#/lib/theme";
import { usePlanZone } from "./data";
import { PlanPin } from "./plan-pin";
import { DaySheet, TimeSheet } from "./when-sheets";

/** A few emoji to stand for a plan in one tap; the field takes any other. */
export const PLAN_EMOJI = ["🎤", "🍜", "🎮", "🏖️", "🎬", "☕", "⚽", "🎉"];
const WHEN: WhenKind[] = ["tbd", "date", "time"];

/** The fields the time's check reads: a change of any of them checks the time again. */
const TIME_FIELDS = ["when", "time", "hasEnd", "endDate", "endTime"] as const;

type Picking = "date" | "time" | "endDate" | "endTime" | null;

/**
 * The fields of a plan, for a new one (`withInvitees`) and for an edit: what,
 * when (to be decided, a day, or a day and a time, each with an optional
 * end), where, who, a note, and the reminders and limits. By the rules of `@tokuly/core/plans`, as
 * the web's. `offered` is the community the plan may be for instead of for friends, where the viewer
 * may plan for it; whose plan it is does not change afterwards.
 */
export const PlanFields = withForm({
  defaultValues: EMPTY_FORM,
  props: {
    withInvitees: false,
    offered: undefined as PlanCircle | undefined,
    /** The cover it has. */
    cover: undefined as common.Image | undefined,
    /** A cover is on its way: the form waits for it. */
    onBusy: (_busy: boolean) => {},
  },
  render: function PlanFieldsRender({ form, withInvitees, offered, cover, onBusy }) {
    const { t, i18n } = useTranslation(["plans", "mobile"]);
    const { colors } = useTheme();
    const zone = usePlanZone();
    const today = todayYmd(zone);
    const startRange = planStartRange(today);
    const [finding, setFinding] = useState(false);
    const [picking, setPicking] = useState<Picking>(null);
    const value = useStore(form.store, (state) => state.values);
    const set = (patch: Partial<PlanFormValue>) => {
      for (const [name, next] of Object.entries(patch))
        form.setFieldValue(name as keyof PlanFormValue, next as never);
    };
    const dayText = (day: string) =>
      day ? formatDay(day, i18n.language, today) : t("mobile:plans.choose");

    return (
      <View className="gap-4">
        {offered && (
          <Field
            label={t("plans:plan.form.circle")}
            hint={value.circle && t("plans:plan.form.circleHint", { name: offered.name })}
          >
            <ChoiceChips<"community" | "friends">
              testID="plan-circle"
              label={t("plans:plan.form.circle")}
              value={value.circle ? "community" : "friends"}
              onChange={(next) => set({ circle: next === "community" ? offered : undefined })}
              options={[
                { value: "community", label: offered.name },
                { value: "friends", label: t("plans:plan.form.circleFriends") },
              ]}
            />
          </Field>
        )}
        <Field label={t("plans:plan.form.emoji")}>
          <View className="flex-row flex-wrap gap-2">
            {PLAN_EMOJI.map((emoji) => {
              const chosen = value.emoji === emoji;
              return (
                <Pressable
                  key={emoji}
                  testID={`plan-emoji-${emoji}`}
                  accessibilityRole="radio"
                  accessibilityLabel={emoji}
                  accessibilityState={{ selected: chosen }}
                  onPress={() => set({ emoji: chosen ? "" : emoji })}
                  className={`size-11 items-center justify-center rounded-2xl ${chosen ? "bg-brand-soft" : "bg-surface"}`}
                  style={chosen ? sticker(colors, "sm") : undefined}
                >
                  <Text className="text-2xl leading-8">{emoji}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>
        <form.AppField name="title" validators={{ onChange: planTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="plan-form-title"
              labelTestID="plan-form-title-label"
              label={t("plans:plan.form.title")}
              placeholder={t("plans:plan.form.titlePlaceholder")}
              maxLength={PLAN_TITLE_MAX}
            />
          )}
        </form.AppField>

        <Field label={t("plans:plan.form.when")}>
          <form.AppField name="when">
            {(field) => (
              <View className="flex-row gap-2">
                {WHEN.map((when) => {
                  const chosen = value.when === when;
                  const label = { tbd: "whenTbd", date: "whenDate", time: "whenTime" }[when];
                  return (
                    <Pressable
                      key={when}
                      testID={`plan-when-${when}`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: chosen }}
                      onPress={() => field.handleChange(when)}
                      className={`flex-1 rounded-2xl px-2 py-3 ${chosen ? "bg-brand-soft" : "bg-surface"}`}
                      style={chosen ? sticker(colors, "sm") : undefined}
                    >
                      <Text className="text-center text-sm font-black text-ink">
                        {t(`plans:plan.form.${label}`)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </form.AppField>
          {value.when === "tbd" ? (
            <Text className="px-1 text-xs text-ink-soft">{t("plans:plan.form.tbdHint")}</Text>
          ) : (
            <View className="gap-2">
              <form.AppField
                name="date"
                validators={{
                  onChangeListenTo: [...TIME_FIELDS],
                  onChange: ({ fieldApi }) => {
                    const problem = timeProblem(fieldApi.form.state.values, zone);
                    return problem ? t(`plans:plan.form.errors.${problem}`) : undefined;
                  },
                }}
              >
                {(field) => (
                  <View className="gap-1.5">
                    <View className="flex-row gap-2">
                      <PickButton
                        testID="plan-form-date"
                        label={t("plans:plan.form.date")}
                        text={dayText(value.date)}
                        onPress={() => setPicking("date")}
                      />
                      {value.when === "time" && (
                        <form.AppField name="time">
                          {() => (
                            <PickButton
                              testID="plan-form-time"
                              label={t("plans:plan.form.time")}
                              text={
                                formatClock(i18n.language, value.time) || t("mobile:plans.choose")
                              }
                              onPress={() => setPicking("time")}
                            />
                          )}
                        </form.AppField>
                      )}
                    </View>
                    <field.Errors live />
                  </View>
                )}
              </form.AppField>
              <form.AppField name="hasEnd">
                {(field) => (
                  <View className="overflow-hidden rounded-card bg-surface">
                    <SwitchRow
                      testID="plan-form-has-end"
                      label={t("plans:plan.form.hasEnd")}
                      value={value.hasEnd}
                      onChange={(next) => field.handleChange(next)}
                    />
                  </View>
                )}
              </form.AppField>
              {value.hasEnd && (
                <View className="flex-row gap-2">
                  <form.AppField name="endDate">
                    {() => (
                      <PickButton
                        testID="plan-form-end-date"
                        label={t("plans:plan.form.endDate")}
                        text={dayText(value.endDate || value.date)}
                        onPress={() => setPicking("endDate")}
                      />
                    )}
                  </form.AppField>
                  {value.when === "time" && (
                    <form.AppField name="endTime">
                      {() => (
                        <PickButton
                          testID="plan-form-end-time"
                          label={t("plans:plan.form.endTime")}
                          text={
                            formatClock(i18n.language, value.endTime) || t("mobile:plans.choose")
                          }
                          onPress={() => setPicking("endTime")}
                        />
                      )}
                    </form.AppField>
                  )}
                </View>
              )}
            </View>
          )}
        </Field>

        <View className="overflow-hidden rounded-card bg-surface">
          <SwitchRow
            testID="plan-form-online"
            label={t("plans:plan.form.online")}
            hint={t("plans:plan.form.onlineHint")}
            value={value.online}
            onChange={(online) => set({ online })}
          />
        </View>
        {value.online ? (
          <form.AppField name="onlineUrl" validators={{ onChange: onlineUrlRule }}>
            {(field) => (
              <field.TextField
                live
                namespace="plans"
                testID="plan-form-online-url"
                label={t("plans:plan.form.url")}
                hint={t("plans:plan.onlineUrlHint")}
                placeholder="https://"
                autoCapitalize="none"
                keyboardType="url"
              />
            )}
          </form.AppField>
        ) : (
          <>
            <form.AppField name="placeName" validators={{ onChange: placeNameRule }}>
              {(field) => (
                <field.TextField
                  live
                  namespace="plans"
                  testID="plan-form-place"
                  label={t("plans:plan.form.place")}
                  placeholder={t("plans:plan.form.placePlaceholder")}
                  maxLength={PLACE_NAME_MAX}
                />
              )}
            </form.AppField>
            <View className="items-start">
              <Button
                testID="plan-form-find-place"
                size="sm"
                variant="secondary"
                icon={<MapPinned size={16} color={colors.ink} />}
                onPress={() => setFinding(true)}
              >
                {t("places:search.label")}
              </Button>
            </View>
            <PickPlaceSheet
              forOthers
              visible={finding}
              onClose={() => setFinding(false)}
              onPick={({ placeId, name, address, location }) => {
                form.setFieldValue("placeName", name);
                form.setFieldValue("address", address);
                form.setFieldValue("picked", { name, placeId, location });
                form.setFieldValue("pin", location);
                form.setFieldValue("pinning", Boolean(location));
              }}
            />
            {value.placeName.trim() !== "" && (
              <form.AppField name="address" validators={{ onChange: placeAddressRule }}>
                {(field) => (
                  <field.TextField
                    live
                    namespace="plans"
                    testID="plan-form-address"
                    label={t("plans:plan.form.address")}
                    placeholder={t("plans:plan.form.addressPlaceholder")}
                    maxLength={PLACE_ADDRESS_MAX}
                  />
                )}
              </form.AppField>
            )}
            {value.placeName.trim() !== "" && (
              <View className="overflow-hidden rounded-card bg-surface">
                <SwitchRow
                  testID="plan-form-pinning"
                  label={t("plans:plan.form.pin")}
                  value={value.pinning}
                  onChange={(pinning) => set({ pinning })}
                />
              </View>
            )}
            {value.placeName.trim() !== "" && value.pinning && (
              <PlanPin value={value.pin} onChange={(pin) => set({ pin })} />
            )}
          </>
        )}

        {withInvitees && !value.circle && (
          <PeopleField
            testID="plan-friend"
            label={t("plans:plan.form.invitees")}
            addLabel={t("plans:plan.form.addInvitees")}
            title={t("plans:plan.form.inviteesTitle")}
            picked={value.invitees}
            onChange={(invitees) => set({ invitees })}
          />
        )}

        <form.AppField name="description" validators={{ onChange: planDescriptionRule }}>
          {(field) => (
            <field.TextField
              live
              namespace="plans"
              testID="plan-form-description"
              label={t("plans:plan.form.description")}
              placeholder={t("plans:plan.form.descriptionPlaceholder")}
              multiline
              maxLength={PLAN_DESCRIPTION_MAX}
            />
          )}
        </form.AppField>

        <CoverField
          value={value.cover}
          had={cover}
          onChange={(next) => set({ cover: next })}
          onBusy={onBusy}
        />

        <Section title={t("plans:plan.form.more")}>
          <SwitchRow
            testID="plan-form-remind-day-before"
            label={t("plans:plan.form.remindDayBefore")}
            value={value.remindDayBefore}
            onChange={(remindDayBefore) => set({ remindDayBefore })}
          />
          <SelectField
            testID="plan-form-remind-before"
            label={t("plans:plan.form.remindBefore")}
            value={String(value.remindMinutesBefore)}
            options={reminderChoices(value.remindMinutesBefore).map((minutes) => ({
              value: String(minutes),
              label:
                minutes === 0
                  ? t("plans:plan.form.remindOff")
                  : t("plans:plan.form.remindMinutes", { count: minutes }),
            }))}
            onChange={(minutes) => set({ remindMinutesBefore: Number(minutes) })}
          />
          {!value.circle && (
            <SwitchRow
              testID="plan-form-guests-invite"
              label={t("plans:plan.form.guestsCanInvite")}
              hint={t("plans:plan.form.guestsCanInviteHint")}
              value={value.guestsCanInvite}
              onChange={(guestsCanInvite) => set({ guestsCanInvite })}
            />
          )}
          <View className="px-4 py-3">
            <form.AppField name="capacity" validators={{ onChange: capacityRule }}>
              {(field) => (
                <field.TextField
                  live
                  namespace="plans"
                  testID="plan-form-capacity"
                  label={t("plans:plan.form.capacity")}
                  hint={t("plans:plan.form.capacityHint")}
                  placeholder={t("plans:plan.form.capacityPlaceholder")}
                  keyboardType="number-pad"
                  maxLength={String(CAPACITY_MAX).length}
                  input={(typed) => typed.replace(/\D/g, "")}
                />
              )}
            </form.AppField>
          </View>
          <SelectField
            testID="plan-form-currency"
            label={t("plans:plan.form.currency")}
            value={value.currency}
            options={[...new Set([...CURRENCIES, value.currency])].map((code) => ({
              value: code,
              label: code,
            }))}
            onChange={(currency) => set({ currency })}
          />
        </Section>

        <DaySheet
          visible={picking === "date" || picking === "endDate"}
          title={t(picking === "endDate" ? "plans:plan.form.endDate" : "plans:plan.form.date")}
          value={picking === "endDate" ? value.endDate || value.date : value.date}
          today={today}
          minDay={picking === "endDate" ? value.date : startRange.min}
          maxDay={picking === "endDate" ? addDays(value.date, PLAN_MAX_LENGTH_DAYS) : undefined}
          zone={zone}
          confirmLabel={t("plans:picker.confirm")}
          onChange={(day) => set(picking === "endDate" ? { endDate: day } : { date: day })}
          onClose={() => setPicking(null)}
        />
        <TimeSheet
          visible={picking === "time" || picking === "endTime"}
          title={t(picking === "endTime" ? "plans:plan.form.endTime" : "plans:plan.form.time")}
          date={picking === "endTime" ? value.endDate || value.date || today : value.date || today}
          value={picking === "endTime" ? value.endTime : value.time}
          zone={zone}
          confirmLabel={t("plans:picker.confirm")}
          onChange={(time) => {
            if (picking !== "endTime") return set({ time });
            const { endDate, endTime } = withEndTime(value, time);
            set({ endDate, endTime });
          }}
          onClose={() => setPicking(null)}
        />
      </View>
    );
  },
});

/** The picture above a plan; its box is there from the start. */
function CoverField({
  value,
  had,
  onChange,
  onBusy,
}: {
  value: PlanFormValue["cover"];
  had: common.Image | undefined;
  onChange(cover: PlanFormValue["cover"]): void;
  onBusy(busy: boolean): void;
}) {
  const { t } = useTranslation(["plans", "community"]);
  const [sending, setSending] = useState<ArtDraft>();
  const uri = value === null ? undefined : (value?.preview ?? pictureUrl(had, 400));
  return (
    <ArtField
      slot="banner"
      testID="plan-form-cover"
      purpose={media.AssetPurpose.COMMUNITY_BANNER}
      frame={BANNER_FRAME}
      namespace="plans"
      words={{
        label: t("plans:plan.form.cover"),
        choose: t("community:art.choose"),
        change: t("community:art.change"),
        remove: t("community:art.remove"),
      }}
      draft={sending ?? { uri }}
      onChange={(next) => {
        setSending(next.uploading ? next : undefined);
        onBusy(Boolean(next.uploading));
        if (next.assetId === "") onChange(null);
        else if (next.assetId) onChange({ assetId: next.assetId, preview: next.uri ?? "" });
      }}
    />
  );
}

/** A labelled button showing the day or time chosen so far. */
function PickButton({
  label,
  text,
  onPress,
  testID,
}: {
  label: string;
  text: string;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={text}
      onPress={onPress}
      className="flex-1 gap-0.5 rounded-control border-2 border-line bg-surface px-4 py-2 active:bg-surface-2"
    >
      <Text className="text-xs font-bold text-ink-soft">{label}</Text>
      <Text className="text-base font-black text-ink">{text}</Text>
    </Pressable>
  );
}
