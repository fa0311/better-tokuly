import type { common } from "@tokuly/api";
import type { ActionId, MeNow } from "@tokuly/core/actions";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { create } from "zustand";
import { toast } from "#/components/toast";
import { type ComposeParams, composeHref, placeParams } from "#/features/notes/compose-href";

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
  /** The form without a screen of its own that is open. */
  form: "hangout" | "drop" | "checkIn" | undefined;
  /** What the page was about when the button was pressed. */
  subject: PageSubject;
}

export const useCreate = create<CreateStore>(() => ({
  read: undefined,
  open: false,
  form: undefined,
  subject: {},
}));

/** What the page on screen is about right now. */
const subjectNow = (): PageSubject => useCreate.getState().read?.() ?? {};

/**
 * Opens the create sheet with what the page on screen is about. What was said before goes: Android
 * draws toasts in the window in front, where one would lie on the sheet's first choice and take its
 * tap for as long as its step is offered (eight seconds).
 */
export function openCreate(): void {
  toast.dismiss();
  useCreate.setState({ open: true, subject: subjectNow() });
}

/**
 * What the actions of `me` that are no address do, each starting with what `about` says: the
 * create sheet with what the page was about when its button was pressed.
 */
export const making = (about: () => PageSubject) =>
  ({
    note: () => {
      const { note, here } = about();
      router.push(composeHref({ ...note, ...(here && placeParams(here)) }));
    },
    story: () => router.push("/stories/new"),
    checkIn: () => useCreate.setState({ form: "checkIn", subject: about() }),
    drop: () => useCreate.setState({ form: "drop", subject: about() }),
    hangout: () => useCreate.setState({ form: "hangout", subject: about() }),
  }) satisfies Partial<Record<ActionId, () => void>>;

/** The same from an empty page, with what the page on screen is about. */
export const MAKING = making(subjectNow);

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
