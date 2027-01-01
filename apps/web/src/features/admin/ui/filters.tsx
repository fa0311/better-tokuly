import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useState } from "react";
import { KindInput } from "#/components/ui/field";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";

export interface FilterOption<T extends string> {
  value: T;
  label: string;
}

const control =
  "h-12 w-full rounded-control border-2 border-line bg-surface text-sm font-bold text-ink focus:border-brand focus:outline-none";

const caption = "px-1 text-[11px] font-bold text-ink-faint";

/** A person, an ID or a time among the filters has the row to itself on a phone: half of it cuts a name to its first letters and a time at its hour. */
const wholeRow = "max-md:col-span-full";

/** A caption above a control that labels itself (a user picker) in a filter row. */
export function FilterField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", wholeRow, className)}>
      <span className={caption}>{label}</span>
      {children}
    </div>
  );
}

/** A dropdown for filter rows, as high as the other fields of the row. */
export function FilterSelect<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange(value: T): void;
  options: FilterOption<T>[];
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className={caption}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className={cn(control, "truncate px-3")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A date-time input in a filter row; every change applies at once. */
export function FilterInput({
  label,
  value,
  onChange,
  type,
  className,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
  type: "datetime-local";
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", wholeRow, className)}>
      <label htmlFor={id} className={caption}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(control, "px-3 font-normal")}
      />
    </div>
  );
}

/**
 * A typed filter (an ID, a name) that applies when the typing is done: on
 * Enter or when the field is left. Applying on every keystroke would move the
 * address while someone is still typing.
 */
export function FilterTextInput({
  label,
  value,
  onCommit,
  placeholder,
  className,
}: {
  label: string /** The applied value. */;
  value: string;
  onCommit(value: string): void;
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  const [text, setText] = useState(value);
  // A filter cleared or set from elsewhere (reset, a link) shows in the field.
  useEffect(() => setText(value), [value]);
  const commit = () => {
    const said = text.trim();
    if (said !== value) onCommit(said);
  };
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className={caption}>
        {label}
      </label>
      <KindInput
        kind="key"
        id={id}
        value={text}
        onText={setText}
        onBlur={commit}
        onKeyDown={(event) => event.key === "Enter" && !isInputMethodKey(event) && commit()}
        placeholder={placeholder}
        className={cn(control, "px-3 font-normal placeholder:text-ink-faint")}
      />
    </div>
  );
}

/** A chosen filter value that can be removed (a picked user, a pinned ID). */
export function FilterToken({
  label,
  children,
  onClear,
  clearLabel,
}: {
  label: string;
  children: ReactNode;
  onClear(): void;
  clearLabel: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", wholeRow)}>
      <span className={caption}>{label}</span>
      <span className="flex h-12 min-w-0 items-center gap-1 rounded-control border-2 border-brand bg-brand-soft pr-1 pl-3 text-sm">
        <span className="min-w-0 flex-1 truncate">{children}</span>
        <button
          type="button"
          aria-label={clearLabel}
          onClick={onClear}
          className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-surface"
        >
          <X className="size-4" />
        </button>
      </span>
    </div>
  );
}
