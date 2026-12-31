import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CommandsOf,
  commandHref,
  commandOf,
  commandsFor,
  miniAppQueries,
  type OfferedCommand,
} from "@tokuly/core/miniapps";
import type { ComposerField, Suggestion } from "#/components/message";
import { miniAppClient } from "./api";
import { AppIcon } from "./app-icon";

/** The commands a `/` being typed in `field` may become; picking one opens it with what is typed after it. */
export function commandSuggestions(
  { text, typing }: ComposerField,
  miniApps: readonly CommandsOf[],
  open: (offered: OfferedCommand) => void,
): Suggestion[] {
  if (typing?.kind !== "command") return [];
  return commandsFor(text, miniApps).map((offered) => {
    const { miniApp, command } = offered;
    return {
      key: `${miniApp.appId}/${command.name}`,
      insert: `/${command.name}`,
      label: `/${command.name}`,
      detail: `${miniApp.name} · ${command.description}`,
      icon: <AppIcon icon={miniApp.icon} name={miniApp.name} className="size-8 rounded-[0.6rem]" />,
      onPick: () => open(offered),
    };
  });
}

/** A page load: the mini app's page allows its one origin in a policy of its own. */
export const openCommand = (
  offered: OfferedCommand,
  text: string,
  from: Parameters<typeof commandHref>[2],
) => window.location.assign(commandHref(offered, text, from));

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
