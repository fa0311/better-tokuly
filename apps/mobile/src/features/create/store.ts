import type { common } from "@tokuly/api";
import type { MeNow } from "@tokuly/core/actions";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { create } from "zustand";
import type { ComposeParams } from "#/features/notes/compose-href";

/** What the page on screen is about, for what is made from it: at most one of these. */
export interface PageSubject extends Pick<MeNow, "here" | "community"> {
  /** A friend, asked along. */
  friend?: common.UserSummary;
  /** How a note starts here: a hashtag's text, the channel it goes to. */
  note?: Pick<ComposeParams, "text" | "channel">;
}

type Read = () => PageSubject;

interface CreateStore {
  read: Read | undefined;
  open: boolean;
  /** What the page was about when the button was pressed. */
  subject: PageSubject;
}

export const useCreate = create<CreateStore>(() => ({ read: undefined, open: false, subject: {} }));

/** Opens the create sheet with what the page on screen is about. */
export function openCreate(): void {
  useCreate.setState(({ read }) => ({ open: true, subject: read?.() ?? {} }));
}

/**
 * Says what this page is about while it is on screen, for the create button of the tab bar. `read`
 * is asked when the button is pressed: the map answers with what it shows right then.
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
