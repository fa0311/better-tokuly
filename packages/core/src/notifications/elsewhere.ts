/**
 * Whether an entry of this kind quotes a name or a post of another server: a `:name:` in it is an
 * emoji of that server (`Notification.emojis`), never the one of this server with the same name.
 */
export const fromAnotherServer = (kind: string) => kind.startsWith("note.remote_");
