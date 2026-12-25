import { useQueryClient } from "@tanstack/react-query";
import type { admin, common } from "@tokuly/api";
import { FLAG_DESCRIPTION_MAX, flagDescriptionRule, flagNameRule } from "@tokuly/core/admin/rules";
import { X } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { UserHandle, useNewest } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Slider } from "#/components/ui/slider";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { flagClient } from "../api";
import { UserPicker } from "../ui/user-picker";

/** A typed rollout as a whole number of percent; an emptied field counts as 0. */
const clampPercent = (value: number) =>
  Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0;

/** Creates a flag (`flag` unset) or edits one. Mount it fresh for every opening so it starts from the flag's current values. */
export function FlagDialog({
  flag,
  open,
  onOpenChange,
}: {
  flag?: admin.FeatureFlag;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const newest = useNewest();
  const { t } = useTranslation(["admin", "common"]);
  const queryClient = useQueryClient();
  const rolloutId = useId();
  const form = useAppForm({
    defaultValues: {
      name: flag?.name ?? "",
      description: flag?.description ?? "",
      enabled: flag?.enabled ?? false,
      rollout: flag?.rolloutPercent ?? 100,
      allowed: (flag?.allowUsers ?? []) as common.UserSummary[],
    },
    onSubmit: async ({ value, formApi }) => {
      const shared = {
        description: value.description.trim(),
        enabled: value.enabled,
        rolloutPercent: value.rollout,
      };
      const after = value.allowed.map((user) => user.id);
      try {
        if (flag) {
          const before = flag.allowUsers.map((user) => user.id);
          await flagClient().updateFlag({
            name: flag.name,
            ...shared,
            addAllowUserIds: after.filter((id) => !before.includes(id)),
            removeAllowUserIds: before.filter((id) => !after.includes(id)),
          });
        } else
          await flagClient().createFlag({
            name: value.name.trim(),
            ...shared,
            allowUserIds: after,
          });
        toast.success(t(flag ? "admin:flags.toast.updated" : "admin:flags.toast.created"));
        onOpenChange(false);
        void queryClient.invalidateQueries({ queryKey: ["admin"] });
      } catch (error) {
        showRefusal(
          formApi,
          error,
          {
            FLAG_NAME_INVALID: "name",
            FLAG_EXISTS: "name",
            FLAG_DESCRIPTION_TOO_LONG: "description",
          },
          "admin",
        );
      }
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={
          flag ? (
            <code className="font-mono text-lg break-all">{flag.name}</code>
          ) : (
            t("admin:flags.create.title")
          )
        }
        description={flag ? t("admin:flags.edit.description") : t("admin:flags.create.description")}
        submitLabel={flag ? t("common:actions.save") : t("admin:flags.create.confirm")}
      >
        {!flag && (
          <form.AppField name="name" validators={{ onChange: flagNameRule }}>
            {(field) => (
              <field.TextField
                namespace="admin"
                label={t("admin:flags.fields.name")}
                hint={t("admin:flags.fields.nameHint")}
                maxLength={64}
                placeholder="new_map_pins"
                autoCapitalize="none"
                spellCheck={false}
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="description" validators={{ onChange: flagDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("admin:flags.fields.description")}
              maxLength={FLAG_DESCRIPTION_MAX}
            />
          )}
        </form.AppField>

        <div className="-mx-3">
          <form.AppField name="enabled">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    label={t("admin:flags.fields.enabled")}
                    hint={t("admin:flags.fields.enabledHint")}
                    checked={value}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </div>
        <form.AppField name="rollout">
          {(field) => (
            <field.Control>
              {(value: number, change) => (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-3 px-1">
                    <label htmlFor={rolloutId} className="text-sm font-bold text-ink-soft">
                      {t("admin:flags.fields.rollout")}
                    </label>
                    <input
                      id={rolloutId}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100}
                      value={value}
                      onChange={(event) => change(clampPercent(event.target.valueAsNumber))}
                      className="h-10 w-20 rounded-control border-2 border-line bg-surface px-3 text-right font-black tabular-nums focus:border-brand focus:outline-none"
                    />
                  </div>
                  <Slider
                    label={t("admin:flags.fields.rollout")}
                    valueText={`${value}%`}
                    value={value}
                    onChange={change}
                  />
                  <p className="px-1 text-xs text-ink-faint">
                    {t("admin:flags.fields.rolloutHint")}
                  </p>
                </div>
              )}
            </field.Control>
          )}
        </form.AppField>
        <form.AppField name="allowed">
          {(field) => (
            <field.Control>
              {(allowed: common.UserSummary[], change) => (
                <div className="flex flex-col gap-2">
                  <p className="px-1 text-sm font-bold text-ink-soft">
                    {t("admin:flags.fields.allowList", { count: allowed.length })}
                  </p>
                  {allowed.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5">
                      {allowed.map((user) => (
                        <li
                          key={user.id}
                          className="flex h-8 items-center gap-1.5 rounded-full bg-surface-2 pr-1 pl-1.5 text-sm font-bold"
                        >
                          <Avatar user={user} size="xs" />
                          <UserHandle user={user} className="max-w-32" />
                          <button
                            type="button"
                            aria-label={t("admin:flags.fields.allowRemove", {
                              handle: newest({ user }).user?.handle ?? "",
                            })}
                            onClick={() => change(allowed.filter((held) => held.id !== user.id))}
                            className="grid size-6 place-items-center rounded-full hover:bg-surface-3"
                          >
                            <X className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <UserPicker
                    label={t("admin:flags.fields.allowAdd")}
                    placeholder={t("admin:flags.fields.allowAdd")}
                    excludeIds={allowed.map((user) => user.id)}
                    onPick={(account) => {
                      const user = account.user;
                      if (user) change([...allowed, user]);
                    }}
                  />
                  <p className="px-1 text-xs text-ink-faint">{t("admin:flags.fields.allowHint")}</p>
                </div>
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
