import {
  type AnyFieldMeta,
  type AnyFormApi,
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
  type Pressed,
  refusals,
  shownProblem,
  submitOnce,
  wrongFields,
} from "@tokuly/core/form";
import { TWO_STEP_CODES, type TwoStepCode } from "@tokuly/core/form/kinds";
import {
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { AccessibilityInfo, Keyboard, TextInput, View } from "react-native";
import { BirthdateField } from "#/components/birthdate-field";
import { Button, type ButtonProps } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { focusAgain } from "#/components/keyboard";
import { type Part, Reveal } from "#/components/reveal";
import { UnsentChoices } from "#/components/sheet-text";
import { Switch } from "#/components/switch";
import { Field, FieldMessage, TextField, type TextFieldProps } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useSessionStore } from "#/features/session/store";
import { detailText, errorMessage, reasonText } from "#/lib/errors";

/**
 * Forms on TanStack Form, as on the web (`components/ui/form.tsx` there; what both do is
 * `@tokuly/core/form`). A field's rule is a valibot schema of `@tokuly/core/<area>/rules`, whose
 * messages are the server's reasons: a value the form refuses reads like one the server refuses.
 *
 *   const form = useAppForm({ defaultValues, onSubmit });
 *   <form.AppForm>
 *     <form.AppField name="displayName" validators={{ onChange: displayNameRule }}>
 *       {(field) => <field.TextField label="なまえ" />}
 *     </form.AppField>
 *     <form.SubmitButton>保存する</form.SubmitButton>
 *   </form.AppForm>
 *
 * An error shows once the field was left or a submit was tried; `live` shows it while typing, for
 * a field whose every character counts (a handle). A submit that is refused takes the person to the
 * first field that is wrong, and one press is one submit. `onSubmit` catches what the server says
 * and gives it to `refuseFields` (or `showRefusal`), which puts it under its field. A form that changes
 * something closes only if `savedWhole` says so, and one that stays goes on with `goesOn`; one that adds to a list
 * and stays for the next one gives its fields to `sentFields`: what was typed while it was being saved is never
 * thrown away.
 *
 * Every field but `Control` has its place on the screen (`useFieldPlace`), which is how the layer
 * finds the first one: there is no `<form>` element to ask. What scrolls to it is the page or the
 * `FormScrollView` it is in.
 */

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

export {
  changedFrom,
  goesOn,
  isUnsaved,
  reasonOf,
  refuseField,
  savedWhole,
  sentFields,
} from "@tokuly/core/form";
export { useFieldContext, useFormContext };

/** The i18n namespace a form's reasons are looked up in first (`errors.<REASON>` there). */
interface Said {
  namespace?: string;
  live?: boolean;
}

const wordsOf = (problem: string, namespace?: string) =>
  reasonText(problem, { namespace }) ?? problem;

/** The words of what is wrong with the field in context, once it is time to show them (see above). */
export function useFieldError({ live = false, namespace }: Said = {}): string | undefined {
  const field = useFieldContext<unknown>();
  const tried = useStore(field.form.store, (state) => state.submissionAttempts > 0);
  // Subscribed, not read off `field.state`: a render must follow every change of the field.
  const meta: AnyFieldMeta = useStore(field.store, (state) => state.meta);
  const problem = shownProblem(meta, { live, tried });
  return problem && wordsOf(problem, namespace);
}

/**
 * What a control is told of its error: nothing when its field has no rule, so that it keeps no
 * line for one (`refuseFields` too names only fields with a rule).
 */
function useErrorProp(said: Said): { error?: string } {
  const field = useFieldContext<unknown>();
  const error = useFieldError(said);
  return field.options.validators || error ? { error } : {};
}

// ── Where the fields are ──

type Input = ComponentRef<typeof TextInput>;
type Focused = ReturnType<typeof TextInput.State.currentlyFocusedInput>;
/** Of a form: what the wrong fields are read from. */
type Fields = Parameters<typeof wrongFields>[0] & Pick<Parameters<typeof submitOnce>[0], "store">;

/** Where a field is drawn, and how one gets to it. */
interface Place {
  frame: RefObject<Part | null>;
  /** What the keyboard types into, for a field that is typed. */
  input: RefObject<Input | null>;
  reveal: (part: Part) => void;
  /** What it says is wrong, now. */
  said: RefObject<string | undefined>;
}

/** The places of each form's fields, by name; a form is known by its store (`submitOnce`). */
const places = new WeakMap<object, Map<string, Place>>();

/** Tells the form where the field in context is: `frame` goes on its outermost view, `input` on what is typed in. */
export function useFieldPlace(error: string | undefined) {
  const field = useFieldContext<unknown>();
  const reveal = useContext(Reveal);
  const frame = useRef<Part>(null);
  const input = useRef<Input>(null);
  const said = useRef(error);
  useEffect(() => {
    said.current = error;
  }, [error]);
  const {
    name,
    form: { store },
  } = field;
  useEffect(() => {
    const known = places.get(store) ?? new Map<string, Place>();
    places.set(store, known);
    const place = { frame, input, reveal, said };
    known.set(name, place);
    return () => {
      if (known.get(name) === place) known.delete(name);
    };
  }, [store, name, reveal]);
  return { frame, input };
}

/** `Node.DOCUMENT_POSITION_PRECEDING` of the DOM, whose nodes the refs of React Native are. */
const PRECEDING = 2;

/** The first wrong field from the top: a field that came later may stand over the others. */
function firstWrong(form: Fields): Place | undefined {
  const here = places.get(form.store);
  let first: { place: Place; frame: Part } | undefined;
  for (const name of wrongFields(form)) {
    const place = here?.get(name);
    const frame = place?.frame.current;
    if (!place || !frame) continue;
    if (!first || first.frame.compareDocumentPosition(frame) & PRECEDING) first = { place, frame };
  }
  return first?.place;
}

/**
 * Takes the person to the first field that is wrong once a submit has ended with the form still
 * there: scrolled into view, with the keyboard on it when it is typed. Someone who went on typing in
 * another field meanwhile stays there. A screen reader hears what is wrong: of a field it is put on
 * as its hint, of any other one said by itself.
 */
function goToFirstWrong(form: Fields, before: Focused): void {
  const now = TextInput.State.currentlyFocusedInput();
  if (now && now !== before) return;
  const place = firstWrong(form);
  if (!place?.frame.current) return;
  const input = place.input.current;
  if (!input) Keyboard.dismiss();
  place.reveal(place.frame.current);
  if (input && input !== now) {
    input.focus();
    return;
  }
  if (input) focusAgain(input);
  if (place.said.current) AccessibilityInfo.announceForAccessibility(place.said.current);
}

/** The account each form was sent as: the session's generation at the tap. */
const sentIn = new WeakMap<object, number>();
const generation = () => useSessionStore.getState().generation;

/**
 * Sends the form (`form.SubmitButton`, the keyboard's own key, a button in a header), as the account
 * that tapped: once another one is in use, a form whose check was still running is not sent
 * (docs/develop/mobile.md).
 */
export async function submitForm(
  form: Parameters<typeof submitOnce>[0] & Fields,
  pressed?: Pressed,
): Promise<void> {
  sentIn.set(form.store, generation());
  const before = TextInput.State.currentlyFocusedInput();
  if (!(await submitOnce(form, pressed))) return;
  // Once what is wrong is on the screen.
  requestAnimationFrame(() => goToFirstWrong(form, before));
}

// ── The fields ──

/**
 * A text field. `sends`: the keyboard's own key sends the form, as Enter does on the web. `next`: it goes on to
 * the field of that name, as a browser's does.
 */
export function FormTextField({
  live,
  namespace,
  sends,
  next,
  onBlur,
  ...props
}: Omit<TextFieldProps, "value" | "onChangeText" | "error" | "ref" | "frame"> &
  Said & { sends?: boolean; next?: string }) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  // Asked as the form changes: nothing of it is drawn with the count itself.
  const cuts = useStore(field.form.store, () => cutsOf(field.form));
  const error = useErrorProp({ live, namespace });
  const { frame, input } = useFieldPlace(error.error);
  return (
    <TextField
      {...(sends && {
        returnKeyType: "go" as const,
        submitBehavior: "submit" as const,
        onSubmitEditing: () => void submitForm(field.form),
      })}
      {...(next && {
        returnKeyType: "next" as const,
        submitBehavior: "submit" as const,
        onSubmitEditing: () => places.get(field.form.store)?.get(next)?.input.current?.focus(),
      })}
      {...props}
      frame={frame}
      ref={input}
      value={value}
      cuts={cuts}
      onChangeText={field.handleChange}
      onBlur={(event) => {
        field.handleBlur();
        onBlur?.(event);
      }}
      {...error}
    />
  );
}

/**
 * The code of the second step. The keyboard of digits is for the authenticator app's; a recovery code
 * has letters, so whoever has only that one asks for the keyboard that types it. On a page of its own
 * the form's button is `children`, before that one, as on the web.
 */
function TwoStepCodeField({
  children,
  ...props
}: Omit<ComponentProps<typeof FormTextField>, "kind" | "autoFocus" | "hint" | "sends"> & {
  children?: ReactNode;
}) {
  const { t } = useTranslation("common");
  const field = useFieldContext<string>();
  const [code, setCode] = useState<TwoStepCode>("authenticator");
  const { kind, other } = TWO_STEP_CODES[code];
  return (
    <View className={children ? "gap-3" : "gap-1"}>
      {/* A phone asks which keyboard a field wants as it gets the focus: the other one is another field. */}
      <FormTextField
        key={code}
        {...props}
        hint={t(`twoStep.takes.${code}`)}
        kind={kind}
        autoFocus
        sends
      />
      {children}
      {/* Under a field the button's words begin where the label's do. */}
      <View className={children ? "items-center" : "-ml-3 flex-row"}>
        <Button
          testID={`${props.testID}-other`}
          size="sm"
          variant="ghost"
          onPress={() => {
            field.form.resetField(field.name);
            setCode(other);
          }}
        >
          {t(`twoStep.${other}`)}
        </Button>
      </View>
    </View>
  );
}

/**
 * A control of the feature's own under its label (chips, a picker's button), with its error under
 * it: `children` gets the value, the setter and whether it is wrong.
 */
export function FormField<Value>({
  live,
  namespace,
  children,
  ...props
}: Omit<ComponentProps<typeof Field>, "error" | "frame" | "children"> &
  Said & {
    children: (value: Value, change: (value: Value) => void, wrong: boolean) => ReactNode;
  }) {
  const field = useFieldContext<Value>();
  const value = useStore(field.store, (state) => state.value);
  const error = useErrorProp({ live, namespace });
  const { frame } = useFieldPlace(error.error);
  return (
    <Field {...props} frame={frame} {...error}>
      {children(value, field.handleChange, Boolean(error.error))}
    </Field>
  );
}

/**
 * What is wrong with the field in context, by itself, under a control that has no `Field` of its own
 * or is too tall for one (a list of people): it is this line that is brought into view.
 */
function FormErrors(said: Said) {
  const error = useFieldError(said);
  const { frame } = useFieldPlace(error);
  return (
    <View ref={frame} collapsable={false}>
      <FieldMessage error={error} />
    </View>
  );
}

/** A birthday, on the platform's date picker. */
function FormBirthdate({
  live,
  namespace,
  ...props
}: Omit<ComponentProps<typeof BirthdateField>, "value" | "onChange" | "error" | "frame"> & Said) {
  const field = useFieldContext<string>();
  const value = useStore(field.store, (state) => state.value);
  const error = useErrorProp({ live, namespace });
  const { frame } = useFieldPlace(error.error);
  return (
    <BirthdateField
      {...props}
      frame={frame}
      value={value}
      onChange={field.handleChange}
      {...error}
    />
  );
}

/** One choice among a few, as a row (`SelectField`). */
function FormSelect<Value extends string>({
  live,
  namespace,
  ...props
}: Omit<ComponentProps<typeof SelectField<Value>>, "value" | "onChange" | "error" | "frame"> &
  Said) {
  const field = useFieldContext<Value>();
  const value = useStore(field.store, (state) => state.value);
  const error = useErrorProp({ live, namespace });
  const { frame } = useFieldPlace(error.error);
  return (
    <SelectField<Value>
      {...props}
      frame={frame}
      value={value}
      onChange={(next) => field.handleChange(next)}
      {...error}
    />
  );
}

/** A yes or no that has to be given (the terms): its words beside the switch, its error under them. */
function FormCheckbox({
  label,
  testID,
  namespace,
  children,
}: {
  /** What a screen reader says of the switch. */
  label: string;
  testID?: string;
  /** Its words: a press on them turns it too. */
  children: (toggle: () => void) => ReactNode;
} & Said) {
  const field = useFieldContext<boolean>();
  const value = useStore(field.store, (state) => state.value);
  const error = useFieldError({ namespace });
  const { frame } = useFieldPlace(error);
  return (
    <View ref={frame} collapsable={false} className="gap-1.5">
      <View
        className={`flex-row items-center gap-3 rounded-control border-2 bg-surface px-4 py-3 ${error ? "border-danger" : "border-surface"}`}
      >
        <Switch
          testID={testID}
          accessibilityLabel={label}
          accessibilityHint={error}
          value={value}
          onValueChange={(next) => field.handleChange(next)}
        />
        {children(() => field.handleChange(!field.state.value))}
      </View>
      <FieldMessage error={error} />
    </View>
  );
}

/**
 * Any other control bound to the field in context, which cannot be wrong (a switch, a choice):
 * `children` gets the value and the setter, and is drawn again whenever the field changes.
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
 * Fields that take no touch while the form is sent. It is a view of its own at all times: one that
 * Android draws only while it holds touches off would move the fields into another parent, and a
 * field that is moved loses the focus and its keyboard.
 */
export function SentFields({
  sending,
  className = "gap-4",
  children,
}: {
  sending: boolean;
  /** How they stand under each other. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <View collapsable={false} pointerEvents={sending ? "none" : "auto"} className={className}>
      {children}
    </View>
  );
}

/** Of a form's button: whether it is being sent, and whether it cannot be now (`SubmitButton` says when). */
export function useSubmitting(form: Pick<AnyFormApi, "store">) {
  const submitting = useStore(form.store, (state) => state.isSubmitting);
  const blocked = useStore(form.store, (state) => state.submissionAttempts > 0 && isBroken(state));
  return { submitting, blocked };
}

/**
 * The submit button: busy while submitting and, after a submit was tried, off while a rule is still
 * broken. While a check runs it stays on: a press waits for the answer, busy. Before a submit was
 * tried it stays on too: pressing it shows what is wrong, where a button turned off would not say why. A refusal of the server leaves it on: what answers it may be
 * another field, so sending again asks the server anew.
 *
 * In a form with two ways to send it (approve, decline) each button carries the field it answers
 * and its answer; only the one pressed shows that it is busy.
 */
function SubmitButton({
  disabled,
  name,
  value,
  ...props
}: Omit<ButtonProps, "onPress" | "loading"> & (Pressed | { name?: undefined; value?: undefined })) {
  const form = useFormContext();
  const { submitting, blocked } = useSubmitting(form);
  const pressed = useStore(
    form.store,
    (state) => name === undefined || (state.values as Record<string, unknown>)[name] === value,
  );
  return (
    <Button
      {...props}
      loading={submitting && pressed}
      disabled={disabled || submitting || blocked}
      onPress={() => void submitForm(form, name === undefined ? undefined : { name, value })}
    />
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
    Field: FormField,
    Errors: FormErrors,
    Birthdate: FormBirthdate,
    Select: FormSelect,
    Checkbox: FormCheckbox,
    Control: FormControl,
  },
  formComponents: { SubmitButton, UnsentFields },
});

export const useAppForm: typeof hook.useAppForm = (options) =>
  hook.useAppForm({
    ...FORM_OPTIONS,
    ...options,
    onSubmit: asPressed((sent) =>
      sentIn.get(sent.formApi.store) === generation() ? options?.onSubmit?.(sent) : undefined,
    ),
  });
export const { withForm } = hook;

/** Puts a refusal of the server under its field, or gives (`showRefusal`: says) the words for the whole form. */
export const { refuseFields, showRefusal } = refusals({ detailText, errorMessage }, (text) =>
  toast.error(text),
);
