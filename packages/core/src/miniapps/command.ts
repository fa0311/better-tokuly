import type * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { codePoints } from "../text-rules";
import { type MiniAppPlace, miniAppHref } from "./model";
import { type TypedCommand, typedCommand } from "./typed-command";

/** What of a mini app its commands need. */
export type CommandsOf = Pick<dev.MiniApp, "appId" | "name" | "icon" | "origin" | "commands">;

/** A command, with the mini app it opens. */
export interface OfferedCommand {
  miniApp: CommandsOf;
  command: dev.MiniAppCommand;
}

/**
 * The most that goes into an address with a command. Each character takes up to 12 there, and servers take
 * addresses of some 8,000: more than this is no command but a message, and is sent as one.
 */
export const COMMAND_TEXT_MAX = 500;

const allOf = (miniApps: readonly CommandsOf[]): OfferedCommand[] =>
  miniApps.flatMap((miniApp) => miniApp.commands.map((command) => ({ miniApp, command })));

const read = (text: string): TypedCommand | undefined => {
  const typed = typedCommand(text);
  return typed && codePoints(typed.text) <= COMMAND_TEXT_MAX ? typed : undefined;
};

/**
 * The commands of `miniApps` that `text` may become: those whose name begins with what is typed, and once the
 * name is finished those of that name. One of exactly that name comes first, so that the first of the list is what
 * sending the text would open (`commandOf`); otherwise in the order of `miniApps`.
 */
export function commandsFor(text: string, miniApps: readonly CommandsOf[]): OfferedCommand[] {
  const typed = read(text);
  if (!typed) return [];
  const all = allOf(miniApps);
  const exact = all.filter(({ command }) => command.name === typed.name);
  if (typed.named) return exact;
  return [
    ...exact,
    ...all.filter(({ command: { name } }) => name !== typed.name && name.startsWith(typed.name)),
  ];
}

/** What a list of commands says of one: its key there, the command as it is typed, and whose it is and what it does. */
export function commandLine({ miniApp, command }: OfferedCommand) {
  const typed = `/${command.name}`;
  return {
    key: miniApp.appId + typed,
    insert: typed,
    label: typed,
    detail: `${miniApp.name} · ${command.description}`,
  };
}

/** The command `text` is when it is sent: the first of its name. `undefined`: it is a message like any other. */
export function commandOf(
  text: string,
  miniApps: readonly CommandsOf[],
): OfferedCommand | undefined {
  const typed = read(text);
  return typed && allOf(miniApps).find(({ command }) => command.name === typed.name);
}

/** Where a command leads: its mini app at the command's path, with what was typed after the name as `text`. */
export function commandHref(
  { miniApp, command }: OfferedCommand,
  text: string,
  from: { place?: MiniAppPlace; from?: string; draft?: boolean },
): string {
  const page = new URL(command.path, miniApp.origin);
  const typed = typedCommand(text)?.text;
  if (typed) page.searchParams.set("text", typed);
  return miniAppHref(miniApp.appId, {
    path: page.pathname + page.search + page.hash,
    origin: miniApp.origin,
    ...from,
  });
}
