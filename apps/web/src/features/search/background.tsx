import { Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { useHotkeys, withModifier } from "#/lib/hotkeys";
import { SEARCH_BOX_ATTRIBUTE, toggleQuickSearch, usePalette } from "./palette";

const QuickSearch = onDemand(
  () => import("./quick-search").then((module) => module.QuickSearch),
  "toast",
);

/** The palette was opened and its code is still on its way: what is typed meanwhile is its query. */
function paletteLoading(): boolean {
  return usePalette.getState().open && document.querySelector("[data-quick-search]") === null;
}

/** Puts the cursor in the page's own search field, or opens (or closes) the palette. */
function openSearch(event: KeyboardEvent): void {
  const ownField = document.querySelector<HTMLInputElement>(`[${SEARCH_BOX_ATTRIBUTE}]`);
  const paletteOpen = document.querySelector("[data-quick-search]") !== null;
  // Another dialog is on screen: the shortcuts stay out of its way.
  if (!paletteOpen && document.querySelector("[role='dialog'], [role='alertdialog']")) return;
  event.preventDefault();
  if (ownField && !paletteOpen) {
    ownField.focus();
    ownField.select();
  } else {
    toggleQuickSearch();
  }
}

/**
 * Search from anywhere: Cmd/Ctrl+K, or "/" when nothing is being typed,
 * opens the quick search. On a page with a search field of its own (`/search`)
 * the shortcuts put the cursor there instead.
 */
export default function SearchBackground() {
  // The palette loads the first time it opens, and stays mounted so it can animate out.
  const open = usePalette((state) => state.open);
  const [opened, setOpened] = useState(false);
  if (open && !opened) setOpened(true);
  useHotkeys(
    "*",
    (event) => {
      if (event.key.length !== 1 || withModifier(event)) return;
      event.preventDefault();
      usePalette.setState((state) => ({ query: state.query + event.key }));
    },
    {
      enabled: paletteLoading,
      enableOnFormTags: true,
      enableOnContentEditable: true,
      ignoreEventWhen: (event) => event.defaultPrevented || event.isComposing || event.repeat,
    },
  );
  // Cmd/Ctrl+K anywhere, also in a text field; it closes the palette again too.
  useHotkeys("mod+k", openSearch, {
    enableOnFormTags: true,
    enableOnContentEditable: true,
    ignoreEventWhen: (event) => event.defaultPrevented || event.isComposing || event.repeat,
  });
  // "/" when nothing is being typed ("/" cannot come here while the palette is open: its field has the focus).
  useHotkeys("/", openSearch, {
    useKey: true,
    ignoreModifiers: true,
    ignoreEventWhen: (event) =>
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      withModifier(event) ||
      paletteLoading(),
  });
  return (
    opened && (
      <Suspense fallback={null}>
        <QuickSearch />
      </Suspense>
    )
  );
}
