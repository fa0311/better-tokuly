import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CommandsOf,
  commandHref,
  commandLine,
  commandOf,
  commandsFor,
  type MiniAppPlace,
  miniAppQueries,
  type OfferedCommand,
} from "@tokuly/core/miniapps";
import type { ComposerField, Suggestion } from "#/components/message";
import { miniAppClient } from "./api";
import { miniAppLinkOf, openMiniApp } from "./card";
import { AppIcon } from "./parts";

/** The commands a `/` being typed in `field` may become; picking one opens it with what is typed after it. */
export function commandSuggestions(
  { text, typing }: ComposerField,
  miniApps: readonly CommandsOf[],
  open: (offered: OfferedCommand) => void,
): Suggestion[] {
  if (typing?.kind !== "command") return [];
  return commandsFor(text, miniApps).map((offered) => ({
    ...commandLine(offered),
    icon: <AppIcon icon={offered.miniApp.icon} name={offered.miniApp.name} size={32} />,
    onPick: () => open(offered),
  }));
}

/** Opens a command's mini app with the place it was typed in, with what was typed after its name. */
export function openCommand(offered: OfferedCommand, text: string, place: MiniAppPlace): void {
  const link = miniAppLinkOf(commandHref(offered, text, {}));
  if (link) openMiniApp(link, place);
}

/** The commands of the person's own mini apps, for a field where they are typed (`on`) and sent. */
export function useCommands(on: boolean) {
  const queryClient = useQueryClient();
  const query = miniAppQueries.commands(miniAppClient);
  // Unread is quiet: what is typed is read again as it is sent.
  const { data: miniApps = [] } = useQuery({ ...query, enabled: on });
  return {
    miniApps,
    /** The command `text` is as far as the list is known by now. */
    known: (text: string) => commandOf(text, miniApps),
    /** The same once the list is read; without an answer `text` is a message like any other. */
    find: async (text: string) =>
      commandOf(text, await queryClient.ensureQueryData(query).catch(() => [])),
  };
}
