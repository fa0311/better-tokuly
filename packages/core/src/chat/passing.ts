import type { chat } from "@tokuly/api";

/**
 * Whether what a message shows goes away unless the one it was made for keeps it: a POV answer until the person who
 * asked for it saves it. Nobody is offered to keep it meanwhile (`Said.media` of `../actions`). A disappearing
 * message's photos may be saved for as long as it is there.
 */
export const isPassing = ({ povReply }: Pick<chat.Message, "povReply">): boolean =>
  povReply !== undefined && !povReply.saved;
