import type { Viewer } from "@tokuly/core/navigation";
import { useMe } from "#/features/session/store";

/** What the navigation, the settings and the search show the person signed in: the app is never a wide window. */
export function useViewer(): Viewer {
  const me = useMe();
  return { staff: (me?.roles?.length ?? 0) > 0 };
}
