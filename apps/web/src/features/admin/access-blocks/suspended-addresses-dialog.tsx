import { useMutation, useQueryClient } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { accessBlockClient } from "../api";
import { formatDateTime } from "../format";
import { DurationSelect } from "../ui/duration";
import { ToneChip } from "../ui/tone";
import { BlockFooter, CoversSignInSwitch, DEFAULT_BLOCK_SECONDS, RiskNotice } from "./parts";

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
  const { t } = useTranslation("admin");
  const queryClient = useQueryClient();
  // Chosen from the start: what nobody else uses. A shared address takes a decision.
  const [chosen, setChosen] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        found.addresses
          .filter(
            (entry) => !entry.blocked && entry.risks.length === 0 && entry.otherAccounts === 0,
          )
          .map((entry) => entry.address),
      ),
  );
  const [coversSignIn, setCoversSignIn] = useState(false);
  const [seconds, setSeconds] = useState(DEFAULT_BLOCK_SECONDS);
  const [warned, setWarned] = useState(false);
  const risky = found.addresses
    .filter((entry) => entry.risks.length > 0 && chosen.has(entry.address))
    .map((entry) => ({ target: entry.address, risks: entry.risks }));

  const block = useMutation({
    mutationFn: () =>
      accessBlockClient().blockSuspendedUserAddresses({
        userId,
        addresses: [...chosen],
        coversSignIn,
        durationSeconds: BigInt(seconds),
        confirmed: warned ? risky.flatMap((entry) => entry.risks) : [],
      }),
    onSuccess: (response) => {
      toast.success(t("accessBlocks.toast.addresses", { count: response.blocks.length }));
      onOpenChange(false);
      return queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });

  const toggle = (address: string) => {
    setWarned(false);
    setChosen((current) => {
      const next = new Set(current);
      if (!next.delete(address)) next.add(address);
      return next;
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!block.isPending}
      title={t("accessBlocks.offer.title", { handle })}
      description={t("accessBlocks.offer.found", { count: found.days })}
      footer={
        <BlockFooter
          warned={warned}
          loading={block.isPending}
          disabled={chosen.size === 0}
          onCancel={() => onOpenChange(false)}
          onBlock={() => (risky.length > 0 && !warned ? setWarned(true) : block.mutate())}
        />
      }
    >
      <div className="flex flex-col gap-4">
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
                      checked={entry.blocked || chosen.has(entry.address)}
                      disabled={entry.blocked}
                      onChange={() => toggle(entry.address)}
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <code className="font-mono font-bold [overflow-wrap:anywhere]">
                        {entry.address}
                      </code>
                      <span className="text-xs text-ink-soft">
                        {t("accessBlocks.offer.last", {
                          time: formatDateTime(entry.lastSignedInAt),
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
            <CoversSignInSwitch checked={coversSignIn} onChange={setCoversSignIn} />
            <DurationSelect
              label={t("accessBlocks.fields.duration")}
              value={seconds}
              onChange={setSeconds}
            />
            {warned && <RiskNotice targets={risky} />}
          </>
        )}
      </div>
    </Dialog>
  );
}
