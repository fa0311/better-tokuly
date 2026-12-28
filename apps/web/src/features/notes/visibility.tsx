import { common } from "@tokuly/api";
import { audienceOption } from "@tokuly/core/notes";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** A small marker on notes that are not shared with everyone: an icon with the audience as its label. */
export function VisibilityMark({
  visibility,
  direct,
  className,
}: {
  visibility: common.Visibility;
  /** The note names people (a direct note). */
  direct?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("audience");
  if (visibility === common.Visibility.PUBLIC || visibility === common.Visibility.UNSPECIFIED)
    return null;
  const shown = audienceOption({ visibility, directUserIds: direct ? ["?"] : [] });
  const Icon = AUDIENCE_ICONS[shown.key];
  return (
    <span
      role="img"
      aria-label={t(`who.${shown.key}.label`)}
      title={t(`who.${shown.key}.label`)}
      className={cn(
        "inline-flex shrink-0",
        shown.key === "closeFriends" ? "text-success" : "text-ink-faint",
        className,
      )}
    >
      <Icon className={cn("size-3.5", shown.key === "closeFriends" && "fill-current")} />
    </span>
  );
}
