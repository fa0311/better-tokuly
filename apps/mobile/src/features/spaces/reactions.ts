import { Bursts } from "@tokuly/core/spaces";
import { randomUUID } from "expo-crypto";

/** The emoji bursts of rooms, on this phone. */
export const bursts = new Bursts(randomUUID);
