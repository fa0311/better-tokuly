import type { common } from "@tokuly/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { StampImage } from "./stamp-image";

/**
 * A stamp somebody sent, in any room: a tap opens it (`StampSheet`), where it and its pack can be
 * had too. One that is gone is its empty frame, with nothing to open.
 */
export function SentStamp({
  stamp,
  size,
  onOpen,
  className,
}: {
  stamp: common.StampRef;
  size: number;
  onOpen(stampId: string): void;
  className?: string;
}) {
  const { t } = useTranslation("stamps");
  if (!stamp.imageUrl && !stamp.animationUrl)
    return <StampImage stamp={stamp} size={size} className={className} />;
  return (
    <button
      type="button"
      aria-label={t("stamp.open", { name: stamp.name })}
      onClick={() => onOpen(stamp.id)}
      className={cn("block rounded-2xl transition-transform active:scale-95", className)}
    >
      <StampImage stamp={stamp} size={size} />
    </button>
  );
}
