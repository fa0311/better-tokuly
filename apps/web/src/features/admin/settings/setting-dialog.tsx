import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { admin, errorReason, isApiError } from "@tokuly/api";
import { toast } from "sonner";
import * as v from "valibot";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Dialog } from "#/components/ui/dialog";
import { refuseField, savedWhole, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { serverSettingsClient } from "../api";
import { formatDateTime } from "../format";
import { RowsSkeleton } from "../ui/states";
import { processNames, settingsKey, valueText } from "./labels";

/** The text the server says is wrong with a value, under the localized reason. */
function errorText(error: unknown): string {
  const message = errorMessage(error, { namespace: "admin" });
  if (errorReason(error) === "SETTING_INVALID" && isApiError(error) && error.rawMessage)
    return `${message}: ${error.rawMessage}`;
  return message;
}

/**
 * Changes one setting, or takes the console's value away again. Mount it
 * anew for every opening so it starts from the setting as listed.
 */
export function SettingDialog({
  setting,
  open,
  onOpenChange,
}: {
  setting: admin.ServerSetting;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("admin");
  const queryClient = useQueryClient();
  const send = async (value: string, reset: boolean) => {
    const { setting: saved } = await serverSettingsClient().updateServerSetting({
      section: setting.section,
      key: setting.key,
      value,
      reset,
    });
    toast.success(
      reset
        ? t("settings.resetDone")
        : saved?.restartPending
          ? t("settings.savedRestart")
          : t("settings.saved"),
    );
    void queryClient.invalidateQueries({ queryKey: settingsKey });
  };
  const refused = (error: unknown) => refuseField(form, "value", errorText(error));
  const form = useAppForm({
    defaultValues: {
      value: setting.secret
        ? ""
        : (setting.consoleValue ?? setting.value ?? setting.defaultValue ?? ""),
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await send(value.value, false);
        if (savedWhole(formApi, value)) onOpenChange(false);
      } catch (error) {
        refused(error);
      }
    },
  });
  const reset = useMutation({
    mutationFn: () => send(form.state.values.value, true),
    onSuccess: () => onOpenChange(false),
    onError: refused,
  });

  const label = setting.secret ? t("settings.newSecret") : t("settings.newValue");
  const numeric =
    setting.kind === admin.ServerSettingKind.INTEGER ||
    setting.kind === admin.ServerSettingKind.NUMBER;
  const saved = setting.consoleValue !== undefined || setting.consoleSecretSet;

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("settings.editTitle", { key: `${setting.section}.${setting.key}` })}
        description={setting.description}
        submitLabel={t("settings.save")}
        submitProps={{ disabled: reset.isPending }}
        cancelLabel={false}
        aside={
          saved && {
            label: t("settings.reset"),
            loading: reset.isPending,
            onClick: () => reset.mutate(),
          }
        }
        formClassName="flex flex-col gap-3"
      >
        {/* What a value may be only the server knows: its word goes under the field. */}
        <form.AppField name="value" validators={{ onChange: v.string() }}>
          {(field) =>
            setting.kind === admin.ServerSettingKind.BOOL ? (
              <div>
                <SwitchRow
                  label={setting.key}
                  checked={field.state.value === "true"}
                  onChange={(on) => field.handleChange(String(on))}
                />
                <field.Errors namespace="admin" />
              </div>
            ) : setting.choices.length > 0 ? (
              <div>
                <SelectField
                  label={label}
                  value={field.state.value}
                  onChange={field.handleChange}
                  options={setting.choices.map((choice) => ({ value: choice, label: choice }))}
                />
                <field.Errors namespace="admin" />
              </div>
            ) : setting.kind === admin.ServerSettingKind.LIST ? (
              <field.TextArea namespace="admin" label={label} hint={t("settings.listHint")} />
            ) : (
              <field.TextField
                kind={setting.secret ? "secret" : numeric ? "decimal" : "verbatim"}
                namespace="admin"
                label={label}
                autoComplete="off"
                hint={
                  setting.secret
                    ? t("settings.secretHint")
                    : numeric
                      ? t("settings.numberHint")
                      : undefined
                }
              />
            )
          }
        </form.AppField>
        <p className="text-xs text-ink-soft">
          {setting.live
            ? t("settings.live")
            : t("settings.restart", { processes: processNames(setting) })}
          {!setting.secret &&
            ` · ${t("settings.defaultValue")}: ${valueText(setting, setting.defaultValue, t)}`}
        </p>
      </FormDialog>
    </form.AppForm>
  );
}

/** What the console changed about one setting, newest first. */
export function SettingHistoryDialog({
  setting,
  open,
  onOpenChange,
}: {
  setting: admin.ServerSetting;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("admin");
  const changes = useQuery({
    queryKey: [...settingsKey, "changes", setting.section, setting.key],
    queryFn: () =>
      serverSettingsClient().listServerSettingChanges({
        section: setting.section,
        key: setting.key,
        page: { limit: 50 },
      }),
  });
  const shown = (value: string | undefined) =>
    value === undefined ? t("settings.historyNone") : valueText(setting, value, t);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("settings.historyTitle", { key: `${setting.section}.${setting.key}` })}
    >
      {notRead(changes) ? (
        <NotRead compact query={changes} namespace="admin" loading={<RowsSkeleton />} />
      ) : changes.data.changes.length === 0 ? (
        <p className="py-4 text-sm text-ink-soft">{t("settings.historyEmpty")}</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {changes.data.changes.map((change) => (
            <li
              key={change.id}
              className="flex items-start gap-3 rounded-2xl bg-surface-2 px-3 py-2 text-sm"
            >
              {change.actor && <Avatar user={change.actor} size="xs" />}
              <span className="min-w-0 flex-1">
                <span className="block font-mono font-bold [overflow-wrap:anywhere]">
                  {shown(change.oldValue)} → {shown(change.newValue)}
                </span>
                <span className="block text-xs text-ink-soft">
                  {change.actor &&
                    t("settings.historyBy", { name: nameOf({ user: change.actor }) })}
                  {" · "}
                  {formatDateTime(i18n.language, change.changedAt)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Dialog>
  );
}
