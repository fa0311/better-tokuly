import { createLink } from "@tanstack/react-router";
import type { ComponentPropsWithRef } from "react";

/**
 * A link that is marked as the page on screen when `current` says so, and never else. The router's
 * `Link` marks every link whose address the page's own begins with, over any `aria-current` it is
 * given: `/notes` on `/notes/channels`, `/map` with the layer of あしあと on. For a row where one of
 * several is open.
 */
export const CurrentLink = createLink(function CurrentAnchor({
  current,
  disabled: _,
  ...props
}: ComponentPropsWithRef<"a"> & { current: boolean; disabled?: boolean }) {
  return <a {...props} aria-current={current ? "page" : undefined} />;
});
