import { useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { type identity, type Timestamp, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { onClockCorrected } from "@tokuly/core/server/clock";
import { currentPasswordRule, DELETION_FIELD_OF_REASON } from "@tokuly/core/session/rules";
import {
  DELETION_POINTS,
  DELETION_SAID,
  type Deletion,
  deletionDaysLeft,
  namesAccount,
} from "@tokuly/core/settings";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { CalendarClock } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Dialog, DialogActions } from "#/components/ui/dialog";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { KeepsHeight } from "#/components/ui/keeps-height";
import { accountClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { FormPasswordField } from "../account/password-field";
import { adoptMe } from "../data";
import { Group } from "../shell/settings-page";

/** The signed-in account's deletion. */
export function useDeletion(me: identity.Me): Deletion {
  const { t } = useTranslation("settings");
  return {
    handle: me.user?.handle ?? "",
    hasPassword: me.hasPassword,
    scheduledAt: me.deletionScheduledAt,
    word: (key, values = {}) => t(`data.deletion.${key}`, values),
    errors: "settings",
    ask: async (given) => {
      const { deletionScheduledAt } = await accountClient().requestAccountDeletion(given);
      adoptMe({ ...me, deletionScheduledAt });
      return true;
    },
    keep: async () => {
      await accountClient().cancelAccountDeletion({});
      adoptMe({ ...me, deletionScheduledAt: undefined });
      return true;
    },
    say: (done) => say(SETTINGS_ANSWERS, DELETION_SAID[done]),
  };
}

/**
 * Deleting the account. A request only schedules it: the account is erased
 * after the grace period, and can be kept by cancelling before that.
 */
export function DeletionCard({ deletion, className }: { deletion: Deletion; className?: string }) {
  const { word, scheduledAt } = deletion;
  const [asking, setAsking] = useState(false);

  return (
    <KeepsHeight tall={scheduledAt !== undefined} className={cn("mt-7 first:mt-0", className)}>
      {scheduledAt ? (
        <Group title={word("title")}>
          <DeletionScheduled deletion={deletion} scheduledAt={scheduledAt} />
        </Group>
      ) : (
        <Group title={word("title")} lead={word("lead")}>
          <Button variant="danger" size="sm" onClick={() => setAsking(true)}>
            {word("start")}
          </Button>
          {asking && <DeletionDialog deletion={deletion} onClose={() => setAsking(false)} />}
        </Group>
      )}
    </KeepsHeight>
  );
}

/** The signed-in account's. */
export function OwnDeletionCard({ me }: { me: identity.Me }) {
  return <DeletionCard deletion={useDeletion(me)} />;
}

/** When the scheduled deletion happens, and the way to keep the account. */
export function DeletionScheduled({
  deletion,
  scheduledAt,
}: {
  deletion: Deletion;
  scheduledAt: Timestamp;
}) {
  const { i18n } = useTranslation("settings");
  const { word, keep, errors } = deletion;
  const count = useSyncExternalStore(onClockCorrected, () => deletionDaysLeft(scheduledAt));

  const cancel = useMutation({
    mutationFn: keep,
    onSuccess: (kept) => kept && deletion.say?.("cancelled"),
    onError: (error) => toast.error(errorMessage(error, { namespace: errors })),
  });

  return (
    <>
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl bg-sun p-4 text-[#17122b]"
        data-testid="deletion-scheduled"
      >
        <CalendarClock className="mt-0.5 size-6 shrink-0" />
        <div className="min-w-0">
          <p className="font-black">
            {word("scheduled", {
              date: formatDate(i18n.language, toDate(scheduledAt), "dateLong") ?? "",
            })}
          </p>
          <p className="mt-1 text-sm leading-relaxed">{word("scheduledBody", { count })}</p>
        </div>
      </div>
      <Button
        variant="lime"
        className="mt-4"
        loading={cancel.isPending}
        onClick={() => cancel.mutate()}
      >
        {word("cancel")}
      </Button>
    </>
  );
}

/** Asks for the reason, the password and the handle, then schedules the deletion. */
export function DeletionDialog({ deletion, onClose }: { deletion: Deletion; onClose(): void }) {
  const { t } = useTranslation("settings");
  const { handle, word, errors } = deletion;
  const form = useAppForm({
    defaultValues: { reason: "", password: "", typedHandle: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const asked = await deletion.ask({
          currentPassword: value.password,
          reason: value.reason.trim(),
        });
        if (!asked) return;
        deletion.say?.("requested");
        onClose();
      } catch (error) {
        const text = refuseFields(formApi, error, DELETION_FIELD_OF_REASON, errors);
        if (text) toast.error(text);
      }
    },
  });
  // Typing the handle makes sure this is the account the person means to delete.
  const [confirmed, sending] = useStore(form.store, (state) => [
    namesAccount(deletion, state.values.typedHandle),
    state.isSubmitting,
  ]);

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !sending && onClose()}
      title={word("dialogTitle")}
      description={word("dialogLead")}
    >
      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          <ul className="flex list-disc flex-col gap-1 rounded-2xl bg-surface-2 py-3 pr-4 pl-8 text-sm leading-relaxed">
            {DELETION_POINTS.map((point) => (
              <li key={point}>{word(`points.${point}`)}</li>
            ))}
          </ul>
          {/* The server keeps the first 500 characters of the reason; it refuses none. */}
          <form.AppField name="reason">
            {(field) => (
              <field.TextArea
                label={word("reason")}
                placeholder={word("reasonPlaceholder")}
                rows={2}
              />
            )}
          </form.AppField>
          {deletion.hasPassword && (
            <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
              {() => (
                <FormPasswordField
                  namespace={errors}
                  label={t("account.password.current")}
                  autoComplete="current-password"
                />
              )}
            </form.AppField>
          )}
          <form.AppField name="typedHandle">
            {(field) => (
              <field.TextField
                kind="handle"
                label={word("typeHandle", { handle })}
                placeholder={handle}
              />
            )}
          </form.AppField>
          <DialogActions>
            <Button variant="ghost" onClick={onClose} disabled={sending}>
              {word("keep")}
            </Button>
            <form.SubmitButton variant="danger" disabled={!confirmed}>
              {word("confirm")}
            </form.SubmitButton>
          </DialogActions>
        </form.Form>
      </form.AppForm>
    </Dialog>
  );
}
