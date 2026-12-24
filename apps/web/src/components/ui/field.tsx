import {
  createContext,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
  use,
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

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className">,
    FieldShellProps {
  /** Element rendered inside the control on the right (e.g. a show-password toggle). */
  trailing?: ReactNode;
  /** The input itself, to put the focus in it. */
  ref?: Ref<HTMLInputElement>;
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
export function TextArea(given: TextAreaProps) {
  const { label, hint, error, className, id, autoFocus, ...props } = given;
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
        {...props}
      />
    </FieldShell>
  );
}
