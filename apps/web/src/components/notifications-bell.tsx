import { Link } from "@tanstack/react-router";
import { NOTIFICATIONS } from "@tokuly/core/navigation";
import { Bell } from "lucide-react";
import { CountBadge } from "#/components/ui/badge";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useBadge } from "#/stores/badges";

/**
 * The way in to the notifications on phones: a bell with its count in the header of the map
 * and of じぶん (wide screens have it in the rail). The notifications are no primary item.
 */
export function NotificationsBell({ className }: { className?: string }) {
  const { t } = useTranslation("common");
  const count = useBadge(NOTIFICATIONS.badge);
  return (
    <Link
      to="/notifications"
      aria-label={t("nav.notifications")}
      className={cn("relative grid size-11 shrink-0 place-items-center rounded-full", className)}
    >
      <Bell aria-hidden className="size-[22px]" />
      <CountBadge count={count} className="absolute top-0 right-0" />
    </Link>
  );
}
