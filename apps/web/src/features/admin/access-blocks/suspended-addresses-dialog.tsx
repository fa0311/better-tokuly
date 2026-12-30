import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import { useEffect } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { accessBlockClient } from "../api";
import { formatDateTime } from "../format";
import { DurationSelect } from "../ui/duration";
import { ToneChip } from "../ui/tone";
import { CoversSignInSwitch, DEFAULT_BLOCK_SECONDS, RiskNotice, useBlockLabels } from "./parts";

/**
 * The step after a suspension: block the addresses the account signed in from,
 * for a time. Nothing about them is asked before the moderator wants to see
 * them, since every look is on record.
 */
export function SuspendedAddressesDialog({
  userId,
  handle,
  open,
  onOpenChange,
}: {
  userId: string;
  handle: string;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("admin");
  // A look, not a query: a re-read by itself would be another entry in the audit log.
  const look = useMutation({
    mutationFn: () => accessBlockClient().listSuspendedUserAddresses({ userId }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });
  const { reset } = look;
  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  if (look.data)
    return (
      <ChooseAddresses
        userId={userId}
        handle={handle}
        found={look.data}
        open={open}
        onOpenChange={onOpenChange}
      />
    );
  return (
    // Sends by itself: what it asks for takes its place in the same dialog; busy till then, and a refusal leaves it.
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("accessBlocks.offer.title", { handle })}
      description={t("accessBlocks.offer.description")}
      cancelLabel={t("accessBlocks.offer.skip")}
      confirmLabel={t("accessBlocks.offer.look")}
      loading={look.isPending}
      onConfirm={() => look.mutate()}
    >
      <p className="text-sm text-ink-soft">{t("accessBlocks.offer.recorded")}</p>
    </ConfirmDialog>
  );
}

function ChooseAddresses({
  userId,
  handle,
  found,
  open,
  onOpenChange,
}: {
  userId: string;
  handle: string;
  found: admin.ListSuspendedUserAddressesResponse;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t, i18n } = useTranslation("admin");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      // Chosen from the start: what nobody else uses. A shared address takes a decision.
      chosen: found.addresses
        .filter((entry) => !entry.blocked && entry.risks.length === 0 && entry.otherAccounts === 0)
        .map((entry) => entry.address),
      coversSignIn: false,
      seconds: DEFAULT_BLOCK_SECONDS,
      /** What is risky among them was named: the next press says yes to it. */
      warned: false,
    },
    onSubmit: async ({ value, formApi }) => {
      const risky = riskyOf(value.chosen);
      if (risky.length > 0 && !value.warned) return formApi.setFieldValue("warned", true);
      try {
        const response = await accessBlockClient().blockSuspendedUserAddresses({
          userId,
          addresses: value.chosen,
          coversSignIn: value.coversSignIn,
          durationSeconds: BigInt(value.seconds),
          confirmed: risky.flatMap((entry) => entry.risks),
        });
        toast.success(t("accessBlocks.toast.addresses", { count: response.blocks.length }));
        onOpenChange(false);
        void queryClient.invalidateQueries({ queryKey: ["admin"] });
      } catch (error) {
        showRefusal(formApi, error, {}, "admin");
      }
    },
  });
  const riskyOf = (chosen: string[]) =>
    found.addresses
      .filter((entry) => entry.risks.length > 0 && chosen.includes(entry.address))
      .map((entry) => ({ target: entry.address, risks: entry.risks }));
  const { chosen, warned } = useStore(form.store, (state) => state.values);
  const labels = useBlockLabels();
  const toggle = (address: string) => {
    form.setFieldValue("warned", false);
    form.setFieldValue("chosen", (current) =>
      current.includes(address)
        ? current.filter((held) => held !== address)
        : [...current, address],
    );
  };

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("accessBlocks.offer.title", { handle })}
        description={t("accessBlocks.offer.found", { count: found.days })}
        submitLabel={labels[warned ? 1 : 0]}
        submitProps={{ labels, disabled: chosen.length === 0 }}
        danger
      >
        {found.addresses.length === 0 ? (
          <p className="text-sm text-ink-soft">{t("accessBlocks.offer.empty")}</p>
        ) : (
          <>
            <ul
              aria-label={t("accessBlocks.offer.list")}
              className="flex flex-col divide-y divide-line rounded-2xl border-2 border-line"
            >
              {found.addresses.map((entry) => (
                <li key={entry.address}>
                  <label className="flex min-h-11 items-start gap-3 px-3 py-2.5 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-5 shrink-0 accent-brand"
                      checked={entry.blocked || chosen.includes(entry.address)}
                      disabled={entry.blocked}
                      onChange={() => toggle(entry.address)}
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <code className="font-mono font-bold [overflow-wrap:anywhere]">
                        {entry.address}
                      </code>
                      <span className="text-xs text-ink-soft">
                        {t("accessBlocks.offer.last", {
                          time: formatDateTime(i18n.language, entry.lastSignedInAt),
                        })}
                      </span>
                      <span className="flex flex-wrap gap-1.5">
                        <ToneChip tone={entry.otherAccounts > 0 ? "warn" : "neutral"}>
                          {entry.otherAccounts > 0
                            ? t("accessBlocks.offer.others", { count: entry.otherAccounts })
                            : t("accessBlocks.offer.noOthers")}
                        </ToneChip>
                        {entry.risks.includes(admin.AccessBlockRisk.OWN_ADDRESS) && (
                          <ToneChip tone="danger">{t("accessBlocks.offer.own")}</ToneChip>
                        )}
                        {entry.blocked && (
                          <ToneChip tone="info">{t("accessBlocks.offer.blocked")}</ToneChip>
                        )}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="text-xs text-ink-soft">{t("accessBlocks.offer.sharedHint")}</p>
            <form.AppField name="coversSignIn">
              {(field) => (
                <field.Control>
                  {(value: boolean, change) => (
                    <CoversSignInSwitch checked={value} onChange={change} />
                  )}
                </field.Control>
              )}
            </form.AppField>
            <form.AppField name="seconds">
              {(field) => (
                <field.Control>
                  {(value: number, change) => (
                    <DurationSelect
                      label={t("accessBlocks.fields.duration")}
                      value={value}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            {warned && <RiskNotice targets={riskyOf(chosen)} />}
          </>
        )}
      </FormDialog>
    </form.AppForm>
  );
}
