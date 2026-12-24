import type { common } from "@tokuly/api";
import type { MeNow } from "@tokuly/core/actions";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { create } from "zustand";

/** What the tab on screen is about, for what is made from it: at most one of these. */
export interface PageSubject extends Pick<MeNow, "here"> {
  /** A friend, asked along. */
  friend?: common.UserSummary;
}

type Read = () => PageSubject;

interface CreateStore {
  read: Read | undefined;
  open: boolean;
  /** What the tab was about when the button was pressed. */
  subject: PageSubject;
}

export const useCreate = create<CreateStore>(() => ({ read: undefined, open: false, subject: {} }));

/** Opens the create sheet with what the tab on screen is about. */
export function openCreate(): void {
  useCreate.setState(({ read }) => ({ open: true, subject: read?.() ?? {} }));
}

/**
 * Says what this tab is about while it is on screen, for the create button of the tab bar. `read`
 * is asked when the button is pressed: the map answers with what it shows right then. (A screen
 * pushed over the tabs has no bar, and no button.)
 */
export function useCreateSubject(read: Read): void {
  const latest = useRef(read);
  latest.current = read;
  useFocusEffect(
    useCallback(() => {
      const mine: Read = () => latest.current();
      useCreate.setState({ read: mine });
      return () =>
        useCreate.setState((state) => (state.read === mine ? { read: undefined } : state));
    }, []),
  );
}
