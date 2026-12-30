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
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  useId,
  useState,
} from "react";

const SHAPE = "h-11 min-w-0 rounded-control border-2 bg-surface px-3 font-medium";
const CONTROL = `${SHAPE} border-line focus:border-brand`;
/** A control whose value is refused: the border says so even while it has focus. */
const REFUSED = `${SHAPE} border-danger focus:border-danger`;

/** What the kind of a field says to the input, as on the web (`KindInput`). */
function ofKind(kind: FieldKind) {
  const rule: FieldKindRule = FIELD_KINDS[kind];
  return {
    type: rule.secret ? "password" : "text",
    inputMode: rule.inputMode,
    autoCapitalize: rule.autoCapitalize,
    autoComplete: rule.autoComplete,
    autoCorrect: "off",
    spellCheck: false,
  } as const;
}

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> {
  label: string;
  hint?: string;
  error?: string;
  /** What is typed into it (`@tokuly/core/form/kinds`), where that is not somebody's own words. */
  kind?: FieldKind;
  /** What is not text. A number is a `kind`: the browser's own drops digits typed in full width. */
  type?: "datetime-local";
  value: string;
  /** What is typed says this, read as the `kind` is (`readAs`). */
  onText?(text: string): void;
}

/**
 * A labelled text input, with an optional hint, or what is wrong
 * with it, below. Both are tied to the input by `aria-describedby`, so they
 * are read after its name rather than as part of it.
 */
export function TextInput({
  label,
  hint,
  error,
  kind,
  value,
  onText,
  onChange,
  onBlur,
  ...input
}: TextInputProps) {
  const id = useId();
  const [typed, setTyped] = useState<string>();
  const note = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5 text-sm font-bold">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={error ? REFUSED : CONTROL}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        {...(kind && ofKind(kind))}
        {...input}
        value={shownAs(value, typed, (text) => readAs(kind, text))}
        onChange={(event) => {
          const text = event.target.value;
          setTyped(onText && standsAsTyped(text) ? text : undefined);
          onText?.(readAs(kind, text));
          onChange?.(event);
        }}
        onBlur={(event) => {
          setTyped(undefined);
          onBlur?.(event);
        }}
      />
      {note && (
        <span
          id={`${id}-note`}
          className={error ? "text-xs font-bold text-danger" : "text-xs font-medium text-ink-soft"}
          role={error ? "alert" : undefined}
        >
          {note}
        </span>
      )}
    </div>
  );
}

/**
 * The field of a whole number within bounds (`@tokuly/core/form/number`): it stands as typed until it
 * is left, or sent. `onNumber` is called with a number within the bounds, at every key that changes it.
 */
export function NumberInput({
  label,
  hint,
  value,
  min,
  max,
  onNumber,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onNumber(value: number): void;
}) {
  const [typed, setTyped] = useState<TypedNumber>();
  return (
    <TextInput
      kind="whole"
      label={label}
      hint={hint}
      value={typed?.text ?? String(value)}
      onText={(text) => {
        const next = typeNumber(text, { typed, value, min, max });
        setTyped(next.typed);
        if (next.value !== value) onNumber(next.value);
      }}
      onBlur={() => setTyped(undefined)}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) setTyped(undefined);
      }}
    />
  );
}

/** A labelled choice among a few options, with an optional hint below. */
export function SelectInput({
  label,
  hint,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange(value: string): void;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5 text-sm font-bold">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        aria-describedby={hint ? `${id}-note` : undefined}
        className={`${CONTROL} disabled:opacity-50`}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && (
        <span id={`${id}-note`} className="text-xs font-medium text-ink-soft">
          {hint}
        </span>
      )}
    </div>
  );
}

/** A switch on a line of its own: its label on the left, an optional hint below. */
export function CheckRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange(checked: boolean): void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-xl px-1 py-2 text-sm font-bold">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-[var(--brand)]"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="flex flex-col">
        {label}
        {hint && <span className="text-xs font-medium text-ink-soft">{hint}</span>}
      </span>
    </label>
  );
}

/** Two fields side by side where there is room. */
export function Pair({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

/** A labelled text of several lines. */
export function TextBox({
  label,
  ...input
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-bold">
      {label}
      <textarea
        className="min-h-28 rounded-control border-2 border-line bg-surface px-3 py-2 font-medium focus:border-brand"
        {...input}
      />
    </label>
  );
}
