import type { common } from "@tokuly/api";
import type { MeNow } from "@tokuly/core/actions";
import { createContext, useContext, useEffect, useEffectEvent } from "react";
import { create } from "zustand";
import type { ComposeContext } from "#/features/notes/compose-store";

/** What a page is about, for what is made from it: at most one of these. */
export interface PageSubject extends Pick<MeNow, "here" | "group" | "community"> {
  /** The friend it is about, asked along. Nobody else can be: the page knows who is one. */
  friend?: common.UserSummary;
  /** How a note starts here: a hashtag's text, the channel it goes to. */
  note?: ComposeContext;
}

type Read = () => PageSubject;

interface CreateStore {
  /** The pages on screen that are about something, the newest last. */
  pages: Read[];
  open: boolean;
  /** The button that was pressed: where the list hangs on a wide screen. */
  anchor: HTMLElement | null;
  /** What the page was about when it was pressed. */
  subject: PageSubject;
}

export const useCreate = create<CreateStore>(() => ({
  pages: [],
  open: false,
  anchor: null,
  subject: {},
}));

/** Whether the pages in here speak for the whole screen; not on the deck, where several stand side by side. */
export const CreateSubjectContext = createContext(true);

/** Opens the create sheet with what the page on screen is about. */
export function openCreate(anchor: HTMLElement): void {
  const { pages } = useCreate.getState();
  useCreate.setState({ open: true, anchor, subject: pages.at(-1)?.() ?? {} });
}

/**
 * Says what this page is about, for the create button of the frame around it. `read` is asked when
 * the button is pressed: the map answers with what it shows right then.
 *
 *   useCreateSubject(() => ({ community: handle }));
 */
export function useCreateSubject(read: Read): void {
  const heard = useContext(CreateSubjectContext);
  const now = useEffectEvent(read);
  useEffect(() => {
    if (!heard) return;
    const page: Read = () => now();
    useCreate.setState(({ pages }) => ({ pages: [...pages, page] }));
    return () =>
      useCreate.setState(({ pages }) => ({ pages: pages.filter((each) => each !== page) }));
  }, [heard]);
}
