/**
 * A form sent before its code has taken it over (the server's HTML of the sign-in page, pressed
 * the moment it shows) would otherwise be sent by the browser itself: a GET of the same page
 * with every field in its address, the password included, and none of the form's checks. The
 * page's first script holds that submit instead, and the form sends it once it is live.
 *
 * Only forms of the shared `Form` (`components/ui/form.tsx`) are held: the server renders them
 * with `data-form`, and the form marks itself `data-live` when its code runs.
 */
const HELD = "__tokulyHeldSubmit";

/** Inline script for <head>, before any form is on the page. */
export const EARLY_SUBMIT_SCRIPT = `document.addEventListener("submit",function(e){var f=e.target;if(f instanceof HTMLFormElement&&f.hasAttribute("data-form")&&!f.hasAttribute("data-live")){e.preventDefault();window.${HELD}={form:f,submitter:e.submitter};}},true);`;

type Held = { form: HTMLFormElement; submitter: HTMLElement | null };

/** The form's code is running: from now on it sends itself, and a submit held for it goes now. */
export function formIsLive(form: HTMLFormElement): void {
  form.setAttribute("data-live", "");
  const store = window as unknown as Record<typeof HELD, Held | undefined>;
  const held = store[HELD];
  if (held?.form !== form) return;
  store[HELD] = undefined;
  const submitter =
    held.submitter instanceof HTMLButtonElement || held.submitter instanceof HTMLInputElement
      ? held.submitter
      : null;
  form.requestSubmit(submitter?.form === form ? submitter : null);
}
