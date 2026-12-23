/**
 * A form sent before its code has taken it over (the server's HTML of the sign-in page, pressed
 * the moment it shows) would otherwise do nothing: the browser may not send it itself
 * (`form-action` in `lib/security-headers.ts`). The page's first script holds that submit, and the
 * form sends it once it is live, checks and all.
 *
 * Only forms of the shared `Form` (`components/ui/form.tsx`) are held: the server renders them
 * with `data-form`, and the form marks itself `data-live` when its code runs. A press that has waited
 * long (a slow connection, code that failed to load) is answered in words: the form's own
 * `data-still-loading`, in the server's HTML and hidden until then.
 */
const HELD = "__tokulyHeldSubmit";

/** How long a press waits before the form says so. */
const SAY_SO_AFTER_MS = 5_000;

/** Inline script for <head>, before any form is on the page. */
export const EARLY_SUBMIT_SCRIPT = `document.addEventListener("submit",function(e){var f=e.target;if(f instanceof HTMLFormElement&&f.hasAttribute("data-form")&&!f.hasAttribute("data-live")){e.preventDefault();window.${HELD}={form:f,submitter:e.submitter};setTimeout(function(){var n=f.parentNode&&f.parentNode.querySelector("[data-still-loading]");if(n&&!f.hasAttribute("data-live"))n.hidden=false;},${SAY_SO_AFTER_MS});}},true);`;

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
