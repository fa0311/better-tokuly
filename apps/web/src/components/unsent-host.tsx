import { useState } from "react";
import { useUnsent } from "#/lib/followed-link";
import { onDemand } from "./on-demand";

const UnsentQuestion = onDemand(
  () => import("./unsent-question").then((module) => module.default),
  "toast",
  "nothing",
);

/** Where a followed link asks about unsent words; the dialog loads with the first question. */
export function UnsentHost() {
  const asked = useUnsent((state) => state.question !== undefined);
  const [once, setOnce] = useState(asked);
  if (asked && !once) setOnce(true);
  return once ? <UnsentQuestion /> : null;
}
