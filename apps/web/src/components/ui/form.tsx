import {
  type AnyFieldMeta,
  createFormHook,
  createFormHookContexts,
  defaultValidationLogic,
  useStore,
  type ValidationLogicFn,
} from "@tanstack/react-form";
import { errorReason } from "@tokuly/api";
import { type FormEvent, type ReactNode, useContext, useEffect, useId, useRef } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { createStore, type StoreApi, useStore as useHolds } from "zustand";
import { cn } from "#/lib/cn";
import { formIsLive } from "#/lib/early-submit";
import { errorMessage, reasonText } from "#/lib/errors";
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
 * and gives it to `showRefusal`, which puts it under its field or says it in a toast.
 */

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

/** The i18n namespace a form's reasons are looked up in first (`errors.<REASON>` there). */
type Namespaced = { namespace?: string };

/** The text of a field error: a reason from a schema or the server, or a text as it is. */
function errorTextOf(error: unknown, namespace: string | undefined): string | undefined {
  const message =
    typeof error === "string"
      ? error
      : typeof error === "object" && error !== null && "message" in error
        ? String(error.message)
        : undefined;
  if (!message) return undefined;
  return reasonText(message, { namespace }) ?? message;
}

/** The first error of the field in context, once it is time to show it (see above). */
function useFieldError(live: boolean, namespace: string | undefined): string | undefined {
  const field = useFieldContext<unknown>();
  const tried = useStore(field.form.store, (state) => state.submissionAttempts > 0);
  // Subscribed, not read off `field.state`: a render must follow every change of the field.
  const meta: AnyFieldMeta = useStore(field.store, (state) => state.meta);
  // A refusal of the server or an async check is news whenever it comes.
  const shown = live || tried || meta.isBlurred || meta.errorMap.onServer !== undefined;
  if (!shown) return undefined;
  for (const error of meta.errors.flat()) {
    const text = errorTextOf(error, namespace);
    if (text) return text;
  }
  return undefined;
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
  input,
  ...props
}: Omit<TextFieldProps, ControlledProps> &
  Namespaced & {
    live?: boolean;
    /** What the field keeps of what is typed (`handleInput`). */
    input?: (text: string) => string;
  }) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  const error = useErrorProp(live, namespace);
  const generated = useId();
  const id = props.id ?? generated;
  const change = (text: string) => field.handleChange(input ? input(text) : text);
  useEarlyInput(
    () => (document.getElementById(id) as HTMLInputElement | null)?.value,
    () => field.state.value,
    change,
  );
  return (
    <TextField
      {...props}
      id={id}
      name={field.name}
      value={value}
      onChange={(event) => change(event.target.value)}
      onBlur={field.handleBlur}
      {...error}
    />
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
  if (wrong) wrong.focus();
  else if (now !== before && before instanceof HTMLElement && before.isConnected) before.focus();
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
  const sending = useRef(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    // One press at a time: a second one while the first is on its way is that press again.
    if (sending.current) return;
    sending.current = true;
    const before = document.activeElement;
    // The button pressed is part of what is sent (HTML's form data set): `name` and `value`.
    const { submitter } = event.nativeEvent as SubmitEvent;
    if (submitter instanceof HTMLButtonElement && submitter.name)
      form.setFieldValue(submitter.name as never, submitter.value as never);
    try {
      await form.handleSubmit();
    } finally {
      sending.current = false;
    }
    // Once what is wrong is on the page.
    requestAnimationFrame(() => element.current && focusAfterSubmit(element.current, before));
  };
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

/** Whether a rule of the form is broken; a refusal of the server (`onServer`) is not one. */
const isBroken = (state: {
  isFormValid: boolean;
  fieldMeta: Partial<Record<string, AnyFieldMeta>>;
}): boolean =>
  !state.isFormValid ||
  Object.values(state.fieldMeta).some((meta) =>
    Object.entries(meta?.errorMap ?? {}).some(([cause, error]) => error && cause !== "onServer"),
  );

/**
 * In a form with two ways to send it (approve, decline) each button carries the field it answers and
 * its answer, as HTML's submit buttons do; only the one pressed shows that it is busy.
 */
type SubmitButtonProps = Omit<ButtonProps, "type" | "loading" | "name" | "value"> &
  ({ name: string; value: string } | { name?: undefined; value?: undefined });

/**
 * The submit button: busy while submitting, off while a check runs or an
 * upload is on its way (`useHoldSubmit`), and
 * after a submit was tried, while a rule is still broken. Before that it
 * stays on: pressing it shows what is wrong (an error waits for its field to
 * be left), where a button turned off would not say why. A refusal of the
 * server leaves it on: what answers it may be another field (a switch that
 * allows the address), so sending again asks the server anew.
 */
function SubmitButton({ disabled, name, value, ...props }: SubmitButtonProps) {
  const form = useFormContext();
  const [submitting, blocked, validating, pressed] = useStore(form.store, (state) => [
    state.isSubmitting,
    state.submissionAttempts > 0 && isBroken(state),
    state.isValidating,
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
      disabled={disabled || submitting || blocked || validating || held}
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

const hook = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField: FormTextField,
    TextArea: FormTextArea,
    Checkbox: FormCheckbox,
    Errors: FormErrors,
    Control: FormControl,
  },
  formComponents: { Form, SubmitButton },
});

/**
 * form-core's own order of checks, except that leaving a field keeps a
 * server's refusal (`refuseFields`, its `onServer` error): form-core 1.33.5
 * clears it on a blur as on a change, so the refusal would go before
 * anything was fixed.
 */
export const refusalsStay: ValidationLogicFn = (props) =>
  defaultValidationLogic({
    ...props,
    runValidation: (run) =>
      props.runValidation(
        props.event.type === "blur"
          ? { ...run, validators: run.validators.filter((each) => each?.cause !== "server") }
          : run,
      ),
  });

export const useAppForm: typeof hook.useAppForm = (options) =>
  hook.useAppForm({
    validationLogic: refusalsStay,
    // Every press runs every rule, so it says everything that is wrong, and is not dropped while a
    // check (a handle asked about a moment ago) runs. `SubmitButton` turns off by itself.
    canSubmitWhenInvalid: true,
    ...options,
  });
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

/**
 * The reason a rule refuses `value` with, for a validator that picks its
 * rule from another field (`onChangeListenTo`).
 */
export function reasonOf(rule: v.GenericSchema, value: unknown): string | undefined {
  return v.safeParse(rule, value).issues?.[0]?.message;
}

/** A form whose fields can be marked refused (`refuseFields`). */
interface RefusableForm<Name extends string> {
  /** `never`: a form's type says it has no server errors, as it has no server action of TanStack Start. */
  setErrorMap(errors: never): void;
  getFieldInfo(name: Name): { instance: unknown };
}

/**
 * Puts a refusal of the server under the field it is about (`fieldOf`
 * reason → field), where it stays until that field's value changes (or the
 * form is sent again, which asks the server anew). Returns the text to show
 * for the whole form instead when no field takes the reason, or the field
 * is not on screen (folded away: form-core keeps no errors of a field that
 * is not mounted, so the refusal would show nowhere).
 *
 * It is the field's `onServer` error, which form-core clears on a change and
 * a submit of a field with a rule (`fieldOf` names only such fields);
 * `refusalsStay` keeps it on a blur. (An `onSubmit` one would go on a blur
 * too.)
 */
export function refuseFields<Name extends string>(
  form: RefusableForm<Name>,
  error: unknown,
  fieldOf: Partial<Record<string, Name>>,
  namespace?: string,
): string | undefined {
  const reason = errorReason(error);
  const field = reason ? fieldOf[reason] : undefined;
  if (!field || !reason || !form.getFieldInfo(field).instance)
    return errorMessage(error, { namespace });
  refuseField(form, field, reason);
  return undefined;
}

/** Marks one field refused with `reason`, for an answer of the server that is no error. */
export function refuseField<Name extends string>(
  form: RefusableForm<Name>,
  field: Name,
  reason: string,
): void {
  form.setErrorMap({ onServer: { fields: { [field]: reason } } } as never);
}

/** `refuseFields`, with the text for the whole form said in a toast. */
export function showRefusal<Name extends string>(
  form: RefusableForm<Name>,
  error: unknown,
  fieldOf: Partial<Record<string, Name>>,
  namespace?: string,
): void {
  const text = refuseFields(form, error, fieldOf, namespace);
  if (text) toast.error(text);
}
