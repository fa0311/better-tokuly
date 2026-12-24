import type { Subject } from "@tokuly/core/engagement";
import { Flag } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { MenuAction } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import { ReportDialog } from "./report-dialog";
import { useShareEntries } from "./sharing";
import { useShowOnMap } from "./show-on-map";

export interface SubjectMenuOptions {
  /** What is being shared, for the "send in chat" sheet ("動画: 文化祭ダイジェスト"). */
  title?: string;
  /** What is being reported, shown in the report dialog (a title, "@handle", the start of a text). */
  label?: string;
  /** Leave the share entries out (something that has no page of its own, or is the viewer's eyes only). */
  share?: boolean;
  /** Leave the report entry out (the viewer's own content). */
  report?: boolean;
  /**
   * This app's path of the subject's page, when the link the server hands out
   * leads elsewhere here (a community is published as `/c/…`, which is a video
   * channel in this app; its pages are `/g/…`). Shares are recorded all the same.
   */
  path?: string;
}

/**
 * The entries every content menu ends with (a post on the map there, sharing, reporting), for a `<Menu>`
 * (or any list of actions) a feature builds itself:
 *
 *   const more = useSubjectMenu({ type: common.SubjectType.VIDEO, id: video.id }, { title: video.title, label: video.title, report: !mine });
 *   <Menu trigger={…} actions={[...own, ...more.actions]} />
 *   {more.dialogs}
 *
 * `dialogs` must be rendered once next to the menu: it holds the share
 * sheets and the report dialog the actions open.
 */
export function useSubjectMenu(
  subject: Subject,
  { title, label, share = true, report = true, path }: SubjectMenuOptions = {},
): { actions: MenuAction[]; dialogs: ReactNode } {
  const { t } = useTranslation("engagement");
  const shared = useShareEntries(subject, { title, path });
  const [reporting, setReporting] = useState(false);
  const onMap = useShowOnMap(subject);
  const actions: MenuAction[] = [
    ...onMap,
    ...(share ? shared.actions : []),
    ...(report
      ? [{ label: t("report.action"), icon: <Flag />, onSelect: () => setReporting(true) }]
      : []),
  ];
  return {
    actions,
    dialogs: (
      <>
        {share && shared.sheets}
        {report && (
          <ReportDialog
            subject={subject}
            open={reporting}
            onOpenChange={setReporting}
            label={label}
          />
        )}
      </>
    ),
  };
}
