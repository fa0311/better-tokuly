import { type InputHTMLAttributes, type ReactNode, useId } from "react";

const CONTROL =
  "h-11 rounded-control border-2 border-line bg-surface px-3 font-medium focus:border-brand";

/**
 * A labelled text or number input, with a hint below, or what is wrong with
 * it in its place. Both are outside the label: they describe the field
 * (`aria-describedby`) and are no part of its name.
 */
export function TextInput({
  label,
  hint,
  error,
  ...input
}: { label: string; hint?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const below = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        {label}
        <input
          className={CONTROL}
          aria-invalid={error ? true : undefined}
          aria-describedby={below ? `${id}-below` : undefined}
          {...input}
        />
      </label>
      {error ? (
        <span id={`${id}-below`} role="alert" className="text-xs font-bold text-danger">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-below`} className="text-xs font-medium text-ink-soft">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

/** A labelled choice among a few options. */
export function SelectInput({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange(value: string): void;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-bold">
      {label}
      <select className={CONTROL} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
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
        className="size-4 accent-[var(--brand)]"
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
