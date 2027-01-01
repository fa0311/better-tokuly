import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { CountBadge } from "#/components/ui/badge";
import { useTranslation } from "#/lib/use-translation";

/** The ways to what stands around the things a page of the studio lists (numbers, moderation), over the list. */
export function StudioTools({ children }: { children: ReactNode }) {
  const { t } = useTranslation("video");
  return (
    <nav className="mb-5 flex flex-wrap gap-2" aria-label={t("studio.shortcuts")}>
      {children}
    </nav>
  );
}

export function StudioTool({
  to,
  search,
  icon,
  label,
  badge = 0,
}: {
  to: string;
  search?: object;
  icon: ReactNode;
  label: string;
  /** How much waits there: on its corner, so that a count that comes later moves nothing. */
  badge?: number;
}) {
  return (
    <Link
      to={to}
      search={search as never}
      className="pressable sticker-sm relative flex h-11 shrink-0 items-center gap-2 rounded-full bg-surface px-4 text-sm font-black [&>svg]:size-4"
    >
      {icon}
      {label}
      <CountBadge count={badge} className="absolute -top-2 -right-1" />
    </Link>
  );
}
