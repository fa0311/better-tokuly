import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fromDate, type plans, toDate } from "@tokuly/api";
import {
  answerPoll,
  buildSlots,
  rememberPlan,
  slotDay,
  slotText,
  todayYmd,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import {
  PLACE_NAME_MAX,
  POLL_DESCRIPTION_MAX,
  POLL_EDIT_FIELD_OF_REASON,
  POLL_FINALIZE_FIELD_OF_REASON,
  POLL_TITLE_MAX,
  placeNameRule,
  pollDeadlineRule,
  pollDescriptionRule,
  pollTitleRule,
} from "@tokuly/core/plans/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { reasonOf, showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field } from "#/components/text-field";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asPollViewer } from "../actions";
import { usePlanZone } from "../data";
import { PLAN_EMOJI } from "../plan-form";
import { DayPicker } from "./day-picker";
import { DeadlinePicker } from "./poll-form";

/**
 * Decides the poll: a candidate (the best one to start with), and an emoji
 * and a place for the plan it becomes. Everyone who said ○ or △ to the day
 * is invited; the plan opens in place of the poll.
 */
export function FinalizeSheet({ poll, onClose }: { poll: plans.Poll; onClose(): void }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const [startsWith] = useState(() => ({ slotId: poll.bestSlotId, emoji: "", place: "" }));

  const finalize = useMutation({
    mutationFn: ({ slotId, emoji, place }: typeof startsWith) =>
      asPollViewer((service) =>
        answerPoll(
          queryClient,
          poll,
          service.finalizePoll({
            pollId: poll.id,
            slotId,
            emoji,
            place: place.trim() ? { name: place.trim() } : undefined,
            description: "",
          }),
        ),
      ),
    onSuccess: (response) => {
      if (!response) return;
      // The plan it became is new: nothing reads it yet.
      rememberPlan(queryClient, response.plan);
      say(PLANS_ANSWERS, "poll.finalized");
      onClose();
      if (response.plan) router.push(`/plans/${response.plan.id}`);
    },
  });
  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      try {
        await finalize.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, POLL_FINALIZE_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { slotId, emoji } = useStore(form.store, (state) => state.values);

  return (
    <Sheet visible onClose={onClose} dismissible={!finalize.isPending} testID="poll-finalize">
      <FormScrollView
        contentContainerClassName="gap-3 px-2 pb-2"
        footer={
          <form.AppForm>
            <form.SubmitButton
              testID="poll-finalize-confirm"
              variant="lime"
              size="lg"
              block
              disabled={!slotId}
            >
              {t("poll.finalizeConfirm")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Heading>{t("poll.finalizeTitle")}</Heading>
        <Text className="text-sm text-ink-soft">{t("poll.finalizeLead")}</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("poll.finalizeSlot")}
          className="gap-1.5"
        >
          {poll.slots.map((slot, index) => {
            const active = slot.id === slotId;
            return (
              <Pressable
                key={slot.id}
                testID={`poll-finalize-slot-${index}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => form.setFieldValue("slotId", slot.id)}
                className={`flex-row items-center gap-2 rounded-2xl border-2 px-3 py-2.5 ${active ? "border-ink bg-lime" : "border-line bg-surface"}`}
              >
                <Text
                  className="flex-1 font-black"
                  style={{ color: active ? INK_ON_BRIGHT : colors.ink }}
                >
                  {slot.id === poll.bestSlotId ? "👑 " : ""}
                  {slotText(slot, i18n.language, zone)}
                </Text>
                <Text
                  className="text-sm font-bold"
                  style={{ color: active ? INK_ON_BRIGHT : colors["ink-soft"] }}
                >
                  ○{slot.yesCount} △{slot.maybeCount} ×{slot.noCount}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("plan.form.emoji")}</Text>
        <View className="flex-row flex-wrap gap-2">
          {PLAN_EMOJI.map((choice) => {
            const chosen = emoji === choice;
            return (
              <Pressable
                key={choice}
                accessibilityRole="radio"
                accessibilityLabel={choice}
                accessibilityState={{ selected: chosen }}
                onPress={() => form.setFieldValue("emoji", chosen ? "" : choice)}
                className={`size-11 items-center justify-center rounded-2xl ${chosen ? "bg-brand-soft" : "bg-surface-2"}`}
                style={chosen ? sticker(colors, "sm") : undefined}
              >
                <Text className="text-2xl leading-8">{choice}</Text>
              </Pressable>
            );
          })}
        </View>
        <form.AppField name="place" validators={{ onChange: placeNameRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="poll-finalize-place"
              label={t("plan.form.place")}
              placeholder={t("plan.form.placePlaceholder")}
              maxLength={PLACE_NAME_MAX}
            />
          )}
        </form.AppField>
      </FormScrollView>
    </Sheet>
  );
}

/**
 * The creator's changes to an open poll: the texts, the link, the deadline,
 * and the candidates — taken out (their answers go with them) or, for a
 * poll of whole days, more days added.
 */
export function EditPollSheet({ poll, onClose }: { poll: plans.Poll; onClose(): void }) {
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  // Mounted while open: the fields start from the poll as it is now.
  const [startsWith] = useState(() => ({
    title: poll.title,
    description: poll.description,
    openToFriends: poll.openToFriends,
    deadline: toDate(poll.deadline) ?? null,
    added: [] as string[],
    removed: [] as string[],
  }));
  // Whole days can be added; candidates with a time keep the times they were made with.
  const dayPoll = poll.slots.every((slot) => slot.start.case === "date");

  const save = useMutation({
    mutationFn: (value: typeof startsWith) =>
      asPollViewer((service) =>
        answerPoll(
          queryClient,
          poll,
          service.updatePoll({
            pollId: poll.id,
            title: value.title.trim(),
            description: value.description.trim(),
            openToFriends: value.openToFriends,
            deadline: value.deadline ? fromDate(value.deadline) : undefined,
            clearDeadline: !value.deadline,
            addSlots: buildSlots(value.added, null, zone),
            removeSlotIds: value.removed,
          }),
        ),
      ),
    onSuccess: (response) => {
      if (!response) return;
      say(PLANS_ANSWERS, "poll.saved");
      onClose();
    },
  });
  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, POLL_EDIT_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { openToFriends, added, removed } = useStore(form.store, (state) => state.values);
  const remaining = poll.slots.length - removed.length + added.length;

  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="poll-edit">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pb-2"
        footer={
          <form.AppForm>
            <form.SubmitButton testID="poll-edit-save" size="lg" block disabled={remaining < 1}>
              {t("plans:plan.save")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Heading>{t("plans:poll.editTitle")}</Heading>
        <form.AppField name="title" validators={{ onChange: pollTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="poll-edit-title"
              label={t("plans:poll.form.title")}
              maxLength={POLL_TITLE_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: pollDescriptionRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="poll-edit-description"
              label={t("plans:poll.form.description")}
              maxLength={POLL_DESCRIPTION_MAX}
              multiline
            />
          )}
        </form.AppField>
        <Field label={t("plans:poll.editSlots")}>
          {poll.slots.map((slot, index) => {
            const out = removed.includes(slot.id);
            return (
              <View
                key={slot.id}
                className="flex-row items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2"
              >
                <Text
                  className={`flex-1 font-bold ${out ? "text-ink-faint line-through" : "text-ink"}`}
                >
                  {slotText(slot, i18n.language, zone)}
                </Text>
                <Button
                  testID={`poll-edit-slot-${index}`}
                  variant="ghost"
                  size="sm"
                  onPress={() =>
                    form.setFieldValue(
                      "removed",
                      out ? removed.filter((id) => id !== slot.id) : [...removed, slot.id],
                    )
                  }
                >
                  {out ? t("plans:poll.keepSlot") : t("plans:poll.removeSlot")}
                </Button>
              </View>
            );
          })}
          {/* Its room is there from the start: a day taken out moves nothing. */}
          <Text
            className={`px-1 text-xs font-bold text-danger ${removed.length > 0 ? "" : "opacity-0"}`}
            accessibilityElementsHidden={removed.length === 0}
            importantForAccessibility={removed.length > 0 ? "auto" : "no-hide-descendants"}
          >
            {t("plans:poll.removeSlotHint")}
          </Text>
        </Field>
        {dayPoll && (
          <Field label={t("plans:poll.addSlots")}>
            <Card className="overflow-hidden p-2">
              <DayPicker
                value={added}
                today={todayYmd(zone)}
                taken={poll.slots.map((slot) => slotDay(slot, zone))}
                onChange={(days) => form.setFieldValue("added", days)}
              />
            </Card>
          </Field>
        )}
        <Section>
          <SwitchRow
            testID="poll-edit-open"
            label={t("plans:poll.form.openToFriends")}
            hint={t("plans:poll.form.openToFriendsHint")}
            value={openToFriends}
            onChange={(next) => form.setFieldValue("openToFriends", next)}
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
      </FormScrollView>
    </Sheet>
  );
}
