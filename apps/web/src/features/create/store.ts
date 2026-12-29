import type { common } from "@tokuly/api";
import type { ActionId, MeNow } from "@tokuly/core/actions";
import { createContext, useContext, useEffect, useEffectEvent } from "react";
import { create } from "zustand";
import { openHere } from "#/features/here";
import { type ComposeContext, openCompose } from "#/features/notes/compose-store";
import type { Starting } from "./start";

/** What a page is about, for what is made from it: at most one of these. */
export interface PageSubject extends Pick<MeNow, "here" | "group" | "community"> {
  /** The friend it is about, asked along. Nobody else can be: the page knows who is one. */
  friend?: common.UserSummary;
  /** How a note starts here: a hashtag's text, the channel it goes to. */
  note?: ComposeContext;
}

/** What is made with a form that opens over the page. */
export type FormOver = "story" | "hangout";

type Read = () => PageSubject;

interface CreateStore {
  /** The pages on screen that are about something, the newest last. */
  pages: Read[];
  open: boolean;
  /** The button that was pressed: where the list hangs on a wide screen. */
  anchor: HTMLElement | null;
  /** The form that is open. */
  form?: FormOver;
  /** The form that starts being together is open, with this chosen. */
  starting?: Starting;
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

/** What the page on screen is about right now. */
const subjectNow = (): PageSubject => useCreate.getState().pages.at(-1)?.() ?? {};

/** Opens the create sheet with what the page on screen is about. */
export function openCreate(anchor: HTMLElement): void {
  useCreate.setState({ open: true, anchor, subject: subjectNow() });
}

/**
 * What the actions of `me` that are no address do, each starting with what `about` says: the
 * create sheet with what the page was about when its button was pressed.
 */
export const making = (about: () => PageSubject) => {
  const form = (over: FormOver) => () => useCreate.setState({ form: over, subject: about() });
  return {
    note: () => {
      const { note, here } = about();
      // A page about a place leaves the note there: with the form for everything left at one.
      if (here) openHere({ kind: "note", spot: here });
      else openCompose(note);
    },
    story: form("story"),
    // Where the person is, whatever the page looks at; a drop where the page looks.
    checkIn: () => openHere({ kind: "checkIn" }),
    drop: () => openHere({ kind: "drop", spot: about().here }),
    hangout: form("hangout"),
  } satisfies Partial<Record<ActionId, () => void>>;
};

/** The same from an empty page, with what the page on screen is about. */
export const MAKING = making(subjectNow);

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
