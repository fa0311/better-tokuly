import { useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  embedCode,
  engagementKeys,
  LINK_SURFACES,
  SHARE_TARGET,
  type SharedKind,
  type ShareSurface,
  type Subject,
  shareSurfaces,
  subjectTypeKey,
} from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { router } from "expo-router";
import {
  CodeXml,
  GalleryVerticalEnd,
  Link2,
  type LucideIcon,
  MessagesSquare,
  PenLine,
  Send,
  Upload,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Share } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { canCopy, copyAndSay } from "#/lib/clipboard";
import { WEB_URL, webLink } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/** A way a share goes (`@tokuly/core/engagement`'s surfaces): what `record` is told. */
export type ShareWay = ShareSurface;

export interface ShareOptions {
  /** What is shared, for the chat screen and the system's share sheet. */
  title?: string;
  /** Where it goes, where that is not told by its type (a plan of a community). */
  as?: SharedKind;
  /** Content that counts its shares itself records them here; it answers with the link to pass on. */
  record?(way: ShareWay): Promise<string>;
}

/** What stands under a share button; the sheet is rendered once beside it. */
export interface ShareSheet {
  open(): void;
  isOpen: boolean;
  sheet: ReactNode;
}

const ICONS: Record<ShareSurface, LucideIcon> = {
  chat: Send,
  note: PenLine,
  story: GalleryVerticalEnd,
  thread: MessagesSquare,
  copy: Link2,
  embed: CodeXml,
  system: Upload,
};

const LABELS = {
  chat: "share.chat",
  note: "share.note",
  story: "share.story",
  thread: "share.thread",
  copy: "share.copy",
  embed: "share.embed",
  system: "share.other",
} as const satisfies Record<ShareSurface, string>;

const query = (params: Record<string, string | undefined>) =>
  Object.entries(params)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
    .join("&");

/** What each way does with the link; the embed code is asked for before anything is counted. */
const useWays = (
  title: string | undefined,
): Record<Exclude<ShareSurface, "embed">, (url: string) => unknown> => {
  return {
    chat: (url) => router.push(`/share-chat?${query({ url, title })}` as never),
    note: (url) => router.push(`/notes/compose?${query({ text: url })}` as never),
    story: (url) => router.push(`/stories/new?${query({ thing: url })}` as never),
    thread: (url) => router.push(`/share-thread?${query({ url })}` as never),
    copy: (url) => copyAndSay(url, "engagement:share.copied"),
    system: (url) => Share.share({ url, message: title ? `${title}\n${url}` : url }),
  };
};

const canGo = (surface: ShareSurface) => (surface !== "copy" && surface !== "embed") || canCopy();

/** The sheet of `surfaces`, opened by its `open`. */
function useWaysSheet(
  surfaces: readonly ShareSurface[],
  title: string | undefined,
  share: (way: ShareSurface) => Promise<unknown>,
): ShareSheet {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const actions = surfaces.map((surface): SheetAction => {
    const Icon = ICONS[surface];
    return {
      key: surface,
      label: t(LABELS[surface]),
      icon: <Icon size={20} color={colors.ink} />,
      onPress: () =>
        void share(surface).catch((error: unknown) => {
          toast.error(errorMessage(error, { namespace: "engagement" }));
        }),
    };
  });
  return {
    open: () => setVisible(true),
    isOpen: visible,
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

/** {@link useShareSheet} for a page of this app that is no thing of the server's: a point of the map. */
export function useShareLink(path: string, title: string): ShareSheet {
  const go = useWays(title);
  return useWaysSheet(LINK_SURFACES.filter(canGo), title, async (way) => {
    if (way !== "embed") await go[way](webLink(path));
  });
}

/**
 * Sharing, one sheet everywhere, as the web's `useShareEntries`: the places
 * the thing's kind can go to (`shareSurfaces`: a chat, a note, a story, a community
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
  { title, as, record }: ShareOptions = {},
): ShareSheet {
  const queryClient = useQueryClient();
  const go = useWays(title);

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

  return useWaysSheet(
    shareSurfaces(as ?? subjectTypeKey(subject.type), canGo),
    title,
    async (way) => {
      if (way === "embed") {
        const code = await embedCode(WEB_URL, subject);
        if (!code) return void say(ENGAGEMENT_ANSWERS, "share.notEmbeddable");
        await link(way);
        return void (await copyAndSay(code, "engagement:share.embedCopied"));
      }
      const url = await link(way);
      if (url) await go[way](url);
    },
  );
}
