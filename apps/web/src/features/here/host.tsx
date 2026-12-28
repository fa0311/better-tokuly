import { onDemand } from "#/components/on-demand";
import { useMe } from "#/stores/session";
import { useHere } from "./store";

const HereForm = onDemand(
  () => import("./form").then((module) => module.HereForm),
  "toast",
  "nothing",
);

/** The form for "I'm here", over any page; it is loaded the first time it opens (`openHere`). */
export function HereHost() {
  const { open, context } = useHere();
  const user = useMe()?.user;
  return open && user ? <HereForm context={context} user={user} /> : null;
}
