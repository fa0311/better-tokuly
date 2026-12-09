import { Suspense, useSyncExternalStore } from "react";
import { onDemand } from "./on-demand";
import { pendingPermissions, subscribePending } from "./permission-queue";

const PermissionDialog = onDemand(
  () => import("./permission-dialog").then((module) => module.default),
  "toast",
);

/**
 * Where `askPermission` draws its explanation: once, in the root layout. The dialog loads with
 * the first question, so a page that asks nothing carries none of it.
 */
export function PermissionHost() {
  const questions = useSyncExternalStore(subscribePending, pendingPermissions, pendingPermissions);
  const first = questions[0];
  return first ? (
    <Suspense fallback={null}>
      <PermissionDialog key={first.id} question={first} />
    </Suspense>
  ) : null;
}
