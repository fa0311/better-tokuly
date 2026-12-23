import { useMutation, useQueryClient } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog } from "#/components/ui/dialog";
import { TextArea, TextField } from "#/components/ui/field";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { accessBlockClient } from "../api";
import { REASON_MAX } from "../ui/action-dialog";
import { DurationSelect } from "../ui/duration";
import { BlockFooter, CoversSignInSwitch, DEFAULT_BLOCK_SECONDS, RiskNotice } from "./parts";

const RISK_KEYS: Partial<Record<admin.AccessBlockRisk, string>> = {
  [admin.AccessBlockRisk.OWN_ADDRESS]: "accessBlocks.risks.ownAddress",
  [admin.AccessBlockRisk.OWN_MAIL_DOMAIN]: "accessBlocks.risks.ownMailDomain",
  [admin.AccessBlockRisk.SERVER_DOMAIN]: "accessBlocks.risks.serverDomain",
};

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
  const [target, setTarget] = useState("");
  const [coversSignIn, setCoversSignIn] = useState(false);
  const [seconds, setSeconds] = useState(DEFAULT_BLOCK_SECONDS);
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState({ target: false, reason: false });
  const [asked, setAsked] = useState<{ target: string; risks: admin.AccessBlockRisk[] }>();

  // Every opening starts from empty fields.
  useEffect(() => {
    if (!open) return;
    setTarget("");
    setCoversSignIn(false);
    setSeconds(DEFAULT_BLOCK_SECONDS);
    setReason("");
    setMissing({ target: false, reason: false });
    setAsked(undefined);
  }, [open]);

  const create = useMutation({
    mutationFn: () =>
      accessBlockClient().createAccessBlock({
        target: target.trim(),
        coversSignIn,
        reason: reason.trim(),
        durationSeconds: BigInt(seconds),
        confirmed: asked?.risks ?? [],
      }),
    onSuccess: (response) => {
      if (!response.block) {
        setAsked({ target: response.target, risks: response.needsConfirmation });
        return;
      }
      toast.success(t("accessBlocks.toast.created", { target: response.target }));
      onOpenChange(false);
      return queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });

  const submit = () => {
    const nothing = { target: !target.trim(), reason: !reason.trim() };
    setMissing(nothing);
    if (!nothing.target && !nothing.reason) create.mutate();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      dismissible={!create.isPending}
      title={t("accessBlocks.create.title")}
      description={t("accessBlocks.create.description")}
      footer={
        <BlockFooter
          warned={asked !== undefined}
          loading={create.isPending}
          onCancel={() => onOpenChange(false)}
          onBlock={submit}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <TextField
          label={t("accessBlocks.fields.target")}
          hint={t("accessBlocks.fields.targetHint")}
          error={missing.target ? t("errors:BLOCK_TARGET_INVALID") : undefined}
          placeholder="203.0.113.7 / 2001:db8::/48 / example.com"
          value={target}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          maxLength={253}
          onChange={(event) => {
            setTarget(event.target.value);
            setMissing((current) => ({ ...current, target: false }));
            // A yes is to one target, not to what is typed next.
            setAsked(undefined);
          }}
        />
        <CoversSignInSwitch checked={coversSignIn} onChange={setCoversSignIn} />
        <DurationSelect
          label={t("accessBlocks.fields.duration")}
          endless={t("accessBlocks.untilLifted")}
          value={seconds}
          onChange={setSeconds}
        />
        <TextArea
          label={t("common.reasonShort")}
          hint={t("accessBlocks.fields.reasonHint")}
          error={missing.reason ? t("errors:REASON_REQUIRED") : undefined}
          value={reason}
          maxLength={REASON_MAX}
          onChange={(event) => {
            setReason(event.target.value);
            setMissing((current) => ({ ...current, reason: false }));
          }}
        />
        {/* Last, right above the button it is about: it pushes nothing down. */}
        {asked && (
          <RiskNotice>
            {asked.risks.map((risk) => (
              <p key={risk}>
                {t(RISK_KEYS[risk] ?? "accessBlocks.risks.other", { target: asked.target })}
              </p>
            ))}
          </RiskNotice>
        )}
      </div>
    </Dialog>
  );
}
