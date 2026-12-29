import { useState } from "react";
import { useUnsent } from "#/lib/unsent";
import { onDemand } from "./on-demand";

const UnsentQuestion = onDemand(
  () => import("./unsent-question").then((module) => module.default),
  "toast",
  "nothing",
);

/** Where the person is asked about what they did not send; the dialog loads with the first question. */
export function UnsentHost() {
  const asked = useUnsent((state) => state.question !== undefined);
  const [once, setOnce] = useState(asked);
  if (asked && !once) setOnce(true);
  return once ? <UnsentQuestion /> : null;
}
