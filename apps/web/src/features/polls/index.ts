import { onDemand } from "#/components/on-demand";

/**
 * The one card and the one editor of a poll, wherever it is asked. Every page with a note loads the
 * card, so what writes a poll stays out of here: the dialog loads when it is opened, and a composer
 * that loads by itself takes the editor from `./poll-editor`.
 */
export { PollCard } from "./poll-card";

export const PollDialog = onDemand(
  () => import("./poll-dialog").then((module) => module.PollDialog),
  "toast",
  "nothing",
);
