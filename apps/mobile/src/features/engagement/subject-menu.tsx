import type { Subject } from "@tokuly/core/engagement";
import { Flag, Share2 } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { useTheme } from "#/lib/theme";
import { ReportSheet } from "./report-sheet";
import { type ShareOptions, useShareSheet } from "./share-sheet";
import { useShowOnMap } from "./show-on-map";

export interface SubjectMenuOptions extends ShareOptions {
  /** Sharing is among the entries: not where the content has its share button beside the menu. */
  share?: boolean;
  /** Reporting is among the entries: not on the viewer's own. */
  report?: boolean;
}

/**
 * The entries every content menu ends with (a post on the map there, sharing, reporting), as the web's
 * `useSubjectMenu`; `sheets` is rendered once beside the menu and holds what they open.
 */
export function useSubjectMenu(
  subject: Subject,
  { share = true, report = true, ...options }: SubjectMenuOptions = {},
): { actions: SheetAction[]; sheets: ReactNode } {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const [reporting, setReporting] = useState(false);
  const sharing = useShareSheet(subject, options);
  const onMap = useShowOnMap(subject);
  return {
    actions: [
      ...onMap,
      ...(share
        ? [
            {
              key: "share",
              label: t("share.label"),
              icon: <Share2 size={20} color={colors.ink} />,
              onPress: sharing.open,
            },
          ]
        : []),
      ...(report
        ? [
            {
              key: "report",
              label: t("report.action"),
              icon: <Flag size={20} color={colors.ink} />,
              onPress: () => setReporting(true),
            },
          ]
        : []),
    ],
    sheets: (
      <>
        {share && sharing.sheet}
        {report && (
          <ReportSheet
            subject={reporting ? subject : null}
            label={options.title}
            onClose={() => setReporting(false)}
          />
        )}
      </>
    ),
  };
}
