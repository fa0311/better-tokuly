import {
  FIELD_KINDS,
  type FieldKind,
  type FieldKindRule,
  readAs,
  shownAs,
  standsAsTyped,
} from "@tokuly/core/form/kinds";
import { type TypedNumber, typeNumber } from "@tokuly/core/form/number";
import {
  createContext,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
  use,
  useId,
  useState,
} from "react";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { isInputMethodKey } from "#/lib/input-method";
import { hasKeyboard } from "#/lib/media-query";

const control =
  "w-full rounded-control border-2 border-line bg-surface px-4 text-[15px] text-ink placeholder:text-ink-faint " +
  "transition-colors focus:border-brand focus:outline-none disabled:opacity-60 aria-invalid:border-danger";

interface FieldShellProps {
  label?: ReactNode;
  /** Help text under the control. */
  hint?: ReactNode;
  /**
   * What is wrong; also marks the control invalid. A field given it, `undefined` while nothing is
   * wrong, keeps a line for it from the start. A field that never has one leaves it out.
   */
  error?: ReactNode;
  className?: string;
}

/**
 * The room under a control: its hint, and what is wrong in the hint's place. What it takes is
 * decided before anything is wrong (a line, or the hint's own lines when it has more), so nothing
 * around it moves when an error comes or goes. An error that needs a second line writes it into
 * the space before the next thing: 12 px (`gap-3`) are enough.
 */
export function FieldMessage({
  id,
  hint,
  error,
}: {
  id?: string;
  hint?: ReactNode;
  error?: ReactNode;
}) {
  return (
    <div className="relative min-h-5 px-1 text-xs">
      {hint && (
        <p id={id && `${id}-hint`} className={cn("text-ink-faint", error && "invisible")}>
          {hint}
        </p>
      )}
      {error && <FieldError id={id}>{error}</FieldError>}
    </div>
  );
}

/** Laid over the room kept for it, whose height it never decides. */
function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p
      id={id && `${id}-error`}
      role="alert"
      data-field-error=""
      className="absolute inset-x-1 top-0 text-xs font-bold text-danger"
    >
      {children}
    </p>
  );
}

const InRow = createContext(false);

/**
 * Controls side by side of which one can be wrong: they share one line under all of them, as wide
 * as the row, for the first error among them. A button beside the field stays level with it.
 */
export function FieldRow({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <InRow value={true}>
      <div className="relative pb-6.5 [&_[data-field-error]]:top-auto [&_[data-field-error]]:bottom-0 [&_[data-field-error]]:h-5">
        <div
          className={cn(
            "[&>:has([data-field-error])~*_[data-field-error]]:hidden",
            className ?? "flex items-end gap-2",
          )}
        >
          {children}
        </div>
      </div>
    </InRow>
  );
}

function FieldShell({
  label,
  hint,
  error,
  fallible,
  className,
  id,
  children,
}: FieldShellProps & { id: string; fallible: boolean; children: ReactNode }) {
  const inRow = use(InRow);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="px-1 text-sm font-bold text-ink-soft">
          {label}
        </label>
      )}
      {children}
      {fallible && !inRow ? (
        <FieldMessage id={id} hint={hint} error={error} />
      ) : (
        <>
          {hint && (
            <p id={`${id}-hint`} className="px-1 text-xs text-ink-faint">
              {hint}
            </p>
          )}
          {error && <FieldError id={id}>{error}</FieldError>}
        </>
      )}
    </div>
  );
}

/** What the kind of a field decides: no screen sets one of these by itself. */
type OfKind = "inputMode" | "autoCapitalize" | "autoCorrect" | "spellCheck";

/**
 * The attributes of a kind of field, for an input that is not a `TextField`. Not `type="email"` nor
 * `type="url"`: the browser would refuse a Japanese address before the form's own rule is asked, and
 * `inputMode` brings the same keyboard.
 */
function keyboardOf(kind: FieldKind, revealed = false) {
  const rule: FieldKindRule = FIELD_KINDS[kind];
  return {
    type: rule.secret && !revealed ? "password" : "text",
    inputMode: rule.inputMode,
    autoCapitalize: rule.autoCapitalize,
    autoComplete: rule.autoComplete,
    autoCorrect: "off",
    spellCheck: false,
  } as const;
}

interface KindInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | OfKind> {
  /**
   * What is typed into it (`@tokuly/core/form/kinds`), where that is not somebody's own words: it decides
   * the phone's keyboard and what is filled in. `autoComplete` says it more closely where it has to.
   */
  kind?: FieldKind;
  value?: string;
  /** What is typed says this, read as the `kind` is (`readAs`). */
  onText?: (text: string) => void;
  /** What the field keeps of what is typed (`handleInput`). */
  input?: (text: string) => string;
  /** A `kind` that is hidden shows what is typed. */
  revealed?: boolean;
  /**
   * What is not text. A number is a `kind`: the browser's own drops digits typed in full width, and
   * changes under the wheel.
   */
  type?: "date" | "time" | "datetime-local" | "month" | "color" | "text";
  /**
   * What the phone's keyboard writes on its Enter. `done` is for a field no form sends: the key puts the
   * keyboard away, and what stands under it is in view again.
   */
  enterKeyHint?: InputHTMLAttributes<HTMLInputElement>["enterKeyHint"];
  /** The input itself, to put the focus in it. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * The input of a `kind`, without a label or a look: for one that stands in a row of its own, where a
 * `TextField` has no place.
 */
export function KindInput({
  kind,
  revealed,
  value,
  onText,
  input,
  onChange,
  onKeyDown,
  onBlur,
  ...props
}: KindInputProps) {
  const says = (text: string) => (input ?? String)(readAs(kind, text));
  const [typed, setTyped] = useState<string>();
  return (
    <input
      {...(kind && keyboardOf(kind, revealed))}
      {...props}
      value={value === undefined ? undefined : shownAs(value, typed, says)}
      onChange={(event) => {
        const text = event.target.value;
        setTyped(onText && standsAsTyped(text) ? text : undefined);
        onText?.(says(text));
        onChange?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (props.enterKeyHint !== "done" || event.key !== "Enter") return;
        if (!isInputMethodKey(event) && !hasKeyboard()) event.currentTarget.blur();
      }}
      onBlur={(event) => {
        setTyped(undefined);
        onBlur?.(event);
      }}
    />
  );
}

export interface TextFieldProps extends Omit<KindInputProps, "className">, FieldShellProps {
  /** Element rendered inside the control on the right (e.g. a show-password toggle). */
  trailing?: ReactNode;
}

/** `autoFocus` focuses the field as it appears without moving the page (`focusOnOpen`). */
export function TextField(given: TextFieldProps) {
  const { label, hint, error, className, trailing, id, autoFocus, ...props } = given;
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      fallible={"error" in given}
      className={className}
      id={fieldId}
    >
      <div className="relative">
        <KindInput
          ref={autoFocus ? focusOnOpen : undefined}
          id={fieldId}
          className={cn(control, "h-12", trailing && "pr-12")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>
        )}
      </div>
    </FieldShell>
  );
}

interface NumberProps extends Pick<KindInputProps, "onBlur" | "onKeyDown"> {
  value: number;
  min: number;
  max: number;
  /** Called with a number within the bounds, at every key that changes it. */
  onNumber(value: number): void;
}

/** What a number held within bounds gives its input: it stands as typed until the field is left, or sent. */
function useNumber({ value, min, max, onNumber, onBlur, onKeyDown }: NumberProps) {
  const [typed, setTyped] = useState<TypedNumber>();
  return {
    kind: "whole",
    value: typed?.text ?? String(value),
    onText: (text) => {
      const next = typeNumber(text, { typed, value, min, max });
      setTyped(next.typed);
      if (next.value !== value) onNumber(next.value);
    },
    onBlur: (event) => {
      setTyped(undefined);
      onBlur?.(event);
    },
    onKeyDown: (event) => {
      onKeyDown?.(event);
      if (event.key === "Enter" && !isInputMethodKey(event)) setTyped(undefined);
    },
  } as const satisfies KindInputProps;
}

/** The bare input of a whole number within bounds, as `KindInput` is of a kind. */
export function NumberInput({
  value,
  min,
  max,
  onNumber,
  onBlur,
  onKeyDown,
  ...props
}: NumberProps & Omit<KindInputProps, "kind" | "onText" | keyof NumberProps>) {
  const number = useNumber({ value, min, max, onNumber, onBlur, onKeyDown });
  return <KindInput {...props} {...number} />;
}

/** The field of a whole number within bounds, kept as it is changed (`@tokuly/core/form/number`). */
export function NumberField({
  value,
  min,
  max,
  onNumber,
  onBlur,
  onKeyDown,
  ...props
}: NumberProps & Omit<TextFieldProps, "kind" | "onText" | keyof NumberProps>) {
  const number = useNumber({ value, min, max, onNumber, onBlur, onKeyDown });
  return <TextField {...props} {...number} />;
}

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className" | OfKind>,
    FieldShellProps {
  /** As a `TextField`'s. */
  kind?: FieldKind;
}

/** `autoFocus` focuses the field as it appears without moving the page (`focusOnOpen`). */
export function TextArea(given: TextAreaProps) {
  const { label, hint, error, className, id, autoFocus, kind, ...props } = given;
  const { type: _, ...keyboard } = keyboardOf(kind ?? "verbatim");
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      fallible={"error" in given}
      className={className}
      id={fieldId}
    >
      <textarea
        ref={autoFocus ? focusOnOpen : undefined}
        id={fieldId}
        className={cn(control, "min-h-24 resize-y py-3 leading-relaxed")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...(kind && keyboard)}
        {...props}
      />
    </FieldShell>
  );
}
