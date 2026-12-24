import { OnceViews } from "@tokuly/core/chat";

/** The photos and videos of this account that are being opened, the one time each can be. */
export const onceViews = new OnceViews(() => crypto.randomUUID());
