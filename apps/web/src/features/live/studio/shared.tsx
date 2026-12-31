import { live } from "@tokuly/api";
import { maskSecret, maskUrl } from "@tokuly/core/live";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Heading } from "#/components/ui/block";
import { Chip } from "#/components/ui/card";
import { copyAndSay } from "#/lib/clipboard";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

const { StreamStatus } = live;

/** A titled block of a studio page. */
export function Section({
  title,
  lead,
  actions,
  children,
  className,
}: {
  title: string;
  lead?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("sticker rounded-card bg-surface p-4 sm:p-5", className)}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Heading>{title}</Heading>
          {lead && <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{lead}</p>}
        </div>
        {actions}
      </div>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** Where a stream is in its life, spelled out; the colour only backs it up. */
export function StatusChip({
  status,
  encoderConnected,
  className,
}: {
  status: live.StreamStatus;
  encoderConnected?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("live");
  const [key, tone] =
    status === StreamStatus.LIVE
      ? (["live", "live"] as const)
      : status === StreamStatus.ENDED
        ? (["ended", "gray"] as const)
        : encoderConnected
          ? (["preview", "sun"] as const)
          : (["upcoming", "brandSoft"] as const);
  return (
    <Chip tone={tone} className={className} data-testid="stream-status" data-status={key}>
      {t(`status.${key}`)}
    </Chip>
  );
}

/**
 * A secret the owner may look at: masked until they ask, copied without being
 * shown, and never written anywhere but this field.
 */
export function SecretField({
  label,
  value,
  kind = "secret",
  hint,
}: {
  label: string;
  value: string;
  /** A URL keeps its host readable while masked. */
  kind?: "secret" | "url";
  hint?: string;
}) {
  const { t } = useTranslation("live");
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!(await copyAndSay(value, "live:secret.copied", { label }))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="flex flex-col gap-1.5" data-testid="secret-field">
      <span className="px-1 text-sm font-bold text-ink-soft">{label}</span>
      <div className="flex items-center gap-1 rounded-control border-2 border-line bg-surface-2 py-1 pr-1 pl-3">
        <code
          className="min-w-0 flex-1 truncate font-mono text-sm select-all"
          data-testid="secret-value"
          data-shown={shown}
        >
          {shown ? value : kind === "url" ? maskUrl(value) : maskSecret(value)}
        </code>
        <button
          type="button"
          aria-pressed={shown}
          aria-label={t(shown ? "secret.hide" : "secret.show", { label })}
          onClick={() => setShown(!shown)}
          className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink"
        >
          {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
        <button
          type="button"
          aria-label={t("secret.copy", { label })}
          onClick={() => void copy()}
          className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink"
        >
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </button>
      </div>
      {hint && <p className="px-1 text-xs text-ink-faint">{hint}</p>}
    </div>
  );
}

/** A plain value with a copy button (addresses that are no secret). */
export function CopyField({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation("live");
  return (
    <div className="flex flex-col gap-1.5">
      <span className="px-1 text-sm font-bold text-ink-soft">{label}</span>
      <div className="flex items-center gap-1 rounded-control border-2 border-line bg-surface-2 py-1 pr-1 pl-3">
        <code className="min-w-0 flex-1 truncate font-mono text-sm select-all">{value}</code>
        <button
          type="button"
          aria-label={t("secret.copy", { label })}
          onClick={() => void copyAndSay(value, "live:secret.copied", { label })}
          className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink"
        >
          <Copy className="size-4" />
        </button>
      </div>
    </div>
  );
}
