import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, plans } from "@tokuly/api";
import { COUNTDOWN_PRESETS } from "@tokuly/core/plans";
import { COUNTDOWN_TITLE_MAX, countdownTitleRule } from "@tokuly/core/plans/rules";
import { profileKeys } from "@tokuly/core/profile";
import { SmilePlus } from "lucide-react";
import { toast } from "sonner";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { anniversaryClient, keys } from "../api";
import { todayYmd } from "../dates";
import { FriendChips } from "../friend-chips";

/** Which field a refusal of the server belongs under. */
const FIELD_OF_REASON = {
  TITLE_REQUIRED: "title",
  TITLE_TOO_LONG: "title",
  DATE_INVALID: "date",
  SHARED_WITH_REQUIRED: "sharedWith",
} as const;

/** Creates a countdown, or changes one: what, which day, every year or once, and who sees it. */
export function CountdownDialog({
  open,
  onOpenChange,
  countdown,
  initialDate,
  onSaved,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The countdown being changed; unset for a new one. */
  countdown?: plans.Countdown;
  /** The day a new countdown starts with (a day tapped in the calendar). */
  initialDate?: string;
  onSaved?(countdown: plans.Countdown): void;
}) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      title: countdown?.title ?? "",
      emoji: countdown?.emoji ?? "",
      date: countdown?.date ?? initialDate ?? "",
      yearly: countdown?.repeatsYearly ?? false,
      sharing: (countdown?.sharing || plans.CountdownSharing.PRIVATE) as plans.CountdownSharing,
      sharedWith: countdown?.sharedWith ?? ([] as common.UserSummary[]),
    },
    onSubmit: async ({ value, formApi }) => {
      const fields = {
        title: value.title.trim(),
        emoji: value.emoji,
        date: value.date,
        repeatsYearly: value.yearly,
        sharing: value.sharing,
        sharedWithIds:
          value.sharing === plans.CountdownSharing.CHOSEN
            ? value.sharedWith.map((user) => user.id)
            : [],
      };
      try {
        const { countdown: saved } = countdown
          ? await anniversaryClient().updateCountdown({ countdownId: countdown.id, ...fields })
          : await anniversaryClient().createCountdown(fields);
        if (saved) queryClient.setQueryData(keys.countdown(saved.id), saved);
        void queryClient.invalidateQueries({ queryKey: keys.countdowns });
        void queryClient.invalidateQueries({ queryKey: keys.calendars });
        // Pinned countdowns are drawn on the profile.
        void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
        onOpenChange(false);
        toast.success(countdown ? t("countdown.saved") : t("countdown.created"));
        if (saved) onSaved?.(saved);
      } catch (error) {
        showRefusal(formApi, error, FIELD_OF_REASON, "plans");
      }
    },
  });
  const { title, emoji, sharing } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={countdown ? t("countdown.editTitle") : t("countdown.newTitle")}
        cancelLabel={false}
        submitLabel={countdown ? t("plan.save") : t("countdown.create")}
      >
        {!countdown && (
          <div className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 py-1">
            {COUNTDOWN_PRESETS.map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => {
                  form.setFieldValue("emoji", preset.emoji);
                  if (
                    !title.trim() ||
                    COUNTDOWN_PRESETS.some((other) => t(`countdown.presets.${other.key}`) === title)
                  )
                    form.setFieldValue("title", t(`countdown.presets.${preset.key}`));
                  if (preset.key === "birthday") form.setFieldValue("yearly", true);
                }}
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-line bg-surface px-3 text-sm font-bold hover:border-ink-faint"
              >
                <span aria-hidden>{preset.emoji}</span>
                {t(`countdown.presets.${preset.key}`)}
              </button>
            ))}
          </div>
        )}
        <FieldRow className="flex items-end gap-3">
          <EmojiPicker
            side="bottom"
            onPick={(picked) => form.setFieldValue("emoji", picked)}
            trigger={
              <button
                type="button"
                aria-label={t("plan.form.emoji")}
                className="pressable sticker grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-2xl"
              >
                {emoji || <SmilePlus className="size-5 text-ink-soft" />}
              </button>
            }
          />
          <form.AppField name="title" validators={{ onChange: countdownTitleRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="plans"
                label={t("countdown.form.title")}
                placeholder={t("countdown.form.titlePlaceholder")}
                maxLength={COUNTDOWN_TITLE_MAX}
              />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField
          name="date"
          validators={{
            onChangeListenTo: ["yearly"],
            // A one-off day must lie ahead; a yearly one may be any day.
            onChange: ({ value, fieldApi }) => {
              if (!value) return "DATE_INVALID";
              return !fieldApi.form.state.values.yearly && value < todayYmd()
                ? t("countdown.form.past")
                : undefined;
            },
          }}
        >
          {(field) => (
            <field.TextField type="date" namespace="plans" label={t("countdown.form.date")} />
          )}
        </form.AppField>
        <form.AppField name="yearly">
          {(field) => (
            <field.Control>
              {(checked: boolean, change) => (
                <SwitchRow
                  label={t("countdown.form.yearly")}
                  hint={t("countdown.form.yearlyHint")}
                  checked={checked}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <div className="flex flex-col gap-2">
          <p className="px-1 text-sm font-bold text-ink-soft">{t("countdown.form.sharing")}</p>
          <ChoiceChips<plans.CountdownSharing>
            label={t("countdown.form.sharing")}
            value={sharing}
            onChange={(next) => form.setFieldValue("sharing", next)}
            options={[
              { value: plans.CountdownSharing.PRIVATE, label: t("countdown.sharing.private") },
              { value: plans.CountdownSharing.CHOSEN, label: t("countdown.sharing.chosen") },
              { value: plans.CountdownSharing.PROFILE, label: t("countdown.sharing.profile") },
            ]}
          />
          {sharing === plans.CountdownSharing.CHOSEN && (
            <form.AppField
              name="sharedWith"
              validators={{
                onChange: ({ value }) => (value.length ? undefined : "SHARED_WITH_REQUIRED"),
              }}
            >
              {(field) => (
                <div>
                  <FriendChips
                    users={field.state.value}
                    onChange={field.handleChange}
                    addLabel={t("countdown.form.choose")}
                    pickerTitle={t("countdown.form.chooseTitle")}
                  />
                  <field.Errors namespace="plans" />
                </div>
              )}
            </form.AppField>
          )}
          {sharing === plans.CountdownSharing.PROFILE && (
            <p className="px-1 text-xs text-ink-faint">{t("countdown.form.profileHint")}</p>
          )}
        </div>
      </FormDialog>
    </form.AppForm>
  );
}
