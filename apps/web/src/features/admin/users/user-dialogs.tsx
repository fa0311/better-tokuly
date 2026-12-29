import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { type admin, errorReason } from "@tokuly/api";
import {
  ACTION_REASON_MAX,
  actionReasonRule,
  STAFF_NOTE_MAX,
  staffNoteRule,
} from "@tokuly/core/admin/rules";
import { differenceInYears, isValid, parseISO } from "date-fns";
import { toast } from "sonner";
import * as v from "valibot";
import { useHeldAccount } from "#/components/identity";
import { FormError, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead } from "#/components/ui/not-read";
import { SwitchRow } from "#/components/ui/switch";
import { Tabs } from "#/components/ui/tabs";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { userAdminClient } from "../api";
import { roleKey } from "../labels";
import { STAFF_ROLES } from "../roles";
import { ACTION_FIELDS, ActionDialog } from "../ui/action-dialog";
import { DurationSelect } from "../ui/duration";

/** The actions the account page offers; one dialog is open at a time. */
export type UserAction =
  "warn" | "suspend" | "addresses" | "unsuspend" | "verify" | "birthdate" | "roles" | "revoke";

interface DialogProps {
  account: admin.AdminUser;
  open: boolean;
  onOpenChange(open: boolean): void;
  /** Called after the action went through, with the account's new state when the API returned it. */
  onDone(account?: admin.AdminUser): void;
}

const useHandle = (account: admin.AdminUser) => useHeldAccount(account.user)?.handle ?? "";

export function WarnDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation("admin");
  const warn = useMutation({
    mutationFn: (texts: { reason: string; note: string }) =>
      userAdminClient().warnUser({ userId: account.user?.id, ...texts }),
    onSuccess: () => {
      toast.success(t("users.toast.warned"));
      onOpenChange(false);
      onDone();
    },
  });
  return (
    <ActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("users.warn.title", { handle })}
      description={t("users.warn.description")}
      confirmLabel={t("users.warn.confirm")}
      danger
      requireReason
      onConfirm={(texts) => warn.mutateAsync(texts)}
    />
  );
}

export function SuspendDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation("admin");
  const form = useAppForm({
    defaultValues: { permanent: false, seconds: 7 * 86_400, reason: "", note: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await userAdminClient().suspendUser({
          userId: account.user?.id,
          reason: value.reason.trim(),
          note: value.note.trim(),
          permanent: value.permanent,
          suspensionSeconds: value.permanent ? 0n : BigInt(value.seconds),
        });
        toast.success(t(value.permanent ? "users.toast.banned" : "users.toast.suspended"));
        onOpenChange(false);
        onDone(response.user);
      } catch (error) {
        showRefusal(formApi, error, ACTION_FIELDS, "admin");
      }
    },
  });
  const permanent = useStore(form.store, (state) => state.values.permanent);
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("users.suspend.title", { handle })}
        description={t(
          account.suspension ? "users.suspend.descriptionReplace" : "users.suspend.description",
        )}
        submitLabel={t(permanent ? "users.suspend.confirmBan" : "users.suspend.confirm")}
        danger
      >
        <form.AppField name="permanent">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <Tabs<"timed" | "permanent">
                  value={value ? "permanent" : "timed"}
                  onChange={(next) => change(next === "permanent")}
                  items={[
                    { value: "timed", label: t("users.suspend.timed") },
                    { value: "permanent", label: t("users.suspend.permanent") },
                  ]}
                />
              )}
            </field.Control>
          )}
        </form.AppField>

        {permanent ? (
          <p className="text-sm text-ink-soft">{t("users.suspend.permanentHint")}</p>
        ) : (
          <form.AppField name="seconds">
            {(field) => (
              <field.Control>
                {(value: number, change) => <DurationSelect value={value} onChange={change} />}
              </field.Control>
            )}
          </form.AppField>
        )}
        <form.AppField name="reason" validators={{ onChange: actionReasonRule() }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("common.reason")}
              hint={t("common.reasonHint")}
              maxLength={ACTION_REASON_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="note" validators={{ onChange: staffNoteRule() }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("common.note")}
              hint={t("common.noteHint")}
              maxLength={STAFF_NOTE_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

export function UnsuspendDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation("admin");
  const unsuspend = useMutation({
    mutationFn: (note: string) =>
      userAdminClient().unsuspendUser({ userId: account.user?.id, note }),
    onSuccess: (response) => {
      toast.success(t("users.toast.unsuspended"));
      onOpenChange(false);
      onDone(response.user);
    },
  });
  return (
    <ActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("users.unsuspend.title", { handle })}
      description={t("users.unsuspend.description")}
      confirmLabel={t("users.unsuspend.confirm")}
      onConfirm={(texts) => unsuspend.mutateAsync(texts.note)}
    />
  );
}

export function VerifyDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation("admin");
  const verified = !account.user?.verified;
  const setVerified = useMutation({
    mutationFn: (note: string) =>
      userAdminClient().setUserVerified({ userId: account.user?.id, verified, note }),
    onSuccess: (response) => {
      toast.success(t(verified ? "users.toast.verified" : "users.toast.unverified"));
      onOpenChange(false);
      onDone(response.user);
    },
  });
  return (
    <ActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t(verified ? "users.verify.grantTitle" : "users.verify.removeTitle", {
        handle,
      })}
      description={t(verified ? "users.verify.grantDescription" : "users.verify.removeDescription")}
      confirmLabel={t(verified ? "users.verify.grant" : "users.verify.remove")}
      danger={!verified}
      onConfirm={(texts) => setVerified.mutateAsync(texts.note)}
    />
  );
}

export function RevokeSessionsDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation("admin");
  const revoke = useMutation({
    mutationFn: (note: string) =>
      userAdminClient().revokeUserSessions({ userId: account.user?.id, note }),
    onSuccess: (response) => {
      toast.success(t("users.toast.revoked", { count: response.revokedCount }));
      onOpenChange(false);
      onDone();
    },
  });
  return (
    <ActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("users.revoke.title", { handle })}
      description={t("users.revoke.description", { count: account.activeSessionCount })}
      confirmLabel={t("users.revoke.confirm")}
      danger
      onConfirm={(texts) => revoke.mutateAsync(texts.note)}
    />
  );
}

/** Full years from `birthdate` (`YYYY-MM-DD`) to `today`; undefined for no date. */
export function ageOn(birthdate: string, today: Date): number | undefined {
  const born = parseISO(birthdate);
  return isValid(born) ? differenceInYears(today, born) : undefined;
}

const isoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** What applies by the date typed in, a sentence each: the server's answer, by every age it decides something by. */
function CorrectionEffects({ effects }: { effects: admin.PreviewUserBirthdateResponse }) {
  const { t } = useTranslation("admin");
  const { age, tooYoung, nothingChanges, minor, minAge, payouts, payoutAge } = effects;
  const lines = [t("users.birthdate.effects.age", { age })];
  if (nothingChanges) lines.push(t("users.birthdate.effects.nothing"));
  else if (tooYoung) lines.push(t("users.birthdate.effects.tooYoung", { age: minAge }));
  else {
    lines.push(t(`users.birthdate.effects.${minor ? "minor" : "adult"}`));
    if (payoutAge > 0)
      lines.push(
        payouts
          ? t("users.birthdate.effects.payouts")
          : t("users.birthdate.effects.noPayouts", { age: payoutAge }),
      );
    lines.push(t("users.birthdate.effects.settings"));
  }
  return (
    <ul
      data-testid="birthdate-effects"
      className={
        tooYoung && !nothingChanges
          ? "rounded-xl bg-sun px-3 py-2 text-sm font-bold text-[#17122b]"
          : "text-sm text-ink-soft"
      }
    >
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

/** Corrects the account's date of birth; says what the new age changes before it can be saved. */
export function BirthdateDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation(["admin", "common"]);
  const errorWords = useErrorWords();
  const form = useAppForm({
    defaultValues: { birthdate: account.birthdate, note: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await userAdminClient().setUserBirthdate({
          userId: account.user?.id,
          birthdate: value.birthdate,
          note: value.note.trim(),
        });
        toast.success(t("admin:users.toast.birthdateChanged"));
        onOpenChange(false);
        onDone(response.user);
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { NOTE_INVALID: "note", BIRTHDATE_INVALID: "birthdate" },
          "admin",
        );
      }
    },
  });
  const birthdate = useStore(form.store, (state) => state.values.birthdate);
  const today = new Date();
  // A year still being typed, or a day to come, is no birthdate.
  const changed =
    birthdate >= "1900-01-01" && birthdate <= isoDate(today) && birthdate !== account.birthdate;
  const userId = account.user?.id ?? "";
  const preview = useQuery({
    queryKey: ["admin", "birthdate-preview", userId, birthdate],
    queryFn: ({ signal }) =>
      userAdminClient().previewUserBirthdate({ userId, birthdate }, { signal }),
    enabled: open && changed,
    // What was read is what is confirmed: asked again each time the dialog opens.
    gcTime: 0,
  });
  const effects = changed ? preview.data : undefined;
  // An answer about the date itself is the form's to say; anything else is asked again.
  const refused = errorReason(preview.error) === "BIRTHDATE_INVALID";

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("admin:users.birthdate.title", { handle })}
        description={t("admin:users.birthdate.description")}
        submitLabel={t("admin:users.birthdate.confirm")}
        submitProps={{ disabled: !effects }}
        danger={effects?.tooYoung}
      >
        <form.AppField name="birthdate" validators={{ onChange: v.string() }}>
          {(field) => (
            <field.TextField
              namespace="admin"
              label={t("admin:users.facts.birthdate")}
              type="date"
              max={isoDate(today)}
            />
          )}
        </form.AppField>

        <form.AppField
          name="note"
          validators={{ onChange: staffNoteRule(t("admin:users.birthdate.noteMissing")) }}
        >
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("admin:users.birthdate.note")}
              hint={t("admin:users.birthdate.noteHint")}
              maxLength={STAFF_NOTE_MAX}
            />
          )}
        </form.AppField>
        {/* The answer comes later than the date is typed: under the fields, in room of its own, so that
            nothing moves with it. */}
        <div className="min-h-36">
          {effects && <CorrectionEffects effects={effects} />}
          {changed && !refused && preview.isLoadingError && (
            <NotRead compact query={preview} namespace="admin" />
          )}
        </div>
        <FormError
          error={
            changed && refused
              ? errorWords.message(preview.error, { namespace: "admin" })
              : undefined
          }
        />
      </FormDialog>
    </form.AppForm>
  );
}

/** Replaces the account's roles: the switches show the complete new set. */
export function RolesDialog({ account, open, onOpenChange, onDone }: DialogProps) {
  const handle = useHandle(account);
  const { t } = useTranslation(["admin", "common"]);
  const form = useAppForm({
    defaultValues: { roles: account.roles, note: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await userAdminClient().setUserRoles({
          userId: account.user?.id,
          roles: value.roles,
          note: value.note.trim(),
        });
        toast.success(t("admin:users.toast.rolesChanged"));
        onOpenChange(false);
        onDone(response.user);
      } catch (error) {
        showRefusal(formApi, error, { NOTE_INVALID: "note" }, "admin");
      }
    },
  });
  const roles = useStore(form.store, (state) => state.values.roles);
  const removed = account.roles.filter((role) => !roles.includes(role));
  const changed = removed.length > 0 || roles.some((role) => !account.roles.includes(role));

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("admin:users.roles.title", { handle })}
        description={t("admin:users.roles.description")}
        submitLabel={t("admin:users.roles.confirm")}
        submitProps={{ disabled: !changed }}
        formClassName="flex flex-col gap-3"
      >
        <div className="-mx-3">
          <form.AppField name="roles">
            {(field) => (
              <field.Control>
                {(value: string[], change) => (
                  <>
                    {STAFF_ROLES.map((role) => (
                      <SwitchRow
                        key={role}
                        label={t(`admin:${roleKey(role)}`)}
                        hint={t(`admin:users.roles.hints.${role}`)}
                        checked={value.includes(role)}
                        onChange={(checked) => {
                          const others = value.filter((held) => held !== role);
                          change(checked ? [...others, role] : others);
                        }}
                      />
                    ))}
                  </>
                )}
              </field.Control>
            )}
          </form.AppField>
        </div>
        {removed.length > 0 && (
          <p className="rounded-xl bg-sun px-3 py-2 text-sm font-bold text-[#17122b]">
            {t("admin:users.roles.removalNotice")}
          </p>
        )}
        <form.AppField name="note" validators={{ onChange: staffNoteRule() }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("admin:common.note")}
              hint={t("admin:common.noteHint")}
              maxLength={STAFF_NOTE_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
