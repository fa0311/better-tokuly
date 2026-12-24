import type { ListFilter } from "@tokuly/core/chat";
import { create } from "zustand";

/** Where a list stands: its first row on screen, and how far that one is scrolled past. */
export interface ListPlace {
  index: number;
  offset: number;
}

/**
 * How the chat list is looked at: its view, what is searched for, where each view is scrolled to. The
 * list of the tab and the one beside a conversation are the same list, so the second one opens as
 * the first was left.
 */
interface ListView {
  filter: ListFilter;
  query: string;
  setFilter(filter: ListFilter): void;
  setQuery(query: string): void;
}

export const useListView = create<ListView>((set) => ({
  filter: "inbox",
  query: "",
  setFilter: (filter) => set({ filter }),
  setQuery: (query) => set({ query }),
}));

const places = new Map<ListFilter, ListPlace>();

export const placeOf = (filter: ListFilter) => places.get(filter);

/** `null`: at its top. */
export function keepPlace(filter: ListFilter, place: ListPlace | null): void {
  if (place) places.set(filter, place);
  else places.delete(filter);
}

/** For the next account (`lifecycle.ts`). */
export function forgetListView(): void {
  places.clear();
  useListView.setState({ filter: "inbox", query: "" });
}
