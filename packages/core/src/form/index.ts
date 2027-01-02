import {
  type AnyFieldMeta,
  defaultValidationLogic,
  evaluate,
  type ValidationLogicFn,
} from "@tanstack/form-core";
import { errorReason } from "@tokuly/api";
import * as v from "valibot";

/**
 * How a form on TanStack Form behaves in every app: when a field says what is wrong with it, how
 * long a refusal of the server stays, that one press is one submit. Each app's form layer
 * (`components/ui/form.tsx` of the web, `components/form.tsx` of the phone) draws the fields and
 * moves the focus; what is decided about them is here.
 */

/** Whether a message may be shown: a half-typed address is not called wrong. */
export interface ErrorTiming {
  /** While it is typed, for a field whose every character counts (a handle). */
  live: boolean;
  /** A submit of the form was tried. */
  tried: boolean;
}

/** What a rule (its first issue) or the server said is wrong: a reason, or a text as it is. */
function messageOf(error: unknown): string | undefined {
  if (typeof error === "string") return error || undefined;
  if (typeof error === "object" && error !== null && "message" in error)
    return String(error.message) || undefined;
  return undefined;
}

/**
 * What a field shows of its errors: the first one, once the field was left or a submit was tried.
 * A refusal of the server is news whenever it comes.
 */
export function shownProblem(meta: AnyFieldMeta, { live, tried }: ErrorTiming): string | undefined {
  if (!live && !tried && !meta.isBlurred && meta.errorMap.onServer === undefined) return undefined;
  for (const error of meta.errors.flat()) {
    const message = messageOf(error);
    if (message) return message;
  }
  return undefined;
}

/** The fields something is wrong with, as they came to the form: their places are the app's to know. */
export const wrongFields = (form: {
  state: { fieldMeta: Partial<Record<string, AnyFieldMeta>> };
}): string[] =>
  Object.entries(form.state.fieldMeta)
    .filter(([, meta]) => (meta?.errors.length ?? 0) > 0)
    .map(([name]) => name);

/** Whether a rule of the form is broken; a refusal of the server (`onServer`) is not one. */
export const isBroken = (state: {
  isFormValid: boolean;
  fieldMeta: Partial<Record<string, AnyFieldMeta>>;
}): boolean =>
  !state.isFormValid ||
  Object.values(state.fieldMeta).some((meta) =>
    Object.entries(meta?.errorMap ?? {}).some(([cause, error]) => error && cause !== "onServer"),
  );

/**
 * form-core's own order of checks, except that leaving a field keeps a
 * server's refusal (`refuseField`, its `onServer` error): form-core 1.33.6
 * clears it on a blur as on a change, so the refusal would go before
 * anything was fixed.
 */
const refusalsStay: ValidationLogicFn = (props) =>
  defaultValidationLogic({
    ...props,
    runValidation: (run) =>
      props.runValidation(
        props.event.type === "blur"
          ? { ...run, validators: run.validators.filter((each) => each?.cause !== "server") }
          : run,
      ),
  });

/** What every form starts from; its own options come after them. */
export const FORM_OPTIONS = {
  validationLogic: refusalsStay,
  // Every press runs every rule, so it says everything that is wrong, and is not dropped while a
  // check (a handle asked about a moment ago) runs: it waits for the answer, busy, and sends what
  // was there at the press (`asPressed`). What is typed meanwhile is asked about too
  // (`patches/@tanstack__form-core@1.33.6.patch`, TanStack/form#2515).
  canSubmitWhenInvalid: true,
} as const;

/** What was in each form on its way at the last press, by its store. */
const presses = new WeakMap<object, unknown>();

/** The button that was pressed in a form with two ways to send it: the field it answers, and its answer. */
export interface Pressed {
  name: string;
  value: string | number;
}

/**
 * Sends the form: its rules, then its `onSubmit`. One press at a time: another one while the first
 * is on its way is that press again, for what is there now, and `false`. What was `pressed` is part
 * of what is sent, as the button of HTML's form data set.
 */
export async function submitOnce(
  form: {
    /** What makes a form that form: React's `useForm` gives a copy of the form its fields hold. */
    store: { readonly state: { values: unknown } };
    handleSubmit(): Promise<unknown>;
    setFieldValue(name: never, value: never): void;
  },
  pressed?: Pressed,
): Promise<boolean> {
  const { store } = form;
  if (presses.has(store)) {
    presses.set(store, store.state.values);
    return false;
  }
  if (pressed) form.setFieldValue(pressed.name as never, pressed.value as never);
  presses.set(store, store.state.values);
  try {
    await form.handleSubmit();
  } finally {
    presses.delete(store);
  }
  return true;
}

/**
 * The `onSubmit` of every form: a press sends what was there when it was made, or nothing. Whoever
 * changed something while a check was still running is writing again, so the form does not go by
 * itself once the last fault is out of it: they press again.
 */
export const asPressed =
  <Sent extends { value: unknown; formApi: { store: object } }, Answer>(
    onSubmit: ((sent: Sent) => Answer) | undefined,
  ) =>
  (sent: Sent): Answer | undefined => {
    const { store } = sent.formApi;
    const same = !presses.has(store) || evaluate(presses.get(store), sent.value);
    return same ? onSubmit?.(sent) : undefined;
  };

/** What of a form this needs: its store makes it that form (`submitOnce`). */
interface Saved<Values> {
  store: object;
  state: { values: Values };
}

/** What each form that stayed open was last saved with (`savedWhole`), by its store. */
const savedWith = new WeakMap<object, unknown>();

/**
 * For the `onSubmit` of a form that changes something and closes: the server has what was `sent`. True when
 * nothing was changed since, and it closes. Otherwise it stays as it is now, and what was sent is what it is
 * changed from from here on (`changedFrom`, `isUnsaved`), for another save.
 */
export function savedWhole<Values>(form: Saved<Values>, sent: Values): boolean {
  const whole = evaluate(form.state.values, sent);
  if (whole) savedWith.delete(form.store);
  else savedWith.set(form.store, sent);
  return whole;
}

/** What a form is changed from: what it was last saved with while it stayed open, before that what it was `opened` with. */
export const changedFrom = <Values>(form: Saved<Values>, opened: Values): Values =>
  (savedWith.get(form.store) as Values | undefined) ?? opened;

/** Whether a form holds what is not saved: closing it would lose that. */
export function isUnsaved(form: Saved<unknown> & { state: { isDefaultValue: boolean } }): boolean {
  return savedWith.has(form.store)
    ? !evaluate(form.state.values, savedWith.get(form.store))
    : !form.state.isDefaultValue;
}

/** The form is opened again, and starts from what it is given then. */
export const opensAgain = (form: { store: object }): void => void savedWith.delete(form.store);

/**
 * For the `onSubmit` of a form that stays open: it goes on from what the server `stored` of what was `sent`
 * (it trims), with the fields that were changed since as they are now.
 */
export function goesOn<Values extends object>(
  form: Saved<Values> & {
    reset(values: never, options?: { keepDefaultValues?: boolean }): void;
    setFieldValue(name: never, value: never): void;
  },
  sent: Values,
  stored: Values,
  options?: { keepDefaultValues?: boolean },
): void {
  const now = form.state.values;
  const changed = (Object.keys(now) as (keyof Values)[]).filter(
    (field) => !evaluate(now[field], sent[field]),
  );
  form.reset(stored as never, options);
  for (const field of changed) form.setFieldValue(field as never, now[field] as never);
}

/** A form whose fields can be marked refused. */
export interface RefusableForm<Name extends string> {
  /** `never`: a form's type says it has no server errors, as it has no server action of TanStack Start. */
  setErrorMap(errors: never): void;
  getFieldInfo(name: Name): { instance: unknown };
}

/** Marks one field refused with `reason`, for an answer of the server that is no error. */
export function refuseField<Name extends string>(
  form: RefusableForm<Name>,
  field: Name,
  reason: string,
): void {
  form.setErrorMap({ onServer: { fields: { [field]: reason } } } as never);
}

/**
 * Puts a refusal of the server under the field it is about (`fieldOf`:
 * reason → field), where it stays until that field's value changes (or the
 * form is sent again, which asks the server anew). `false` when no field
 * takes the reason, or the field is not on screen (folded away: form-core
 * keeps no errors of a field that is not mounted, so the refusal would show
 * nowhere): then it is for the whole form.
 *
 * It is the field's `onServer` error, which form-core clears on a change and
 * a submit of a field with a rule (`fieldOf` names only such fields);
 * `FORM_OPTIONS` keep it on a blur. (An `onSubmit` one would go on a blur
 * too.)
 *
 * The field keeps the reason, which it looks the words up by; `words` stand in its place where the
 * error tells more than its reason (`detailText`).
 */
export function refusedField<Name extends string>(
  form: RefusableForm<Name>,
  error: unknown,
  fieldOf: Partial<Record<string, Name>>,
  words?: string,
): boolean {
  const reason = errorReason(error);
  const field = reason ? fieldOf[reason] : undefined;
  if (!field || !reason || !form.getFieldInfo(field).instance) return false;
  refuseField(form, field, words ?? reason);
  return true;
}

/**
 * The reason a rule refuses `value` with, for a validator that picks its
 * rule from another field (`onChangeListenTo`).
 */
export function reasonOf(rule: v.GenericSchema, value: unknown): string | undefined {
  return v.safeParse(rule, value).issues?.[0]?.message;
}

/**
 * How an app says what the server refused: `refuseFields` puts it under its field and gives the words for the
 * whole form when it belongs under no field that is on screen; `showRefusal` says those words with `say`.
 * `fieldOf` names the field of each reason, `namespace` is where its words are looked up first.
 */
export function refusals(
  words: {
    detailText(error: unknown): string | undefined;
    errorMessage(error: unknown, options: { namespace?: string }): string;
  },
  say: (text: string) => void,
) {
  function refuseFields<Name extends string>(
    form: RefusableForm<Name>,
    error: unknown,
    fieldOf: Partial<Record<string, Name>>,
    namespace?: string,
  ): string | undefined {
    return refusedField(form, error, fieldOf, words.detailText(error))
      ? undefined
      : words.errorMessage(error, { namespace });
  }
  function showRefusal<Name extends string>(
    form: RefusableForm<Name>,
    error: unknown,
    fieldOf: Partial<Record<string, Name>>,
    namespace?: string,
  ): void {
    const text = refuseFields(form, error, fieldOf, namespace);
    if (text) say(text);
  }
  return { refuseFields, showRefusal };
}

/** The forms of a page that hold what was not saved, once `form` says whether it does. */
export const withForm = (
  unsaved: readonly string[],
  form: string,
  holds: boolean,
): readonly string[] => [...unsaved.filter((other) => other !== form), ...(holds ? [form] : [])];
