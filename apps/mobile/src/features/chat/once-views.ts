import { OnceViews } from "@tokuly/core/chat";
import { randomUUID } from "expo-crypto";

/** The photos and videos of this account that are being opened, the one time each can be. */
export const onceViews = new OnceViews(randomUUID);
