import { createLink } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ComponentPropsWithRef } from "react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * The quiet way on from a part of a page: to all of what it shows the first of, or, with words of its own, to the
 * page it belongs to. Beside a `Heading` it is its `action`; else it stands under the part. It takes the room of
 * its words and is 44 px high to the finger, so it makes no heading taller.
 *
 *   <Heading action={<SeeAll to="/wallet/history" />}>
 */
export const SeeAll = createLink(function SeeAllAnchor({
  children,
  className,
  ...props
}: ComponentPropsWithRef<"a">) {
  const { t } = useTranslation("common");
  return (
    <a
      {...props}
      className={cn(
        "relative inline-flex shrink-0 items-center gap-0.5 text-sm font-bold text-brand after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 hover:underline",
        className,
      )}
    >
      {children ?? t("seeAll")}
      <ChevronRight className="size-4 shrink-0" aria-hidden />
    </a>
  );
});
