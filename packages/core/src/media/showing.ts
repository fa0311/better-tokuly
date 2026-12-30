import type { TriedRead } from "../query";

/**
 * A photo or a film on its way to the screen of a viewer, which the browser or the phone's player fetches by itself:
 * no query holds it. It fails and is tried again as a read does (`failuresStand`): what failed stays said, busy,
 * until the next try has an answer.
 */
export interface Showing {
  /** How often it was tried again: what draws it begins anew with each. */
  tries: number;
  state: "loading" | "shown" | "failed";
  /** It failed, and is on its way again. */
  trying: boolean;
}

export const FIRST_SHOWING: Showing = { tries: 0, state: "loading", trying: false };

/** It is there. */
export const wasShown = (showing: Showing): Showing =>
  showing.state === "shown" ? showing : { ...showing, state: "shown", trying: false };

/** It did not come, or broke off. */
export const wasNotShown = (showing: Showing): Showing =>
  showing.state === "failed" && !showing.trying
    ? showing
    : { ...showing, state: "failed", trying: false };

/** Asked for again, by the person or as the network is back; one that is on its way is joined. */
export const shownAgain = (showing: Showing): Showing =>
  showing.state === "failed" && !showing.trying
    ? { ...showing, tries: showing.tries + 1, trying: true }
    : showing;

/** As a read, for the button for another try. */
export const showingRead = ({ trying }: Showing, again: () => void): TriedRead => ({
  isFetching: trying,
  refetch: again,
});
