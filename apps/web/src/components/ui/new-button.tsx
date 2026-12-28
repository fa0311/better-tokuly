import { createLink } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import { Button, type ButtonProps, buttonLook } from "#/components/ui/button";
import { cn } from "#/lib/cn";

type Look = "className" | "variant" | "size" | "block" | "icon" | "trailing" | "labels";

/**
 * The button that makes a new one of what the page lists. It is in the page's header (`actions`),
 * on every page with one, and looks the same there; the app has the same component.
 */
export function NewButton(props: Omit<ButtonProps, Look>) {
  return <Button {...props} size="sm" icon={<Plus className="size-4" />} />;
}

/** A `NewButton` whose form is a page of its own. */
export const NewLink = createLink(function NewAnchor({
  children,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className">) {
  return (
    <a {...props} className={cn(buttonLook({ size: "sm" }))}>
      <Plus className="size-4" />
      {children}
    </a>
  );
});
