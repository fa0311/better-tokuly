import { Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import type { MenuAction } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import { MoreButton } from "./more-button";

/** Only rows that offer something need the menu, and rows stand in the layout: it comes after them. */
const RowMenu = onDemand(() => import("./menu").then((module) => module.MenuAt));

/**
 * What can be done to what a row is about, behind the one ⋯ at its very end; nothing when empty.
 * The ⋯ is the same element before and after the menu's code is there: a press that the code arrives
 * under is still a press, and the focus stays.
 */
export function RowMore({ name, menu }: { name: string; menu: MenuAction[] | undefined }) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [entry, setEntry] = useState<"first" | "last">();
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  if (!menu?.length) return null;
  const openAt = (at?: "first" | "last") => {
    setEntry(at);
    setOpen(true);
  };
  return (
    <>
      <MoreButton
        ref={setButton}
        aria-label={t("people.menu", { name })}
        aria-haspopup="menu"
        aria-expanded={open}
        data-popup-open={open ? "" : undefined}
        // A press of Enter or the space bar is a click of no mouse.
        onClick={({ detail }) => openAt(detail === 0 ? "first" : undefined)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          openAt(event.key === "ArrowDown" ? "first" : "last");
        }}
      />
      <Suspense>
        <RowMenu
          open={open}
          onOpenChange={setOpen}
          anchor={button}
          entry={entry}
          title={name}
          actions={menu}
        />
      </Suspense>
    </>
  );
}
