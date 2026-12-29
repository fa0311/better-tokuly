import { Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import type { MenuAction } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import { MoreButton } from "./more-button";

/** Only rows that offer something need the menu, and rows stand in the layout: it comes after them. */
const RowMenu = onDemand(() => import("./row-menu").then((module) => module.RowMenu));

/** What can be done to what a row is about, behind the one ⋯ at its very end; nothing when empty. */
export function RowMore({ name, menu }: { name: string; menu: MenuAction[] | undefined }) {
  const { t } = useTranslation("common");
  const [asked, setAsked] = useState(false);
  if (!menu?.length) return null;
  const label = t("people.menu", { name });
  return (
    <Suspense fallback={<MoreButton aria-label={label} onClick={() => setAsked(true)} />}>
      <RowMenu name={name} label={label} actions={menu} asked={asked} />
    </Suspense>
  );
}
