import { create } from "zustand";

/** Marks the page's own search field, so the "/" shortcut can focus it instead of opening the palette. */
export const SEARCH_BOX_ATTRIBUTE = "data-search-box";

/** Where the map looks, to about a kilometre: what is around it is found first. */
export interface Near {
  lat: number;
  lng: number;
}

interface PaletteState {
  open: boolean;
  /** What is typed already when it opens. */
  query: string;
  /** Set when it was opened from the map. */
  near?: Near;
}

/** Whether the quick search is open, apart from the palette itself so a button can open it cheaply. */
export const usePalette = create<PaletteState>(() => ({ open: false, query: "" }));

/** Opens the quick search over whatever page is showing, optionally with something typed already. */
export function openQuickSearch({ query = "", near }: { query?: string; near?: Near } = {}): void {
  usePalette.setState({
    open: true,
    query,
    near: near && { lat: Number(near.lat.toFixed(2)), lng: Number(near.lng.toFixed(2)) },
  });
}

export function closeQuickSearch(): void {
  usePalette.setState({ open: false });
}

export function toggleQuickSearch(): void {
  if (usePalette.getState().open) closeQuickSearch();
  else openQuickSearch();
}
