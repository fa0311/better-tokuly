import type {
  AppSuggestion,
  SearchSuggestion,
  SuggestionSection as Section,
  SuggestionSectionId as SectionId,
} from "@tokuly/core/search";
import type { PaletteCommand } from "#/seams/commands";
import type { InAppEntry } from "./in-app";

/** The sections of a suggestion list: search's own (`@tokuly/core/search`), and things to do. */
export type SuggestionSectionId = SectionId | "commands";

/** One line of the suggestion list under a search field. */
export type Suggestion =
  | SearchSuggestion
  /** A part of the app itself or a setting: the wallet, the question box, who may message me… */
  | AppSuggestion<InAppEntry>
  /** Something to do (`#/seams/commands`): add a column to the deck… */
  | { id: string; type: "command"; command: PaletteCommand };

export type SuggestionSection = Section<Suggestion, SuggestionSectionId>;

/** How many commands are offered for one input. */
const MAX_COMMANDS = 3;

/**
 * The commands a text points at, among those available now: by their name,
 * what they do (`translate(key)` in the current language) or a keyword, ignoring case.
 * Their section is there for as long as any command is, so it does not come and go while typing.
 */
export function commandSuggestions(
  text: string,
  commands: readonly PaletteCommand[],
  translate: (key: string) => string,
): SuggestionSection[] {
  const query = text.trim().toLowerCase();
  if (!query) return [];
  const available = commands.filter((command) => command.available?.() ?? true);
  if (available.length === 0) return [];
  const matches = (value: string) => value.toLowerCase().includes(query);
  return [
    {
      id: "commands",
      room: MAX_COMMANDS,
      items: available
        .filter(
          (command) =>
            matches(translate(command.label)) ||
            (command.hint !== undefined && matches(translate(command.hint))) ||
            (command.keywords ?? []).some(matches),
        )
        .slice(0, MAX_COMMANDS)
        .map((command) => ({ type: "command", id: `command:${command.id}`, command })),
    },
  ];
}
