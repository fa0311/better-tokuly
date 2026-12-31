import { Link } from "@tanstack/react-router";
import type { NumberKind } from "@tokuly/core/video/numbers";
import { Plus } from "lucide-react";
import { buttonLook } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";

/** A page of the studio that needs a channel, for someone without one: where to make it. */
export function NoChannel({
  to,
  resume,
}: {
  /** What the channel is needed for. */
  to: NumberKind | "numbers";
  /** The page that goes on once the channel is there, with what it was given. */
  resume?: { resume: string } & Record<string, unknown>;
}) {
  const { t } = useTranslation("video");
  return (
    <EmptyState
      emoji="📡"
      title={t("studio.noChannel.title")}
      body={t(`studio.noChannel.${to}`)}
      action={
        <Link
          to="/studio/channels/new"
          search={resume as never}
          className={buttonLook()}
        >
          <Plus className="size-4" />
          {t("studio.welcome.action")}
        </Link>
      }
    />
  );
}
