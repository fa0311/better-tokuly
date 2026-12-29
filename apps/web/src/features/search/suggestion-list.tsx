import { Autocomplete } from "@base-ui/react/autocomplete";
import { useRouter } from "@tanstack/react-router";
import { search } from "@tokuly/api";
import { wherePath } from "@tokuly/core/map";
import { labelMeta, placeEmoji } from "@tokuly/core/places";
import { extraFlag, extraNumber, extraText, hitExtra, isKind, kindSlug } from "@tokuly/core/search";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { Clock, CornerDownLeft, Search, TrendingUp, X } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useRef,
} from "react";
import { useHandleOf, useNameOf, VerifiedMark } from "#/components/identity";
import { NavIcon } from "#/components/nav-icon";
import { Avatar } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";
import { useHasKeyboard } from "#/lib/media-query";
import { useTranslation } from "#/lib/use-translation";
import { COMMAND_NAMESPACES, type PaletteCommand } from "#/seams/commands";
import { useLocations } from "#/stores/locations";
import { useHistoryActions } from "./api";
import { hitHref } from "./hit-href";
import { IN_APP_NAMESPACES, type InAppEntry } from "./in-app";
import { KindTile } from "./kind-icon";
import type { Suggestion, SuggestionSection, SuggestionSectionId } from "./suggestions";

/** What a suggestion reads as in the field, for the combobox's own use (screen readers, typing ahead). */
function textOf(suggestion: Suggestion): string {
  switch (suggestion.type) {
    case "hit":
      return suggestion.hit.title;
    case "place":
      return suggestion.found.place.name;
    case "app":
      return suggestion.entry.label;
    case "command":
      return suggestion.command.label;
    default:
      return suggestion.query;
  }
}

/**
 * A search field with its suggestions: Base UI's `Autocomplete` (the WAI-ARIA
 * combobox). The field keeps the focus while the arrow keys walk the list
 * (virtual focus, `aria-activedescendant`); nothing is highlighted until an
 * arrow key is pressed or the pointer is over a line, so Enter searches for
 * what was typed — or opens the highlighted line. The list is ours to place
 * (`inline`): under the field, or inside the palette. The suggestions come
 * from the server already matched, so the combobox filters nothing and leaves
 * the text as typed (`mode="none"`). Put `SuggestionInput` and
 * `SuggestionList` inside.
 */
export function SuggestionRoot({
  sections,
  text,
  onText,
  open,
  onOpenChange,
  onChoose,
  onSubmit,
  children,
}: {
  sections: SuggestionSection[];
  text: string;
  onText(text: string): void;
  /** Whether the list is shown. */
  open: boolean;
  onOpenChange?(open: boolean): void;
  onChoose(suggestion: Suggestion): void;
  onSubmit(): void;
  children: ReactNode;
}) {
  const highlighted = useRef<Suggestion | undefined>(undefined);
  const suggestions = sections.flatMap((section) => section.items);
  const expanded = open && suggestions.length > 0;
  return (
    <ChoiceContext.Provider value={{ highlighted, expanded, onOpenChange, onChoose, onSubmit }}>
      <Autocomplete.Root
        items={suggestions}
        mode="none"
        inline
        open={open}
        onOpenChange={(next) => onOpenChange?.(next)}
        value={text}
        onValueChange={(next, details) => details.reason !== "item-press" && onText(next)}
        itemToStringValue={textOf}
        onItemHighlighted={(value) => {
          highlighted.current = value;
        }}
      >
        {children}
      </Autocomplete.Root>
    </ChoiceContext.Provider>
  );
}

const ChoiceContext = createContext<{
  highlighted: RefObject<Suggestion | undefined>;
  /** Whether the list is on screen (an inline list counts as always expanded to Base UI). */
  expanded: boolean;
  onOpenChange?(open: boolean): void;
  onChoose(suggestion: Suggestion): void;
  onSubmit(): void;
}>({
  highlighted: { current: undefined },
  expanded: false,
  onChoose: () => {},
  onSubmit: () => {},
});

/**
 * The field of a `SuggestionRoot`. Enter opens the highlighted line, or
 * searches for the text when none is; Escape closes the list when it is the
 * root's to close (an inline list leaves Escape to us, and a palette without
 * `onOpenChange` lets it close the dialog). Keys pressed while an input method
 * is composing (choosing kanji) are its own. Base UI calls an inline list
 * expanded for as long as it is mounted, so `aria-expanded` says whether ours
 * is shown.
 */
export function SuggestionInput({
  onKeyDown,
  ...props
}: ComponentProps<typeof Autocomplete.Input>) {
  const { highlighted, expanded, onOpenChange, onChoose, onSubmit } = useContext(ChoiceContext);
  return (
    <Autocomplete.Input
      {...props}
      aria-expanded={expanded}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && expanded && onOpenChange) {
          event.preventDefault();
          onOpenChange(false);
          return;
        }
        if (event.key !== "Enter" || isInputMethodKey(event)) return;
        // Our Enter, not the combobox's (which would put the line's text into the field).
        event.preventBaseUIHandler();
        event.preventDefault();
        const chosen = highlighted.current;
        if (chosen) onChoose(chosen);
        else onSubmit();
      }}
    />
  );
}

/**
 * Opens what a suggestion stands for: a result page for a query, a place's sheet on the map, the
 * subject's own page for any other hit.
 * `onMap`: it was asked on the map, so a friend who is on it is shown there.
 */
export function useOpenSuggestion(
  onSearch: (query: string) => void,
  { onMap = false }: { onMap?: boolean } = {},
): (suggestion: Suggestion) => void {
  const router = useRouter();
  const go = (href: string) => void router.navigate({ href });
  return (suggestion) => {
    switch (suggestion.type) {
      case "hit": {
        const { hit } = suggestion;
        const pinned =
          onMap &&
          hit.kind === search.SearchKind.USER &&
          useLocations.getState().friends[hit.id]?.position;
        if (pinned) go(`/map?friend=${encodeURIComponent(hit.id)}`);
        else go(hitHref(hit));
        return;
      }
      case "place":
        go(wherePath({ placeId: suggestion.found.place.id }) ?? "/map");
        return;
      case "app":
        go(suggestion.entry.open);
        return;
      case "command":
        go(suggestion.command.href);
        return;
      default:
        onSearch(suggestion.query);
    }
  };
}

/** The height of a line, and of the room a section keeps for one that is not there. */
const LINE_HEIGHT = "3.25rem";

/**
 * The suggestions of a `SuggestionRoot` as its listbox, in sections under their headings. A section
 * with a `room` takes it whether or not it has the lines, so an answer that arrives moves nothing.
 */
export function SuggestionList({
  label,
  sections,
  className,
}: {
  label: string;
  sections: SuggestionSection[];
  className?: string;
}) {
  const { t } = useTranslation("search");
  const headings: Record<SuggestionSectionId, string> = {
    recent: t("recent.title"),
    trending: t("trending.title"),
    app: t("sections.app"),
    commands: t("sections.commands"),
    people: t("sections.people"),
    places: t("sections.places"),
    communities: t("sections.communities"),
    posts: t("sections.posts"),
    search: t("sections.search"),
  };
  // The arrow keys walk the lines of every section as one list.
  const starts = sections.map((_, index) =>
    sections.slice(0, index).reduce((sum, section) => sum + section.items.length, 0),
  );
  return (
    <Autocomplete.List aria-label={label} className={cn("flex flex-col", className)}>
      {sections.map(({ id, items, room, pending }, index) =>
        room === undefined && items.length === 0 ? null : (
          <div key={id} role="presentation" data-section={id}>
            <p className="px-3 pt-3 pb-1 text-xs font-black text-ink-faint">{headings[id]}</p>
            <div
              role="presentation"
              style={room === undefined ? undefined : { height: `calc(${LINE_HEIGHT} * ${room})` }}
            >
              {items.map((suggestion, line) => (
                <SuggestionLine
                  key={suggestion.id}
                  suggestion={suggestion}
                  index={(starts[index] ?? 0) + line}
                />
              ))}
              {items.length === 0 && !pending && (
                <p
                  className="flex items-center px-3 text-sm text-ink-faint"
                  style={{ height: LINE_HEIGHT }}
                >
                  {t("sections.none")}
                </p>
              )}
            </div>
          </div>
        ),
      )}
    </Autocomplete.List>
  );
}

function SuggestionLine({ suggestion, index }: { suggestion: Suggestion; index: number }) {
  const { t } = useTranslation("search");
  const { forget } = useHistoryActions();
  const { onChoose } = useContext(ChoiceContext);
  return (
    <div
      role="presentation"
      className="group/line flex items-center rounded-2xl has-[[data-highlighted]]:bg-surface-2"
      style={{ height: LINE_HEIGHT }}
    >
      <Autocomplete.Item
        value={suggestion}
        index={index}
        onClick={(event) => {
          event.preventBaseUIHandler();
          onChoose(suggestion);
        }}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 outline-none"
      >
        <SuggestionFace suggestion={suggestion} />
      </Autocomplete.Item>
      {suggestion.type === "query" && suggestion.recentId && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={t("recent.forget", { query: suggestion.query })}
          // Keep the field focused: the list stays while a line is forgotten.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => forget.mutate(suggestion.recentId as string)}
          className="mr-1.5 grid size-9 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-3 hover:text-ink"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

const iconTile = "grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink-soft";

function SuggestionFace({ suggestion }: { suggestion: Suggestion }) {
  const { t } = useTranslation("search");
  const keyboard = useHasKeyboard();
  if (suggestion.type === "search") {
    return (
      <>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-on-brand">
          <Search className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1 truncate font-bold">
          {t("suggest.searchFor", { query: suggestion.query })}
        </span>
        {keyboard && (
          <CornerDownLeft
            className="hidden size-4 shrink-0 text-ink-faint group-has-[[data-highlighted]]/line:block"
            aria-hidden
          />
        )}
      </>
    );
  }
  if (suggestion.type === "app") return <InAppFace entry={suggestion.entry} />;
  if (suggestion.type === "place") return <PlaceFace found={suggestion.found} />;
  if (suggestion.type === "command") return <CommandFace command={suggestion.command} />;
  if (suggestion.type === "query") {
    return (
      <>
        {suggestion.source === "trending" ? (
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-xl text-sm font-black tabular-nums",
              (suggestion.rank ?? 9) <= 3 ? "bg-pink text-white" : "bg-surface-2 text-ink-soft",
            )}
          >
            {suggestion.rank}
          </span>
        ) : (
          <span className={iconTile}>
            {suggestion.source === "recent" ? (
              <Clock className="size-[18px]" />
            ) : (
              <TrendingUp className="size-[18px]" />
            )}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate font-bold">{suggestion.query}</span>
        <span className="sr-only">{t(`suggest.source.${suggestion.source}`)}</span>
      </>
    );
  }
  return <HitFace hit={suggestion.hit} />;
}

/** An area or a setting in one line: its icon, its name and what it belongs to. */
export function InAppFace({ entry }: { entry: InAppEntry }) {
  const { t } = useTranslation(IN_APP_NAMESPACES, { useSuspense: false });
  const detail = entry.within ?? entry.hint;
  return (
    <>
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl border-2 border-ink text-[#17122b]",
          TINT_CLASS[entry.tint],
        )}
      >
        <NavIcon name={entry.icon} className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{t(entry.label)}</span>
        {detail && <span className="block truncate text-xs text-ink-soft">{t(detail)}</span>}
      </span>
    </>
  );
}

/** A place near where the map looks, in one line: its emoji, its name and where it is. */
function PlaceFace({ found }: { found: Extract<Suggestion, { type: "place" }>["found"] }) {
  const { t } = useTranslation("search");
  const { place, address } = found;
  return (
    <>
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl border-2 border-ink text-lg",
          labelMeta(place.label).tint,
        )}
        aria-hidden
      >
        {placeEmoji(place)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{place.name}</span>
        <span className="block truncate text-xs text-ink-soft">{address || t("kinds.places")}</span>
      </span>
    </>
  );
}

/** A command in one line: its icon, its name and what it does. */
function CommandFace({ command }: { command: PaletteCommand }) {
  const { t } = useTranslation(COMMAND_NAMESPACES, { useSuspense: false });
  const Icon = command.icon;
  return (
    <>
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl border-2 border-ink text-[#17122b]",
          command.tint,
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1 truncate font-bold">{t(command.label)}</span>
      {command.hint && (
        <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-black text-ink-soft">
          {t(command.hint)}
        </span>
      )}
    </>
  );
}

/** A top hit in one line: its picture (or its kind's icon), its name and what it is. */
function HitFace({ hit }: { hit: search.SearchHit }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("search");
  const extra = hitExtra(hit);
  const kindName = isKind(hit.kind) ? t(`kinds.${kindSlug(hit.kind)}`) : "";
  let detail = kindName;
  if (hit.kind === search.SearchKind.USER || hit.kind === search.SearchKind.CHANNEL) {
    const handle = extraText(extra, "handle");
    const shown =
      hit.kind === search.SearchKind.USER
        ? handleOf({ user: { ...hit.owner, handle: handle || hit.owner?.handle } })
        : handleOf({ channel: { handle } });
    detail = shown ? `${shown} · ${kindName}` : kindName;
  } else if (hit.kind === search.SearchKind.HASHTAG) {
    const count = extraNumber(extra, "note_count");
    detail = count === undefined ? kindName : t("hit.noteCount", { count });
  } else if (hit.owner && !hit.owner.deleted) {
    detail = `${kindName} · ${nameOf({ user: hit.owner })}`;
  }
  return (
    <>
      {hit.kind === search.SearchKind.USER && hit.owner ? (
        <Avatar user={hit.owner} size="sm" className="mx-0.5" />
      ) : hit.imageUrl ? (
        <img
          src={hit.imageUrl}
          alt=""
          className="size-9 shrink-0 rounded-xl bg-surface-3 object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      ) : (
        <KindTile kind={hit.kind} className="size-9 rounded-xl" iconClassName="size-[18px]" />
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1">
          <span className="truncate font-bold">{hit.title}</span>
          {extraFlag(extra, "verified") && <VerifiedMark />}
        </span>
        <span className="block truncate text-xs text-ink-soft">{detail}</span>
      </span>
    </>
  );
}
