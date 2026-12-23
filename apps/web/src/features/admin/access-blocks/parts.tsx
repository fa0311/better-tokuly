import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";

/** How long a block lasts unless the moderator chooses otherwise. */
export const DEFAULT_BLOCK_SECONDS = 30 * 86_400;

/** Whether a block also stops signing in, with what that means for people who have an account. */
export function CoversSignInSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange(checked: boolean): void;
}) {
  const { t } = useTranslation("admin");
  return (
    <SwitchRow
      label={t("accessBlocks.fields.coversSignIn")}
      hint={t("accessBlocks.fields.coversSignInHint")}
      checked={checked}
      onChange={onChange}
    />
  );
}

/** What the block would do to the moderator or the server; read out as it appears. */
export function RiskNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-1 rounded-2xl border-2 border-danger p-3 text-sm font-bold"
    >
      {children}
    </div>
  );
}

/** Cancel and block. The second press, after a warning, says that it is one. */
export function BlockFooter({
  warned,
  loading,
  disabled,
  onCancel,
  onBlock,
}: {
  warned: boolean;
  loading: boolean;
  disabled?: boolean;
  onCancel(): void;
  onBlock(): void;
}) {
  const { t } = useTranslation(["admin", "common"]);
  const labels = [t("accessBlocks.create.confirm"), t("accessBlocks.create.confirmAnyway")];
  return (
    <>
      <Button variant="ghost" onClick={onCancel} disabled={loading}>
        {t("common:actions.cancel")}
      </Button>
      <Button
        variant="danger"
        labels={labels}
        loading={loading}
        disabled={disabled}
        onClick={onBlock}
      >
        {labels[warned ? 1 : 0]}
      </Button>
    </>
  );
}
