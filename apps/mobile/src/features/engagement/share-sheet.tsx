import { useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  engagementKeys,
  SHARE_TARGET,
  type ShareSurface,
  type Subject,
  shareSurfaces,
  subjectTypeKey,
} from "@tokuly/core/engagement";
import { router } from "expo-router";
import { Link2, type LucideIcon, MessagesSquare, PenLine, Send, Upload } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Share } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { canCopy, copyText } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";

/** A way a share goes (`@tokuly/core/engagement`'s surfaces): what `record` is told. */
export type ShareWay = ShareSurface;

export interface ShareOptions {
  /** What is shared, for the chat screen and the system's share sheet. */
  title?: string;
  /** Content that counts its shares itself records them here; it answers with the link to pass on. */
  record?(way: ShareWay): Promise<string>;
}

const ICONS: Record<ShareSurface, LucideIcon> = {
  chat: Send,
  note: PenLine,
  thread: MessagesSquare,
  copy: Link2,
  system: Upload,
};

const LABELS = {
  chat: "share.chat",
  note: "share.note",
  thread: "share.thread",
  copy: "share.copy",
  system: "share.other",
} as const satisfies Record<ShareSurface, string>;

const query = (params: Record<string, string | undefined>) =>
  Object.entries(params)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
    .join("&");

/**
 * Sharing, one sheet everywhere, as the web's `useShareEntries`: the places
 * the thing's kind can go to (`shareSurfaces`: a chat, a note, a community
 * thread, the link, another app). Whatever the place, what arrives is the
 * thing's link, drawn there as its card; every way is counted (engagement's
 * count, or `record` for content that counts its own).
 *
 *   const share = useShareSheet(subject, { title });
 *   <Button onPress={share.open} />
 *   {share.sheet}
 */
export function useShareSheet(
  subject: Subject,
  { title, record }: ShareOptions = {},
): { open(): void; sheet: ReactNode } {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [visible, setVisible] = useState(false);

  /** Records the share for the account that asked, and answers with the link. */
  const link = (way: ShareWay) =>
    asAccount(async (account) => {
      if (record) return record(way);
      const answer = await account.api
        .service(engagement.EngagementService)
        .recordShare({ subject, target: SHARE_TARGET[way] });
      void queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) });
      return answer.url;
    });

  const go: Record<ShareSurface, (url: string) => unknown> = {
    chat: (url) => router.push(`/share-chat?${query({ url, title })}` as never),
    note: (url) => router.push(`/notes/compose?${query({ text: url })}` as never),
    thread: (url) => router.push(`/share-thread?${query({ url })}` as never),
    copy: async (url) => {
      await copyText(url);
      toast.success(t("share.copied"));
    },
    system: (url) => Share.share({ url, message: title ? `${title}\n${url}` : url }),
  };

  const share = async (way: ShareWay) => {
    try {
      const url = await link(way);
      if (url) await go[way](url);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };

  const actions = shareSurfaces(
    subjectTypeKey(subject.type),
    (surface) => surface !== "copy" || canCopy(),
  ).map((surface): SheetAction => {
    const Icon = ICONS[surface];
    return {
      key: surface,
      label: t(LABELS[surface]),
      icon: <Icon size={20} color={colors.ink} />,
      onPress: () => void share(surface),
    };
  });

  return {
    open: () => setVisible(true),
    sheet: (
      <ActionSheet
        visible={visible}
        title={t("share.label")}
        description={title}
        actions={actions}
        onClose={() => setVisible(false)}
      />
    ),
  };
}
