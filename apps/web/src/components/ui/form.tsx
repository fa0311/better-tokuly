import {
  type AnyFieldMeta,
  createFormHook,
  createFormHookContexts,
  useStore,
} from "@tanstack/react-form";
import {
  asPressed,
  cutsOf,
  FORM_OPTIONS,
  isBroken,
  isUnsaved,
  refusals,
  shownProblem,
  submitOnce,
} from "@tokuly/core/form";
import { readAs, TWO_STEP_CODES, type TwoStepCode } from "@tokuly/core/form/kinds";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { createStore, type StoreApi, useStore as useHolds } from "zustand";
import { UnsentChoices } from "#/components/unsent-choices";
import { cn } from "#/lib/cn";
import { formIsLive } from "#/lib/early-submit";
import { detailText, errorMessage, useErrorWords } from "#/lib/errors";
import { useHydrating } from "#/lib/use-hydrating";
import { useTranslation } from "#/lib/use-translation";
import { Button, type ButtonProps } from "./button";
import {
  FieldMessage,
  TextArea,
  type TextAreaProps,
  TextField,
  type TextFieldProps,
} from "./field";
import { NeedsScript } from "./needs-script";

/**
 * Forms on TanStack Form. A form gets its fields' rules as valibot schemas
 * (`@tokuly/core/<feature>/rules`, or a proto's rules through
 * `@tokuly/api`), whose messages are API reasons (`HANDLE_TAKEN`): a field
 * shows the same `errors` text for a value the form refuses itself as for
 * one the server refuses (`refuseFields`).
 *
 * Each field carries its own rule (`validators={{ onChange: rule }}`), not
 * the form one schema of all: TanStack Form submits only once every field
 * passes, and runs a form-level schema after that, so its errors would stay
 * unsaid while a field (a taken handle) is refused.
 *
 *   const form = useAppForm({ defaultValues, onSubmit });
 *   <form.AppForm>
 *     <form.Form>
 *       <form.AppField name="displayName" validators={{ onChange: displayNameRule }}>
 *         {(field) => <field.TextField label="なまえ" />}
 *       </form.AppField>
 *       <form.SubmitButton>保存する</form.SubmitButton>
 *     </form.Form>
 *   </form.AppForm>
 *
 * An error shows once the field has been left or a submit was tried, so a
 * half-typed address is not called wrong; `live` shows it while typing, for a
 * field whose every character counts (a handle). A submit that is refused puts the focus into the
 * first field that is wrong, and one press is one submit.
 *
 * A form in a dialog is a `FormDialog` (`./form-dialog`). `onSubmit` catches what the server says
 * and gives it to `showRefusal`, which puts it under its field or says it in a toast. A form that changes
 * something closes only if `savedWhole` says so, and one that stays goes on with `goesOn`; one that adds to a list
 * and stays for the next one gives its fields to `sentFields`: what was typed while it was being saved is never
 * thrown away.
 */

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

export {
  changedFrom,
  goesOn,
  isUnsaved,
  opensAgain,
  reasonOf,
  refuseField,
  savedWhole,
  sentFields,
} from "@tokuly/core/form";

/** The i18n namespace a form's reasons are looked up in first (`errors.<REASON>` there). */
type Namespaced = { namespace?: string };

/** The first error of the field in context, once it is time to show it (see above). */
function useFieldError(live: boolean, namespace: string | undefined): string | undefined {
  const errorWords = useErrorWords();
  const field = useFieldContext<unknown>();
  const tried = useStore(field.form.store, (state) => state.submissionAttempts > 0);
  // Subscribed, not read off `field.state`: a render must follow every change of the field.
  const meta: AnyFieldMeta = useStore(field.store, (state) => state.meta);
  const problem = shownProblem(meta, { live, tried });
  return problem && (errorWords.reason(problem, { namespace }) ?? problem);
}

/**
 * What a text field in a form is told of its error: nothing when it has no rule, so that it keeps
 * no line for one (`refuseFields` too names only fields with a rule).
 */
function useErrorProp(live: boolean, namespace: string | undefined): { error?: string } {
  const field = useFieldContext<unknown>();
  const error = useFieldError(live, namespace);
  return field.options.validators || error ? { error } : {};
}

type ControlledProps = "value" | "onChange" | "onBlur" | "name" | "error";

/**
 * What was typed, or filled in by the browser, while the page was still the server's HTML (a
 * sign-in or sign-up form before its code arrived): the field takes it as typed now. Without
 * this the first render after the code arrived put the form's empty value back over it.
 * `read` gives what the control holds, or undefined when it is not on the page.
 */
function useEarlyInput<Value>(
  read: () => Value | undefined,
  current: () => Value,
  take: (held: Value) => void,
): void {
  // Once, as the field appears: from then on the control shows the form's value.
  const first = useRef({ read, current, take });
  useEffect(() => {
    const held = first.current.read();
    if (held !== undefined && held !== first.current.current()) first.current.take(held);
  }, []);
}

function FormTextField({
  live = false,
  namespace,
  ...props
}: Omit<TextFieldProps, ControlledProps | "onText"> & Namespaced & { live?: boolean }) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  const error = useErrorProp(live, namespace);
  const generated = useId();
  const id = props.id ?? generated;
  useEarlyInput(
    () => (document.getElementById(id) as HTMLInputElement | null)?.value,
    () => field.state.value,
    (text) => field.handleChange((props.input ?? String)(readAs(props.kind, text))),
  );
  return (
    <TextField
      {...props}
      id={id}
      name={field.name}
      value={value}
      onText={field.handleChange}
      onBlur={field.handleBlur}
      {...error}
    />
  );
}

/**
 * The code of the second step. The keyboard of digits is for the authenticator app's; a recovery code
 * has letters, so whoever has only that one asks for the keyboard that types it. On a page of its own
 * the form's button is `children`: it stands before that one, so that a phone's keyboard hides neither
 * it nor the field.
 */
function TwoStepCodeField({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof FormTextField>, "kind" | "autoFocus" | "hint"> & {
  children?: ReactNode;
}) {
  const { t } = useTranslation("common");
  const field = useFieldContext<string>();
  const [code, setCode] = useState<TwoStepCode>("authenticator");
  const { kind, other } = TWO_STEP_CODES[code];
  return (
    <div className={cn("flex flex-col", children ? "gap-3" : "gap-1", className)}>
      {/* A phone asks which keyboard a field wants as it gets the focus: the other one is another field. */}
      <FormTextField
        key={code}
        {...props}
        hint={t(`twoStep.takes.${code}`)}
        className="w-full"
        kind={kind}
        autoFocus
      />
      {children}
      <Button
        size="sm"
        variant="ghost"
        // Under a field its words begin where the label's do.
        className={children ? "self-center" : "-ml-3 self-start"}
        // The keyboard stays for the other field, and the empty one is not called wrong.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          field.form.resetField(field.name);
          setCode(other);
        }}
      >
        {t(`twoStep.${other}`)}
      </Button>
    </div>
  );
}

function FormTextArea({
  live = false,
  namespace,
  ...props
}: Omit<TextAreaProps, ControlledProps> & Namespaced & { live?: boolean }) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  const error = useErrorProp(live, namespace);
  const generated = useId();
  const id = props.id ?? generated;
  useEarlyInput(
    () => (document.getElementById(id) as HTMLTextAreaElement | null)?.value,
    () => field.state.value,
    (text) => field.handleChange(text),
  );
  return (
    <TextArea
      {...props}
      id={id}
      name={field.name}
      value={value}
      onChange={(event) => field.handleChange(event.target.value)}
      onBlur={field.handleBlur}
      {...error}
    />
  );
}

/** A check box whose label is `children`; its error shows under it, on a line kept for it. */
function FormCheckbox({ children, namespace }: Namespaced & { children: ReactNode }) {
  const field = useFieldContext<boolean>();
  const checked = useStore(field.store, (state) => state.value);
  const error = useFieldError(false, namespace);
  const box = useRef<HTMLInputElement>(null);
  const id = useId();
  useEarlyInput(
    () => box.current?.checked,
    () => field.state.value,
    (ticked) => field.handleChange(ticked),
  );
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-start gap-3 rounded-2xl bg-surface-2 p-3 text-sm font-normal">
        <input
          ref={box}
          type="checkbox"
          name={field.name}
          checked={checked}
          onChange={(event) => field.handleChange(event.target.checked)}
          onBlur={field.handleBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 accent-[var(--brand)]"
        />
        <span>{children}</span>
      </label>
      <FieldMessage id={id} error={error} />
    </div>
  );
}

/**
 * Any other control bound to the field in context (a switch, a picker):
 * `children` gets the value and the setter, and is drawn again whenever the
 * field changes.
 */
function FormControl<Value>({
  children,
}: {
  children: (value: Value, change: (value: Value) => void) => ReactNode;
}) {
  const field = useFieldContext<Value>();
  const value = useStore(field.store, (state) => state.value);
  return children(value, field.handleChange);
}

/**
 * The error of a field drawn by the feature itself (a list of check boxes),
 * for under it, on a line kept for it.
 */
function FormErrors({ namespace, live = false }: Namespaced & { live?: boolean }) {
  const error = useFieldError(live, namespace);
  return (
    <div className="mt-1.5">
      <FieldMessage error={error} />
    </div>
  );
}

/** Under a form whose code is not there yet: shown by `EARLY_SUBMIT_SCRIPT` once a press has waited long. */
function StillLoading() {
  const { t } = useTranslation("common");
  return (
    <p hidden role="alert" data-still-loading="" className="mt-4 px-1 text-sm text-danger">
      {t("document.stillLoading")}
    </p>
  );
}

/** What the keyboard's focus is on when it is on nothing: the page, or the overlay around the form. */
const isNowhere = (element: Element | null) =>
  !element || element === document.body || element.matches("[role=dialog]");

/** Room round the field the focus goes to, for its label and what stands over the page (the header, the tab bar). */
const CLEAR_OF_BARS = "[&_[aria-invalid=true]]:scroll-my-28 [&_[data-field-error]]:scroll-my-28";

/**
 * Where the focus goes once a submit has ended with the form still there: into the first field that
 * is wrong (for one drawn by the feature, on what is said of it), or back to where it was when the
 * button turned off under it. Someone who went on typing in another field meanwhile stays there.
 */
function focusAfterSubmit(form: HTMLFormElement, before: Element | null) {
  const now = document.activeElement;
  if (now !== before && !isNowhere(now)) return;
  const wrong = form.querySelector<HTMLElement>("[aria-invalid=true], [data-field-error]");
  if (wrong?.matches("[data-field-error]")) wrong.tabIndex = -1;
  if (wrong) {
    // WebKit scrolls to what gets the focus without the room it asks for, under the header.
    wrong.focus({ preventScroll: true });
    wrong.scrollIntoView({ block: "nearest" });
  } else if (now !== before && before instanceof HTMLElement && before.isConnected) before.focus();
}

/** What of a form this needs. */
type Cut = Parameters<typeof cutsOf>[0] & Pick<ReturnType<typeof useFormContext>, "store">;

/**
 * The caret stays where it is in what is being typed when the words before it leave the field (`sentFields`): text
 * that is put into a field takes the caret to its end.
 */
function useCaretKept(form: Cut) {
  const { store } = form;
  const cuts = useStore(store, () => cutsOf({ store }));
  const kept = useRef<{ field: HTMLInputElement | HTMLTextAreaElement; fromEnd: number[] }>(null);
  useEffect(() => {
    let known = cutsOf({ store });
    // Told before the field is drawn without the words.
    return store.subscribe(() => {
      if (cutsOf({ store }) === known) return;
      known = cutsOf({ store });
      const field = document.activeElement;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
      const { value, selectionStart, selectionEnd } = field;
      // Null of a field that has no caret to ask for (an address, a number).
      if (selectionStart === null || selectionEnd === null) return;
      kept.current = {
        field,
        fromEnd: [value.length - selectionStart, value.length - selectionEnd],
      };
    }).unsubscribe;
  }, [store]);
  useLayoutEffect(() => {
    if (!kept.current) return;
    const { field, fromEnd } = kept.current;
    kept.current = null;
    const [start = 0, end = 0] = fromEnd.map((from) => Math.max(0, field.value.length - from));
    field.setSelectionRange(start, end);
  }, [cuts]);
}

/**
 * The `<form>` element: submitting runs the rules and then `onSubmit`. The
 * browser's own checks are off (`noValidate`): the rules say what is wrong,
 * in the app's words. `id` lets a submit button outside it (a dialog's
 * footer, `form={id}`) send it. A submit made before this code ran waits for
 * it (`lib/early-submit.ts`) and is sent from here, checks and all. The browser never sends it
 * itself (`form-action` in `lib/security-headers.ts`); with scripting off `NeedsScript` stands in
 * its place.
 */
function Form({
  id,
  className,
  "aria-label": label,
  children,
}: {
  id?: string;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
}) {
  const form = useFormContext();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const before = document.activeElement;
    // The button pressed is part of what is sent (HTML's form data set): `name` and `value`.
    const { submitter } = event.nativeEvent as SubmitEvent;
    const pressed =
      submitter instanceof HTMLButtonElement && submitter.name
        ? { name: submitter.name, value: submitter.value }
        : undefined;
    // One press at a time: a second one while the first is on its way is that press again.
    if (!(await submitOnce(form, pressed))) return;
    // Once what is wrong is on the page.
    requestAnimationFrame(() => element.current && focusAfterSubmit(element.current, before));
  };
  useCaretKept(form);
  const element = useRef<HTMLFormElement>(null);
  const hydrating = useHydrating();
  useEffect(() => {
    if (element.current) formIsLive(element.current);
  }, []);
  return (
    <>
      <NeedsScript />
      <form
        method="post"
        ref={element}
        id={id}
        onSubmit={(event) => void submit(event)}
        noValidate
        aria-label={label}
        className={cn(CLEAR_OF_BARS, className)}
        data-form=""
      >
        {children}
      </form>
      {hydrating && <StillLoading />}
    </>
  );
}

/** How many things on their way each form waits for. */
const holds = new WeakMap<object, StoreApi<number>>();
function holdsOf(form: object): StoreApi<number> {
  const known = holds.get(form) ?? createStore<number>(() => 0);
  holds.set(form, known);
  return known;
}

/**
 * Keeps the form around this, if there is one, from being sent while `hold`: a picture still on its
 * way would be left out of what is saved.
 */
export function useHoldSubmit(hold: boolean): void {
  const form = useContext(formContext) as object | null;
  useEffect(() => {
    if (!form || !hold) return;
    const store = holdsOf(form);
    store.setState(store.getState() + 1, true);
    return () => store.setState(store.getState() - 1, true);
  }, [form, hold]);
}

/** Whether something on its way keeps `form` from being sent (`useHoldSubmit`). */
export const useHeld = (form: object) => useHolds(holdsOf(form)) > 0;

/**
 * In a form with two ways to send it (approve, decline) each button carries the field it answers and
 * its answer, as HTML's submit buttons do; only the one pressed shows that it is busy.
 */
type SubmitButtonProps = Omit<ButtonProps, "type" | "loading" | "name" | "value"> &
  ({ name: string; value: string } | { name?: undefined; value?: undefined });

/**
 * The submit button: busy while submitting (it takes no press then and keeps the focus), off while an upload is on its
 * way (`useHoldSubmit`) and, after a submit was tried, while a rule is still
 * broken. While a check runs it stays on: a press waits for the answer, busy, and sends what was
 * there when it was made (`asPressed`).
 * Before a submit was tried it stays on too: pressing it shows what is wrong (an error waits for its field to
 * be left), where a button turned off would not say why. A refusal of the
 * server leaves it on: what answers it may be another field (a switch that
 * allows the address), so sending again asks the server anew.
 */
function SubmitButton({ disabled, name, value, ...props }: SubmitButtonProps) {
  const form = useFormContext();
  const [submitting, blocked, pressed] = useStore(form.store, (state) => [
    state.isSubmitting,
    state.submissionAttempts > 0 && isBroken(state),
    name === undefined || (state.values as Record<string, unknown>)[name] === value,
  ]);
  const held = useHeld(form);
  return (
    <Button
      {...props}
      type="submit"
      name={name}
      value={value}
      loading={submitting && pressed}
      disabled={disabled || (submitting && !pressed) || blocked || held}
    />
  );
}

/**
 * What is wrong with a form as a whole, over its button: a refusal of the server that is about no
 * field, or a rule between fields. It is rendered from the start, empty while nothing is wrong, so
 * that it moves neither the button under the finger nor anything else: two lines have their room,
 * and the third is written into the space before the next thing (`gap-3` or more). The alert is
 * there before its words are, which is how a screen reader is sure to say them (WCAG's ARIA19).
 */
function FormError({ error, "data-testid": testId }: { error: ReactNode; "data-testid"?: string }) {
  return (
    <div role="alert" data-testid={testId} className="flex min-h-12 w-full flex-col">
      {/* One longer than three lines is still read: it makes room instead of lying over the button. */}
      {error && <p className="-mb-3 px-1 text-sm font-bold text-danger">{error}</p>}
    </div>
  );
}

/**
 * In a form whose dialog or sheet would lose what is chosen in it: it asks before it closes over any field that
 * differs from what the form was opened or last saved with, a choice as well as words.
 */
function UnsentFields() {
  const form = useFormContext();
  return <UnsentChoices changed={useStore(form.store, () => isUnsaved(form))} />;
}

const hook = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField: FormTextField,
    TwoStepCode: TwoStepCodeField,
    TextArea: FormTextArea,
    Checkbox: FormCheckbox,
    Errors: FormErrors,
    Control: FormControl,
  },
  formComponents: { Form, SubmitButton, UnsentFields },
});

export const useAppForm: typeof hook.useAppForm = (options) =>
  hook.useAppForm({ ...FORM_OPTIONS, ...options, onSubmit: asPressed(options?.onSubmit) });
export const { withForm } = hook;

export {
  Form,
  FormError,
  FormTextField,
  SubmitButton,
  useFieldContext,
  useFieldError,
  useFormContext,
};

/** Puts a refusal of the server under its field, or gives (`showRefusal`: says) the words for the whole form. */
export const { refuseFields, showRefusal } = refusals({ detailText, errorMessage }, (text) =>
  toast.error(text),
);
