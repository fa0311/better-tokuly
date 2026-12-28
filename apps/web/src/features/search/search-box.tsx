import type { search } from "@tokuly/api";
import { MAX_QUERY_LENGTH } from "@tokuly/core/search";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { SearchFrame, searchInputClass } from "#/components/ui/search-field";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { useTranslation } from "#/lib/use-translation";
import { SEARCH_BOX_ATTRIBUTE } from "./palette";
import {
  SuggestionInput,
  SuggestionList,
  SuggestionRoot,
  useOpenSuggestion,
} from "./suggestion-list";
import { useSuggestions } from "./typeahead";

/**
 * The search field of `/search`: answers while typing with areas, settings and
 * things to jump to (a combobox, `SuggestionRoot`): arrow keys walk the list,
 * Enter searches for the text or opens the highlighted line, Escape closes the
 * list.
 */
export function SearchBox({
  query,
  kind,
  onSearch,
  autoFocus,
  className,
}: {
  /** The query the page shows (from the address); the field follows it. */
  query: string;
  /** The open tab: typeahead hits are limited to it. */
  kind?: search.SearchKind;
  onSearch(query: string): void;
  autoFocus?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("search");
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(query);
  const [open, setOpen] = useState(false);
  // Back, forward and links change the query from outside: the field shows it.
  const [applied, setApplied] = useState(query);
  if (applied !== query) {
    setApplied(query);
    setText(query);
  }

  // Before a first search the page under the field already shows recent searches and trends.
  const { sections, loading } = useSuggestions(text, {
    kind,
    idle: query !== "",
    enabled: open,
  });
  const submit = (value: string) => {
    const next = value.trim();
    setOpen(false);
    if (!next) return;
    setText(next);
    input.current?.blur();
    onSearch(next);
  };
  const openSuggestion = useOpenSuggestion(submit);
  const choose: typeof openSuggestion = (suggestion) => {
    setOpen(false);
    input.current?.blur();
    openSuggestion(suggestion);
  };
  const expanded = open && sections.some((section) => section.items.length > 0);
  // The explore page exists to be typed into.
  useEffect(() => {
    if (autoFocus) focusOnOpen(input.current);
  }, [autoFocus]);

  return (
    <SuggestionRoot
      sections={open ? sections : []}
      text={text}
      onText={(next) => {
        setText(next);
        setOpen(true);
      }}
      open={expanded}
      // Escape closes the list; the field stays as it is.
      onOpenChange={(next) => !next && setOpen(false)}
      onChoose={choose}
      onSubmit={() => submit(text)}
    >
      <search className={cn("relative block", className)}>
        <form
          method="post"
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            submit(text);
          }}
        >
          <SearchFrame
            busy={loading && open}
            onClear={
              text !== "" &&
              (() => {
                setText("");
                setOpen(true);
                input.current?.focus();
              })
            }
          >
            <SuggestionInput
              ref={input}
              {...{ [SEARCH_BOX_ATTRIBUTE]: "" }}
              aria-label={t("box.label")}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              placeholder={t("box.placeholder")}
              maxLength={MAX_QUERY_LENGTH}
              enterKeyHint="search"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className={searchInputClass}
            />
          </SearchFrame>
        </form>
        {expanded && (
          <div className="sticker absolute inset-x-0 top-full z-30 mt-2 max-h-[min(26rem,60dvh)] overflow-y-auto rounded-3xl bg-surface p-1.5">
            <SuggestionList label={t("suggest.label")} sections={sections} />
          </div>
        )}
      </search>
    </SuggestionRoot>
  );
}
