import { createLink } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import { Button, type ButtonProps, buttonLook, GIVES_WORDS } from "#/components/ui/button";
import { cn } from "#/lib/cn";

type Look =
  "className" | "variant" | "size" | "block" | "icon" | "trailing" | "labels" | "givesWords";

/**
 * The button that makes a new one of what the page lists. It is in the page's header (`actions`),
 * on every page with one, and looks the same there; the app has the same component. Where its words would
 * leave the title too little room, its icon stands alone.
 */
export function NewButton(props: Omit<ButtonProps, Look>) {
  return <Button {...props} givesWords size="sm" icon={<Plus className="size-4" />} />;
}

/** A `NewButton` whose form is a page of its own. */
export const NewLink = createLink(function NewAnchor({
  children,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className">) {
  return (
    <a {...props} className={cn(buttonLook({ size: "sm" }), GIVES_WORDS)}>
      <Plus className="size-4" />
      <span data-words="">{children}</span>
    </a>
  );
});
