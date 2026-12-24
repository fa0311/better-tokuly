import { useState } from "react";
import { onDemand } from "#/components/on-demand";
import { useCreate } from "./store";

const CreateSheet = onDemand(
  () => import("./create-sheet").then((module) => module.CreateSheet),
  "toast",
  "nothing",
);

/** Where the create sheet and the forms it opens stand, over any page; their code comes with the first press. */
export function CreateHost() {
  const open = useCreate((state) => state.open || state.form !== undefined);
  const [pressed, setPressed] = useState(open);
  if (open && !pressed) setPressed(true);
  return pressed && <CreateSheet />;
}
