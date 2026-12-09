import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { MAX_QUERY_LENGTH } from "@tokuly/core/search";
import { ArrowDown, ArrowUp, CornerDownLeft, Search, X } from "lucide-react";
import { type ReactNode, type RefObject, useRef, useState } from "react";
import { Modal } from "#/components/ui/dialog";
import { Spinner } from "#/components/ui/spinner";
import { useStaffAccess } from "#/features/admin";
import { useTranslation } from "#/lib/use-translation";
import { COMMAND_NAMESPACES, PALETTE_COMMANDS } from "#/seams/commands";
import { HUB_NAMESPACES, HUB_TILES } from "#/seams/hub";
import { submitSearch } from "./api";
import { useHasKeyboard } from "./hooks";
import { closeQuickSearch, usePalette } from "./palette";
import {
  SuggestionInput,
  SuggestionList,
  SuggestionRoot,
  useOpenSuggestion,
} from "./suggestion-list";
import { commandSuggestions, destinationSuggestions } from "./suggestions";
import { useSuggestions } from "./typeahead";

/**
 * Quick search: a command palette that answers while typing and jumps
 * straight to a person, a tag or a result page. Mounted once for the whole
 * app (`background.tsx`); open it with Cmd/Ctrl+K, "/" or `openQuickSearch()`.
 */
export function QuickSearch() {
  const { t } = useTranslation("search");
  const open = usePalette((state) => state.open);
  const field = useRef<HTMLInputElement>(null);
  return (
    <Modal
      open={open}
      onOpenChange={(next) => usePalette.setState({ open: next })}
      label={t("palette.title")}
      initialFocus={field}
      data-testid="quick-search"
      // A field at the top and the keyboard under it: the sheet takes the height it can.
      sheetClassName="h-[92dvh]"
      className="top-[12vh] max-h-[70dvh] w-[min(40rem,calc(100vw-2rem))] translate-y-0"
    >
      <Palette field={field} />
    </Modal>
  );
}

/** The inside of the palette; mounted while it is open, so each opening starts fresh. */
function Palette({ field }: { field: RefObject<HTMLInputElement | null> }) {
  const { t } = useTranslation("search");
  const { t: tileName } = useTranslation(HUB_NAMESPACES, { useSuspense: false });
  const { t: commandText } = useTranslation(COMMAND_NAMESPACES, { useSuspense: false });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const keyboard = useHasKeyboard();
  const [text, setText] = useState(() => usePalette.getState().query);
  const typeahead = useSuggestions(text);
  const isStaff = useStaffAccess().staff;
  // Parts of the app come first: the palette is also the launcher.
  const suggestions = [
    ...destinationSuggestions(
      text,
      HUB_TILES.filter((tile) => isStaff || !tile.staffOnly),
      (tile) => tileName(tile.label),
    ),
    ...commandSuggestions(text, PALETTE_COMMANDS, (key) => commandText(key)),
    ...typeahead.suggestions,
  ];
  const loading = typeahead.loading;

  const runSearch = (query: string) => {
    const next = query.trim();
    if (!next) return;
    submitSearch(queryClient, next);
    closeQuickSearch();
    void navigate({ to: "/search", search: { q: next } });
  };
  const openSuggestion = useOpenSuggestion(runSearch);
  const choose: typeof openSuggestion = (suggestion) => {
    closeQuickSearch();
    openSuggestion(suggestion);
  };

  return (
    // The list is always there, under the field: Escape closes the palette itself (its dialog).
    <SuggestionRoot
      suggestions={suggestions}
      text={text}
      onText={setText}
      open
      onChoose={choose}
      onSubmit={() => runSearch(text)}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 border-b-2 border-line pr-3 pl-5">
        <Search className="size-5 shrink-0 text-ink-soft" aria-hidden />
        <SuggestionInput
          ref={field}
          aria-label={t("palette.title")}
          placeholder={t("palette.placeholder")}
          maxLength={MAX_QUERY_LENGTH}
          enterKeyHint="search"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent text-[17px] font-bold outline-none placeholder:font-normal placeholder:text-ink-faint"
        />
        {loading && <Spinner className="size-5 shrink-0 text-ink-faint" />}
        <button
          type="button"
          onClick={closeQuickSearch}
          aria-label={t("palette.close")}
          className="grid size-11 shrink-0 place-items-center rounded-full px-2 text-ink-soft hover:bg-surface-2"
        >
          {keyboard ? <Keycap>esc</Keycap> : <X className="size-5" />}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
        {suggestions.length > 0 ? (
          <SuggestionList label={t("suggest.label")} suggestions={suggestions} />
        ) : (
          <p className="px-4 py-8 text-center text-sm leading-relaxed text-ink-soft">
            {t("palette.hint")}
          </p>
        )}
      </div>
      <footer className="flex shrink-0 items-center gap-4 border-t-2 border-line px-5 py-2.5 text-xs font-bold text-ink-faint pb-safe sm:pb-2.5">
        {keyboard && (
          <>
            <span className="inline-flex items-center gap-1">
              <Keycap>
                <ArrowUp className="size-3" />
              </Keycap>
              <Keycap>
                <ArrowDown className="size-3" />
              </Keycap>
              {t("palette.keys.move")}
            </span>
            <span className="inline-flex items-center gap-1">
              <Keycap>
                <CornerDownLeft className="size-3" />
              </Keycap>
              {t("palette.keys.open")}
            </span>
          </>
        )}
        <Link
          to="/search"
          onClick={closeQuickSearch}
          className="ml-auto text-brand hover:underline"
        >
          {t("palette.openPage")}
        </Link>
      </footer>
    </SuggestionRoot>
  );
}

function Keycap({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-5 min-w-5 place-items-center rounded-md border-2 border-line bg-surface-2 px-1 font-sans text-[10px] font-black text-ink-soft">
      {children}
    </kbd>
  );
}
