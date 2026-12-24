import {
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
  useId,
} from "react";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";

const control =
  "w-full rounded-control border-2 border-line bg-surface px-4 text-[15px] text-ink placeholder:text-ink-faint " +
  "transition-colors focus:border-brand focus:outline-none disabled:opacity-60 aria-invalid:border-danger";

interface FieldShellProps {
  label?: ReactNode;
  /** Help text under the control. */
  hint?: ReactNode;
  /** Error text; also marks the control invalid. */
  error?: ReactNode;
  /** Keeps room for two lines under the control: a text that comes, goes or grows there moves nothing. */
  twoLines?: boolean;
  className?: string;
}

function FieldShell({
  label,
  hint,
  error,
  twoLines,
  className,
  id,
  children,
}: FieldShellProps & { id: string; children: ReactNode }) {
  const under = error ? (
    <p id={`${id}-error`} role="alert" className="px-1 text-sm font-normal text-danger">
      {error}
    </p>
  ) : (
    hint && (
      <p id={`${id}-hint`} className="px-1 text-xs text-ink-faint">
        {hint}
      </p>
    )
  );
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="px-1 text-sm font-bold text-ink-soft">
          {label}
        </label>
      )}
      {children}
      {twoLines ? <div className="min-h-10">{under}</div> : under}
    </div>
  );
}

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className">,
    FieldShellProps {
  /** Element rendered inside the control on the right (e.g. a show-password toggle). */
  trailing?: ReactNode;
  /** The input itself, to put the focus in it. */
  ref?: Ref<HTMLInputElement>;
}

/** `autoFocus` focuses the field as it appears without moving the page (`focusOnOpen`). */
export function TextField({
  label,
  hint,
  error,
  twoLines,
  className,
  trailing,
  id,
  autoFocus,
  ...props
}: TextFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      twoLines={twoLines}
      className={className}
      id={fieldId}
    >
      <div className="relative">
        <input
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

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">,
    FieldShellProps {}

/** `autoFocus` focuses the field as it appears without moving the page (`focusOnOpen`). */
export function TextArea({
  label,
  hint,
  error,
  twoLines,
  className,
  id,
  autoFocus,
  ...props
}: TextAreaProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      twoLines={twoLines}
      className={className}
      id={fieldId}
    >
      <textarea
        ref={autoFocus ? focusOnOpen : undefined}
        id={fieldId}
        className={cn(control, "min-h-24 resize-y py-3 leading-relaxed")}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...props}
      />
    </FieldShell>
  );
}
