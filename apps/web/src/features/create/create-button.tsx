import { Plus } from "lucide-react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { openCreate, useCreate } from "./store";

/**
 * The one create button of the app, part of the frame (`components/app-shell.tsx`): beside the
 * primary items on a phone, on top of the rail on a wide screen. The same on every page.
 */
export function CreateButton({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  const open = useCreate((state) => state.open);
  const label = t("actions.create");
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="menu"
      aria-expanded={open}
      data-popup-open={open ? "" : undefined}
      title={label}
      onClick={(event) => openCreate(event.currentTarget)}
      data-testid="create"
      className={cn(
        "pressable grid size-12 shrink-0 place-items-center bg-lime text-[#17122b]",
        className,
      )}
    >
      <Plus className="size-6" strokeWidth={3} />
    </button>
  );
}
