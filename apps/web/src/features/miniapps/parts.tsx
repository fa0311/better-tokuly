import type { common } from "@tokuly/api";
import { useNewest } from "#/components/identity";
import { Chip } from "#/components/ui/card";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { type dev, NS } from "./api";

/** A mini app's icon, or its initial on a tile. */
export function AppIcon({
  icon,
  name,
  className,
}: {
  icon?: common.Image;
  name: string;
  className?: string;
}) {
  const url =
    [...(icon?.variants ?? [])].sort((a, b) => a.size - b.size).find((v) => v.size >= 96)?.url ??
    icon?.url;
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink bg-sky font-black text-[#17122b]",
        className,
      )}
    >
      {url ? (
        <img src={url} alt="" className="size-full object-cover" draggable={false} />
      ) : (
        <span aria-hidden>{Array.from(name.trim() || "?")[0]?.toUpperCase()}</span>
      )}
    </span>
  );
}

/** The mark of a mini app for adults only. */
export function AdultsOnly({ className }: { className?: string }) {
  return <Chip className={cn("shrink-0 bg-danger text-white", className)}>18+</Chip>;
}

/** The mark of a scope over location, private messages, money or the account itself. */
export function Sensitive() {
  const { t } = useTranslation(NS);
  return <Chip className="shrink-0 bg-sun text-[#17122b]">{t("consent.sensitive")}</Chip>;
}

/**
 * The commands of a mini app. For whoever reviews it also where each leads, and which the approved copy (`before`)
 * does not have just so.
 */
export function CommandList({
  commands,
  review,
}: {
  commands: readonly dev.MiniAppCommand[];
  review?: { before?: readonly dev.MiniAppCommand[] };
}) {
  const { t } = useTranslation(NS);
  const isNew = ({ name, description, path }: dev.MiniAppCommand) =>
    review?.before &&
    !review.before.some(
      (one) => one.name === name && one.description === description && one.path === path,
    );
  return (
    <ul className="flex flex-col gap-1.5" data-testid="mini-app-commands">
      {commands.map((command) => (
        <li
          key={command.name}
          className="flex items-start justify-between gap-3 rounded-2xl bg-surface-2 px-3.5 py-2.5 text-sm"
        >
          <span className="min-w-0">
            <span className="block font-mono font-bold break-all">/{command.name}</span>
            <span className="block break-words text-ink-soft">
              <EmojiText text={command.description} />
            </span>
            {review && (
              <span className="block font-mono text-xs break-all text-ink-faint">
                {command.path}
              </span>
            )}
          </span>
          {isNew(command) && (
            <Chip className="shrink-0 bg-lime text-[#17122b]">{t("review.newScope")}</Chip>
          )}
        </li>
      ))}
    </ul>
  );
}

/** What a row of the store says of a mini app: its icon, its name, and what it is for or who made it. */
export function RowContent({ miniApp }: { miniApp: dev.MiniApp }) {
  const newest = useNewest();
  const { t } = useTranslation(NS);
  return (
    <>
      <AppIcon icon={miniApp.icon} name={miniApp.name} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 font-black">
          <span className="truncate">
            <EmojiText text={miniApp.name} />
          </span>
          {miniApp.adultsOnly && <AdultsOnly />}
        </span>
        <span className="block truncate text-xs text-ink-soft">
          {miniApp.description ? (
            <EmojiText text={miniApp.description} />
          ) : (
            t("byline", { handle: newest({ user: miniApp.developer }).user?.handle ?? "" })
          )}
        </span>
      </span>
    </>
  );
}
