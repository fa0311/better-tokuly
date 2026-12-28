import type { FootprintsOf } from "@tokuly/core/map";
import { useEffect } from "react";
import { closeSheetsOf } from "../footprints-layer";
import { FogLayer } from "./fog";
import { TurfLayer } from "./turf";

/** あしあと on the live map: one person's cells out of the fog, or everyone's in their colours. */
export function FootprintsLayer({ of }: { of: FootprintsOf }) {
  useEffect(() => () => closeSheetsOf("footprints"), []);
  if (of === "all") return <TurfLayer />;
  return <FogLayer key={of} userId={of === "me" ? "" : of} />;
}
