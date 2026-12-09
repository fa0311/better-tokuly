import type { Subject } from "@tokuly/core/engagement";
import { Flag, Link2, MessageCircle } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { MenuAction } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import { ReportDialog } from "./report-dialog";
import { useCopySubjectLink, useShareToChat } from "./sharing";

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
 * The share and report entries every content menu ends with, for a `<Menu>`
 * (or any list of actions) a feature builds itself:
 *
 *   const more = useSubjectMenu({ type: common.SubjectType.VIDEO, id: video.id }, { title: video.title, label: video.title, report: !mine });
 *   <Menu trigger={…} actions={[...own, ...more.actions]} />
 *   {more.dialogs}
 *
 * `dialogs` must be rendered once next to the menu: it holds the "send in
 * chat" sheet and the report dialog the actions open.
 */
export function useSubjectMenu(
  subject: Subject,
  { title, label, share = true, report = true, path }: SubjectMenuOptions = {},
): { actions: MenuAction[]; dialogs: ReactNode } {
  const { t } = useTranslation("engagement");
  const copyLink = useCopySubjectLink(subject, path);
  const toChat = useShareToChat(subject, title, path);
  const [reporting, setReporting] = useState(false);
  const actions: MenuAction[] = [
    ...(share
      ? [
          { label: t("share.chat"), icon: <MessageCircle />, onSelect: toChat.open },
          { label: t("share.copy"), icon: <Link2 />, onSelect: () => void copyLink() },
        ]
      : []),
    ...(report
      ? [{ label: t("report.action"), icon: <Flag />, onSelect: () => setReporting(true) }]
      : []),
  ];
  return {
    actions,
    dialogs: (
      <>
        {toChat.sheet}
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
