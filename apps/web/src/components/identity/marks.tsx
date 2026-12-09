import { BadgeCheck, Bot } from "lucide-react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * The verified mark: one icon, one label, wherever a verified person's or channel's name is
 * shown (`UserName` draws it). Other meanings (an official stamp pack, a verified profile link)
 * use another mark.
 */
export function VerifiedMark({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  return (
    <BadgeCheck
      className={cn("size-4 shrink-0 text-brand", className)}
      role="img"
      aria-label={t("identity.verified")}
      data-testid="verified-mark"
    />
  );
}

/** The mark after the name of a bot account (`UserName` draws it). */
export function BotMark({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-0.5 rounded-full border-2 border-ink bg-sky px-1.5 text-[0.65rem] leading-none font-black text-[#17122b]",
        className,
      )}
      data-testid="bot-badge"
    >
      <Bot className="size-3" aria-hidden />
      {t("identity.bot")}
    </span>
  );
}
