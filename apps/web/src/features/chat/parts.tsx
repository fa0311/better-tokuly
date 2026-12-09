import { Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { useMediaQuery } from "#/lib/media-query";
import { useTranslation } from "#/lib/use-translation";

/** Small building blocks shared by the chat screens. */

export function SearchField({
  value,
  onChange,
  placeholder,
  autoFocus,
  className,
}: {
  value: string;
  onChange(value: string): void;
  placeholder: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("chat");
  return (
    <label
      className={cn(
        "flex h-11 items-center gap-2 rounded-full border-2 border-line bg-surface px-4 focus-within:border-brand",
        className,
      )}
    >
      <Search className="size-[18px] shrink-0 text-ink-faint" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        // A search the person just opened is where they want to type.
        ref={autoFocus ? focusOnOpen : undefined}
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-faint"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
      {value && (
        <button
          type="button"
          aria-label={t("actions.clear")}
          onClick={() => onChange("")}
          className="grid size-6 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2 hover:text-ink"
        >
          <X className="size-4" />
        </button>
      )}
    </label>
  );
}

/** Heading of a group of rows. */
export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn("px-3 pt-3 pb-1 text-xs font-black text-ink-faint", className)}>
      {children}
    </h2>
  );
}

/** Wide enough for the two-pane layout (the `md` breakpoint). */
export function useWide(): boolean {
  return useMediaQuery("(min-width: 768px)");
}

/** A pointer that can hover: quick actions appear next to the message instead of in a sheet. */
export function useHover(): boolean {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}
