import { ownAccount } from "@tokuly/core/hosts";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { copyAndSay } from "#/lib/clipboard";
import { useTranslation } from "#/lib/use-translation";

/** The account's own address on other servers, with a button that copies it. */
export function AddressRow({ address }: { address: string }) {
  const { t } = useTranslation("federation");
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!(await copyAndSay(address, "federation:address.copied"))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="flex items-center gap-3">
      <code className="min-w-0 flex-1 font-mono text-[15px] font-bold break-all">
        {ownAccount(address)}
      </code>
      <Button
        variant="secondary"
        size="sm"
        icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        onClick={copy}
      >
        {t("address.copy")}
      </Button>
    </div>
  );
}
