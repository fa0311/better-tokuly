import type { common } from "@tokuly/api";
import type { ReactNode } from "react";
import type { MenuAction } from "#/components/ui/menu";
import { useSubjectMenu } from "#/features/engagement";

/**
 * "Send in chat", "copy link" and "report" for a community page, for a menu
 * of the caller's own; render `sheets` once next to it. Every share is
 * counted for the subject.
 */
export function useShareMenu({
  title,
  subject,
  report = true,
  share = true,
}: {
  title: string;
  subject: Pick<common.SubjectRef, "type" | "id">;
  /** Offer "report" (not for the viewer's own content). */
  report?: boolean;
  /** Offer the share entries (not for what only members can open… which still works for members). */
  share?: boolean;
}): { actions: MenuAction[]; sheets: ReactNode } {
  const menu = useSubjectMenu(subject, { title, label: title, share, report });
  return { actions: menu.actions, sheets: menu.dialogs };
}
