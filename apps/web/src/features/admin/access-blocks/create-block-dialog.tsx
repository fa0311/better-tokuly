import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { admin } from "@tokuly/api";
import {
  ACTION_REASON_MAX,
  actionReasonRule,
  BLOCK_TARGET_MAX,
  blockTargetRule,
} from "@tokuly/core/admin/rules";
import { shownName } from "@tokuly/core/hosts";
import { toast } from "sonner";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { useTranslation } from "#/lib/use-translation";
import { accessBlockClient } from "../api";
import { DurationSelect } from "../ui/duration";
import { CoversSignInSwitch, DEFAULT_BLOCK_SECONDS, RiskNotice, useBlockLabels } from "./parts";

/**
 * Blocks an address, a range or a mail domain. Where that would stop the
 * moderator or the server itself, the server makes nothing and names it; the
 * dialog says so and only a second press goes through.
 */
export function CreateBlockDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("admin");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      target: "",
      coversSignIn: false,
      seconds: DEFAULT_BLOCK_SECONDS,
      reason: "",
      /** What the server named: the next press says yes to it. */
      asked: undefined as { target: string; risks: admin.AccessBlockRisk[] } | undefined,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await accessBlockClient().createAccessBlock({
          target: value.target.trim(),
          coversSignIn: value.coversSignIn,
          reason: value.reason.trim(),
          durationSeconds: BigInt(value.seconds),
          confirmed: value.asked?.risks ?? [],
        });
        if (!response.block) {
          formApi.setFieldValue("asked", {
            target: response.target,
            risks: response.needsConfirmation,
          });
          return;
        }
        toast.success(t("accessBlocks.toast.created", { target: shownName(response.target) }));
        onOpenChange(false);
        void queryClient.invalidateQueries({ queryKey: ["admin"] });
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { REASON_REQUIRED: "reason", REASON_TOO_LONG: "reason", BLOCK_TARGET_INVALID: "target" },
          "admin",
        );
      }
    },
  });
  const asked = useStore(form.store, (state) => state.values.asked);
  const labels = useBlockLabels();

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("accessBlocks.create.title")}
        description={t("accessBlocks.create.description")}
        submitLabel={labels[asked ? 1 : 0]}
        submitProps={{ labels }}
        danger
      >
        <form.AppField
          name="target"
          validators={{ onChange: blockTargetRule }}
          // A yes is to one target, not to what is typed next.
          listeners={{ onChange: () => form.setFieldValue("asked", undefined) }}
        >
          {(field) => (
            <field.TextField
              namespace="admin"
              label={t("accessBlocks.fields.target")}
              hint={t("accessBlocks.fields.targetHint")}
              placeholder="203.0.113.7 / 2001:db8::/48 / example.com"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              maxLength={BLOCK_TARGET_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="coversSignIn">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => <CoversSignInSwitch checked={value} onChange={change} />}
            </field.Control>
          )}
        </form.AppField>
        <form.AppField name="seconds">
          {(field) => (
            <field.Control>
              {(value: number, change) => (
                <DurationSelect
                  label={t("accessBlocks.fields.duration")}
                  endless={t("accessBlocks.untilLifted")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <form.AppField name="reason" validators={{ onChange: actionReasonRule() }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("common.reasonShort")}
              hint={t("accessBlocks.fields.reasonHint")}
              maxLength={ACTION_REASON_MAX}
            />
          )}
        </form.AppField>

        {/* Last, right above the button it is about: it pushes nothing down. */}
        {asked && <RiskNotice targets={[asked]} />}
      </FormDialog>
    </form.AppForm>
  );
}
