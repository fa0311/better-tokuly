import { useStore } from "@tanstack/react-form";
import type { common } from "@tokuly/api";
import {
  addDays,
  combine,
  deadlineText,
  EMPTY_POLL_FORM,
  formatDay,
  pollFormSlots,
  type TimeRange,
  timeOf,
  todayYmd,
  ymd,
} from "@tokuly/core/plans";
import {
  POLL_DESCRIPTION_MAX,
  POLL_TITLE_MAX,
  pollDeadlineRule,
  pollDescriptionRule,
  pollSlotsRule,
  pollTitleRule,
} from "@tokuly/core/plans/rules";
import { Plus, UserPlus, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { reasonOf, withForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { FriendPicker } from "#/features/friends/friend-picker";
import { useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { DaySheet, TimeSheet } from "../when-sheets";
import { DayPicker } from "./day-picker";

/**
 * The fields of a new date poll, as on the web: what it is for, the
 * candidate days from a calendar (as whole days, or each at the same
 * times), who is asked, whether friends with the link may answer, a
 * deadline and a note.
 */
export const PollFields = withForm({
  defaultValues: EMPTY_POLL_FORM,
  render: function PollFieldsRender({ form }) {
    const { t, i18n } = useTranslation(["plans", "mobile"]);
    const { colors } = useTheme();
    const zone = usePlanZone();
    const today = todayYmd(zone);
    const [inviting, setInviting] = useState(false);
    const [picking, setPicking] = useState<{ index: number; end: boolean } | null>(null);
    const value = useStore(form.store, (state) => state.values);
    const setTime = (index: number, patch: Partial<TimeRange>) =>
      form.setFieldValue(
        "times",
        value.times.map((time, i) => (i === index ? { ...time, ...patch } : time)),
      );
    const slotCount = pollFormSlots(value, zone).length;
    const editing = picking && value.times[picking.index];

    return (
      <View className="gap-4">
        <form.AppField name="title" validators={{ onChange: pollTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="poll-form-title"
              label={t("plans:poll.form.title")}
              placeholder={t("plans:poll.form.titlePlaceholder")}
              maxLength={POLL_TITLE_MAX}
            />
          )}
        </form.AppField>

        <View className="gap-1.5">
          {/* The error is by the calendar, whatever the times make of the days: both are in view. */}
          <form.AppField
            name="days"
            validators={{
              onChangeListenTo: ["timed", "times"],
              onChange: ({ value: days, fieldApi }) =>
                reasonOf(
                  pollSlotsRule,
                  pollFormSlots({ ...fieldApi.form.state.values, days }, zone),
                ),
            }}
          >
            {(field) => (
              <field.Field
                live
                namespace="plans"
                label={t("plans:poll.form.days")}
                hint={t("plans:poll.form.daysHint")}
              >
                {(days: string[], change) => (
                  <Card className="overflow-hidden p-2">
                    <DayPicker value={days} today={today} onChange={change} />
                  </Card>
                )}
              </field.Field>
            )}
          </form.AppField>
          {value.days.length > 0 && (
            <View className="flex-row flex-wrap gap-1.5">
              {value.days.map((day) => (
                <Pressable
                  key={day}
                  testID={`poll-form-day-${day}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("plans:poll.form.removeDay", {
                    day: formatDay(day, i18n.language, today),
                  })}
                  onPress={() =>
                    form.setFieldValue(
                      "days",
                      value.days.filter((other) => other !== day),
                    )
                  }
                  className="h-8 flex-row items-center gap-1 rounded-full bg-lime pr-2 pl-3"
                >
                  <Text className="text-sm font-black text-[#17122b]">
                    {formatDay(day, i18n.language, today)}
                  </Text>
                  <X size={14} color="#17122b" />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View className="gap-2">
          <Text className="px-1 text-sm font-bold text-ink-soft">
            {t("plans:poll.form.timeMode")}
          </Text>
          <form.AppField name="timed">
            {(field) => (
              <View accessibilityRole="radiogroup" className="flex-row gap-2">
                {([false, true] as const).map((timed) => (
                  <Pressable
                    key={String(timed)}
                    testID={`poll-form-${timed ? "timed" : "days-only"}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: value.timed === timed }}
                    onPress={() => field.handleChange(timed)}
                    className={`rounded-full px-4 py-2 ${value.timed === timed ? "bg-brand" : "bg-surface-2"}`}
                  >
                    <Text
                      className={`text-sm font-black ${value.timed === timed ? "text-on-brand" : "text-ink"}`}
                    >
                      {timed ? t("plans:poll.form.withTime") : t("plans:poll.form.dayOnly")}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </form.AppField>
          {value.timed && (
            <form.AppField name="times">
              {(field) => (
                <View className="gap-2">
                  {value.times.map((time, index) => (
                    <View
                      // Times are edited in place: their position is who they are.
                      key={index}
                      className="flex-row items-center gap-2 rounded-2xl bg-surface px-3 py-2"
                    >
                      <TimeButton
                        testID={`poll-form-time-${index}-from`}
                        label={t("plans:poll.form.from")}
                        value={time.start}
                        onPress={() => setPicking({ index, end: false })}
                      />
                      <Text className="text-ink-soft">〜</Text>
                      <TimeButton
                        testID={`poll-form-time-${index}-until`}
                        label={t("plans:poll.form.until")}
                        value={time.end}
                        onPress={() => setPicking({ index, end: true })}
                      />
                      <View className="flex-1" />
                      {value.times.length > 1 && (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={t("plans:poll.form.removeTime")}
                          onPress={() =>
                            field.handleChange(value.times.filter((_, i) => i !== index))
                          }
                          className="size-9 items-center justify-center rounded-full active:bg-surface-2"
                        >
                          <X size={18} color={colors["ink-soft"]} />
                        </Pressable>
                      )}
                    </View>
                  ))}
                  <Button
                    testID="poll-form-add-time"
                    variant="ghost"
                    size="sm"
                    icon={<Plus size={16} color={colors.ink} />}
                    onPress={() => field.handleChange([...value.times, { start: "", end: "" }])}
                  >
                    {t("plans:poll.form.addTime")}
                  </Button>
                  <Text className="px-1 text-xs text-ink-soft">
                    {t("plans:poll.form.timesHint")}
                  </Text>
                </View>
              )}
            </form.AppField>
          )}
          <Text testID="poll-form-slot-count" className="px-1 text-sm font-black text-ink">
            {t("plans:poll.form.slotCount", { count: slotCount })}
          </Text>
        </View>

        <View className="gap-2">
          <Text className="px-1 text-sm font-bold text-ink-soft">
            {t("plans:poll.form.invitees")}
          </Text>
          {value.invitees.map((user) => (
            <InviteeRow
              key={user.id}
              user={user}
              onRemove={() =>
                form.setFieldValue(
                  "invitees",
                  value.invitees.filter((other) => other.id !== user.id),
                )
              }
            />
          ))}
          <Button
            testID="poll-form-invite"
            variant="secondary"
            icon={<UserPlus size={18} color={colors.ink} />}
            onPress={() => setInviting(true)}
          >
            {t("plans:poll.form.addInvitees")}
          </Button>
        </View>

        <Section>
          <SwitchRow
            testID="poll-form-open"
            label={t("plans:poll.form.openToFriends")}
            hint={t("plans:poll.form.openToFriendsHint")}
            value={value.openToFriends}
            onChange={(openToFriends) => form.setFieldValue("openToFriends", openToFriends)}
          />
        </Section>

        <form.AppField
          name="deadline"
          validators={{
            onChange: ({ value }) => reasonOf(pollDeadlineRule(Date.now()), value?.getTime()),
          }}
        >
          {(field) => (
            <field.Field
              live
              namespace="plans"
              label={t("plans:poll.form.deadline")}
              hint={t("plans:poll.form.deadlineHint")}
            >
              {(deadline: Date | null, change, wrong) => (
                <DeadlinePicker value={deadline} onChange={change} wrong={wrong} />
              )}
            </field.Field>
          )}
        </form.AppField>

        <form.AppField name="description" validators={{ onChange: pollDescriptionRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="poll-form-description"
              label={t("plans:poll.form.description")}
              placeholder={t("plans:poll.form.descriptionPlaceholder")}
              maxLength={POLL_DESCRIPTION_MAX}
              multiline
            />
          )}
        </form.AppField>

        <FriendPicker
          testID="poll-friend"
          visible={inviting}
          title={t("plans:poll.form.inviteesTitle")}
          initial={value.invitees}
          confirmLabel={t("plans:picker.confirm")}
          onConfirm={(invitees) => {
            form.setFieldValue("invitees", invitees);
            setInviting(false);
          }}
          onClose={() => setInviting(false)}
        />
        {picking && editing && (
          <TimeSheet
            visible
            title={picking.end ? t("plans:poll.form.until") : t("plans:poll.form.from")}
            date={today}
            value={(picking.end ? editing.end : editing.start) || editing.start}
            zone={zone}
            confirmLabel={t("plans:picker.confirm")}
            // iOS reports every turn of the wheel; the sheet closes on its confirm.
            onChange={(time) =>
              setTime(picking.index, picking.end ? { end: time } : { start: time })
            }
            onClose={() => setPicking(null)}
          />
        )}
      </View>
    );
  },
});

/** A time of the candidates, or the place for one. */
function TimeButton({
  testID,
  label,
  value,
  onPress,
}: {
  testID: string;
  label: string;
  value: string;
  onPress(): void;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-w-20 items-center rounded-xl bg-surface-2 px-3 py-2"
    >
      <Text className={`text-base font-black ${value ? "text-ink" : "text-ink-faint"}`}>
        {value || "--:--"}
      </Text>
    </Pressable>
  );
}

function InviteeRow({ user, onRemove }: { user: common.UserSummary; onRemove(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-surface px-3 py-2">
      <UserFace link={false} user={user} size="sm" />
      <UserName link={false} user={user} size="md" className="font-black text-ink" />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("picker.remove", { name: nameOf({ user: user }) })}
        onPress={onRemove}
        className="size-9 items-center justify-center rounded-full active:bg-surface-2"
      >
        <X size={18} color={colors["ink-soft"]} />
      </Pressable>
    </View>
  );
}

/**
 * The control of when answers stop: none, or a day and a time picked one after the other
 * (the day first, the time on it once the day's picker closed with a day).
 * iOS reports every turn of a picker's wheel; each picker closes on its own.
 */
export function DeadlinePicker({
  value,
  onChange,
  wrong,
}: {
  value: Date | null;
  wrong: boolean;
  onChange(deadline: Date | null): void;
}) {
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const today = todayYmd(zone);
  const [step, setStep] = useState<"day" | "time" | null>(null);
  // The day picked so far: read when its picker closes, in the same tick as the pick on Android.
  const day = useRef("");
  return (
    <>
      <View className="flex-row items-center gap-2">
        <Pressable
          testID="poll-form-deadline"
          accessibilityRole="button"
          onPress={() => {
            day.current = "";
            setStep("day");
          }}
          className={`min-h-12 flex-1 justify-center rounded-2xl border-2 bg-surface px-4 ${wrong ? "border-danger" : "border-line"}`}
        >
          <Text className={`text-base font-bold ${value ? "text-ink" : "text-ink-faint"}`}>
            {value ? deadlineText(value, i18n.language, zone) : t("mobile:plans.choose")}
          </Text>
        </Pressable>
        {value && (
          <Pressable
            testID="poll-form-deadline-clear"
            accessibilityRole="button"
            accessibilityLabel={t("mobile:plans.noDeadline")}
            onPress={() => onChange(null)}
            className="size-11 items-center justify-center rounded-full active:bg-surface-2"
          >
            <X size={18} color={colors["ink-soft"]} />
          </Pressable>
        )}
      </View>
      <DaySheet
        visible={step === "day"}
        title={t("plans:poll.form.deadline")}
        value={day.current || (value ? ymd(value, zone) : "")}
        today={today}
        minDay={today}
        maxDay={addDays(today, 365)}
        zone={zone}
        confirmLabel={t("plans:picker.confirm")}
        onChange={(picked) => {
          day.current = picked;
        }}
        onClose={() => setStep(day.current ? "time" : null)}
      />
      <TimeSheet
        visible={step === "time"}
        title={t("plans:poll.form.deadline")}
        date={day.current || today}
        value={value ? timeOf(value, zone) : "21:00"}
        zone={zone}
        confirmLabel={t("plans:picker.confirm")}
        onChange={(time) => onChange(combine(day.current || today, time, zone))}
        onClose={() => setStep(null)}
      />
    </>
  );
}
