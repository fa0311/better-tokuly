import { createLink } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";
import { Button, type ButtonProps, buttonLook, ICON_ON_PHONE } from "#/components/ui/button";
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
  iconOnPhone,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className"> & Pick<ButtonProps, "iconOnPhone">) {
  return (
    <a {...props} className={cn(buttonLook({ size: "sm" }), iconOnPhone && ICON_ON_PHONE)}>
      <Plus className="size-4" />
      {iconOnPhone ? <span data-words="">{children}</span> : children}
    </a>
  );
});
