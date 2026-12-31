import { Search, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { isInputMethodKey } from "#/lib/input-method";
import { STANDS_ON_TOP } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";

/** How the input of a `SearchFrame` looks: it has no box of its own. */
export const searchInputClass =
  "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-faint [&::-webkit-search-cancel-button]:hidden";

/**
 * The box of every search field: one height, the glass at its start, and the button that clears it
 * at its end while something is typed. An input with a list of suggestions (`Autocomplete`,
 * `SuggestionInput`) goes inside as it is; anything else is a `SearchField`.
 */
export function SearchFrame({
  onClear,
  busy = false,
  className,
  children,
}: {
  /** Empties the field: given while something is typed. */
  onClear?: (() => void) | false;
  /** The answer to what is typed is on its way. */
  busy?: boolean;
  className?: string;
  /** The input. */
  children: ReactNode;
}) {
  const { t } = useTranslation("common");
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the input is the child; it names itself.
    <label
      className={cn(
        STANDS_ON_TOP,
        "flex h-12 items-center gap-2 rounded-full border-2 border-line bg-surface pr-0.5 pl-4 focus-within:border-brand",
        className,
      )}
    >
      <Search className="size-5 shrink-0 text-ink-faint" aria-hidden />
      {children}
      {busy && <Spinner className="size-5 shrink-0 text-ink-faint" />}
      {onClear ? (
        <button
          type="button"
          aria-label={t("actions.clearText")}
          // The field keeps the focus it has: clearing is the start of typing something else.
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClear}
          className="group grid size-10 shrink-0 place-items-center rounded-full text-ink-soft"
        >
          <span className="grid size-8 place-items-center rounded-full group-hover:bg-surface-2">
            <X className="size-4" />
          </span>
        </button>
      ) : (
        // Its room is there from the start: the words do not shift as the first is typed.
        <span className="size-10 shrink-0" />
      )}
    </label>
  );
}

/**
 * A search over what the page or the list lists (the app has the same component). `onChange`
 * follows the typing; `onSubmit` comes with Enter, `onCommit` when the field is left too, which is
 * when an address takes the search. `placeholder` says what is searched, and names the field unless
 * `label` does.
 */
export function SearchField({
  value,
  onChange,
  onCommit,
  onSubmit,
  placeholder,
  label = placeholder,
  autoFocus = false,
  busy,
  className,
  ref,
  ...props
}: Omit<
  ComponentProps<"input">,
  "value" | "onChange" | "onSubmit" | "placeholder" | "autoFocus" | "type" | "aria-label"
> & {
  value: string;
  onChange(value: string): void;
  onCommit?(): void;
  onSubmit?(): void;
  placeholder?: string;
  label?: string;
  /** Only where the person came to type. */
  autoFocus?: boolean;
  busy?: boolean;
  ref?: Ref<HTMLInputElement>;
}) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  useEffect(() => {
    if (autoFocus) focusOnOpen(input.current);
  }, [autoFocus]);
  return (
    <SearchFrame onClear={value !== "" && (() => onChange(""))} busy={busy} className={className}>
      <input
        maxLength={100}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        onBlur={onCommit}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || isInputMethodKey(event)) return;
          onSubmit?.();
          onCommit?.();
        }}
        {...props}
        type="search"
        ref={input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={searchInputClass}
      />
    </SearchFrame>
  );
}
