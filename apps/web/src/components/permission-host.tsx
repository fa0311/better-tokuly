import { type RefObject, Suspense, useId, useLayoutEffect, useSyncExternalStore } from "react";
import { onDemand } from "./on-demand";
import {
  hostOverLayer,
  pendingPermissions,
  subscribePending,
  topLayerHost,
} from "./permission-queue";

const PermissionDialog = onDemand(
  () => import("./permission-dialog").then((module) => module.default),
  "toast",
);

/**
 * Where `askPermission` draws its explanation: in the root layout, and inside each full-screen
 * layer that may be opened in the same moment as a question (a call), as `over`: the `layer`
 * (`z-…`) above it, and its element, where the focus goes once the question is answered. The topmost of them draws. A modal hides everything that is not inside it from screen
 * readers, so two that stand side by side hide each other; inside the layer, the question is the
 * layer's own dialog, and hides only what is behind it. The dialog loads with the first question,
 * so a page that asks nothing carries none of it.
 */
export function PermissionHost({
  over,
}: {
  over?: { layer: string; element: RefObject<HTMLElement | null> };
}) {
  const id = useId();
  const overLayer = over !== undefined;
  useLayoutEffect(() => (overLayer ? hostOverLayer(id) : undefined), [overLayer, id]);
  const current = () =>
    topLayerHost() === (overLayer ? id : undefined) ? pendingPermissions()[0] : undefined;
  const question = useSyncExternalStore(subscribePending, current, current);
  return question ? (
    <Suspense fallback={null}>
      <PermissionDialog key={question.id} question={question} over={over} />
    </Suspense>
  ) : null;
}
