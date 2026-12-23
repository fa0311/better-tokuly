import type { Viewer } from "@tokuly/core/navigation";
import { useStaffAccess } from "#/features/admin/roles";
import { useWideEnough } from "#/features/deck/wide";

/** What the navigation, the settings and the search show the person signed in, in this window. */
export function useViewer(): Viewer {
  return { staff: useStaffAccess().staff, wide: useWideEnough() };
}
