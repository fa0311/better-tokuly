import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { create, fromDate, geo } from "@tokuly/api";
import { DELETED_HISTORY_KEYS, dayRange } from "@tokuly/core/history";
import { HISTORY_ANSWERS } from "@tokuly/core/history/answers";
import { DELETE_HISTORY_FIELD_OF_REASON, lastDayRule } from "@tokuly/core/history/rules";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow } from "#/components/ui/field";
import { reasonOf, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { Tabs } from "#/components/ui/tabs";
import { accountTimeZone, useAccountToday } from "#/lib/account-time";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { historyClient, historyKeys } from "./api";

type Scope = "range" | "all";

interface DeleteDraft {
  scope: Scope;
  from: string;
  to: string;
  footprints: boolean;
}

/**
 * Deleting history for good: one day (`date` given), or — from the history
 * page — a range of days or everything. Always behind this confirmation,
 * everything behind a second one; footprints uncovered in the range go only
 * when asked.
 */
export function DeleteHistoryDialog({
  open,
  onOpenChange,
  date,
  onDeleted,
}: {
  open: boolean;
  onOpenChange(open: boolean): void /** Delete just this day. */;
  date?: string;
  onDeleted?(): void;
}) {
  const { t } = useTranslation("history");
  const queryClient = useQueryClient();
  const today = useAccountToday();
  const zone = accountTimeZone();
  // Everything is deleted only behind a second question.
  const [sure, setSure] = useState(false);

  const remove = async ({ scope, from, to, footprints }: DeleteDraft) => {
    const days =
      !date && scope === "all"
        ? {}
        : {
            from: fromDate(dayRange(date ?? from, zone)!.from),
            to: fromDate(dayRange(date ?? to, zone)!.to),
          };
    await historyClient().deleteHistory({ ...days, includeFootprints: footprints });
    // Resetting empties every cached answer about the history, the
    // footprints and the places at once, tells the screens showing them,
    // and re-reads what is on screen.
    for (const queryKey of DELETED_HISTORY_KEYS) void queryClient.resetQueries({ queryKey });
    if (date) {
      // The day on screen is empty now; the re-read adds back what remains (a memo stays).
      queryClient.setQueryData(historyKeys.day(date, zone), create(geo.GetDayResponseSchema, {}));
      queryClient.setQueryData(
        historyKeys.route(date, zone),
        create(geo.GetRouteResponseSchema, {}),
      );
    }
    setSure(false);
    onOpenChange(false);
    say(HISTORY_ANSWERS, "delete.done");
    onDeleted?.();
  };
  const defaultValues: DeleteDraft = { scope: "range", from: today, to: today, footprints: false };
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      if (!date && value.scope === "all") {
        setSure(true);
        return;
      }
      try {
        await remove(value);
      } catch (error) {
        showRefusal(formApi, error, DELETE_HISTORY_FIELD_OF_REASON, "history");
      }
    },
  });
  const removeAll = useMutation({
    mutationFn: () => remove(form.state.values),
    onError: (error) => toast.error(errorMessage(error, { namespace: "history" })),
  });
  const scope = useStore(form.store, (state) => state.values.scope);
  const everything = !date && scope === "all";

  return (
    <>
      <form.AppForm>
        <FormDialog
          open={open}
          onOpenChange={(next) => {
            if (!next) setSure(false);
            onOpenChange(next);
          }}
          title={date ? t("delete.dayTitle") : t("delete.title")}
          description={everything ? t("delete.allBody") : t("delete.body")}
          submitLabel={everything ? t("delete.confirmAll") : t("delete.confirm")}
          danger
        >
          {!date && (
            <form.AppField name="scope">
              {(field) => (
                <Tabs<Scope>
                  items={[
                    { value: "range", label: t("delete.range") },
                    { value: "all", label: t("delete.all") },
                  ]}
                  value={scope}
                  onChange={field.handleChange}
                />
              )}
            </form.AppField>
          )}
          {!date && scope === "range" && (
            <FieldRow className="grid grid-cols-2 gap-3">
              <form.AppField name="from">
                {(field) => <field.TextField type="date" label={t("delete.from")} max={today} />}
              </form.AppField>
              <form.AppField
                name="to"
                validators={{
                  onChangeListenTo: ["from"],
                  onChange: ({ value, fieldApi }) =>
                    reasonOf(lastDayRule(fieldApi.form.getFieldValue("from"), zone), value),
                }}
              >
                {(field) => (
                  <field.TextField
                    live
                    namespace="history"
                    type="date"
                    label={t("delete.to")}
                    max={today}
                  />
                )}
              </form.AppField>
            </FieldRow>
          )}
          <form.AppField name="footprints">
            {(field) => (
              <field.Control>
                {(checked: boolean, change) => (
                  <SwitchRow
                    label={t("delete.footprints")}
                    hint={t("delete.footprintsHint")}
                    checked={checked}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
            ⚠️ {t("delete.warning")}
          </p>
        </FormDialog>
      </form.AppForm>
      {/* Over the first one: Escape or cancel goes back to it, focus included. */}
      <ConfirmDialog
        open={open && sure}
        onOpenChange={setSure}
        title={t("delete.sureTitle")}
        description={t("delete.sureBody")}
        confirmLabel={t("delete.sureConfirm")}
        danger
        loading={removeAll.isPending}
        onConfirm={() => removeAll.mutate()}
      />
    </>
  );
}
