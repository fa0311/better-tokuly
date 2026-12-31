import { halfWidth } from "../text/half-width";

/** What is being typed as a command: `/name the rest`. */
export interface TypedCommand {
  /** The name so far, in lower case; empty behind the slash alone. */
  name: string;
  /** Whether the name is finished: something stands after it. */
  named: boolean;
  /** What was typed after the name. */
  text: string;
}

const COMMAND = /^\/([a-z0-9-]*)(?=\s|$)/i;

/**
 * Reads `text` as a command; `undefined` for any other text. It begins with the slash, and a Japanese keyboard's
 * full-width letters are read as the half-width ones. Whether anything has a command of that name is not said here.
 */
export function typedCommand(text: string): TypedCommand | undefined {
  const read = COMMAND.exec(halfWidth(text));
  if (!read) return undefined;
  const rest = text.slice(read[0].length);
  return { name: read[1]?.toLowerCase() ?? "", named: rest !== "", text: rest.trim() };
}
