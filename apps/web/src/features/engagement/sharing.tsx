import { useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  SHARE_TARGET,
  type ShareSurface,
  type Subject,
  shareSurfaces,
  subjectTypeKey,
} from "@tokuly/core/engagement";
import type { TFunction } from "i18next";
import { Link2, type LucideIcon, MessagesSquare, PenLine, Send, Upload } from "lucide-react";
import { type ReactNode, Suspense, useState } from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import type { MenuAction } from "#/components/ui/menu";
import { copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { useTranslation } from "#/lib/use-translation";
import { recordShare } from "./api";

// Loaded when someone first sends to a chat: chat itself uses this feature (reports, links).
const ShareToChat = onDemand(
  () => import("#/features/chat").then((module) => module.ShareToChat),
  "toast",
);

// Loaded when someone first posts to a community: community itself uses this feature.
const ShareToThread = onDemand(
  () => import("#/features/community").then((module) => module.ShareToThread),
  "toast",
);

/** The full address of a page of this app (see `SubjectMenuOptions.path`). */
export function appLink(path: string): string {
  return new URL(path, window.location.origin).href;
}

/**
 * "Send to a friend" for any subject, for menus that have their own share
 * entry: render `sheet` once and call `open()` from the menu item. `path`:
 * this app's page of the subject, when the server's link points elsewhere.
 *
 *   const toChat = useShareToChat(subject, video.title);
 *   …{ label: t("engagement:share.chat"), onSelect: toChat.open }…
 *   {toChat.sheet}
 */
export function useShareToChat(subject: Subject, title?: string, path?: string) {
  const [open, setOpen] = useState(false);
  // Kept mounted after the first opening, so the sheet can animate out.
  const [used, setUsed] = useState(false);
  return {
    open: () => {
      setUsed(true);
      setOpen(true);
    },
    sheet: used ? (
      <Suspense fallback={null}>
        <ShareToChat
          open={open}
          onOpenChange={setOpen}
          share={path ? { subject, url: appLink(path) } : { subject }}
          title={title}
        />
      </Suspense>
    ) : null,
  };
}

/**
 * Copies the link `link` answers with (it records the share first) and says so; a share that
 * could not be recorded, or a clipboard that refuses, is a toast too. `t` is engagement's.
 */
export async function copyLink(link: () => Promise<string>, t: TFunction<"engagement">) {
  try {
    await copyAndSay(await link(), t("share.copied"));
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "engagement" }));
  }
}

/**
 * Records a share of `subject` and copies its link (this app's `path` for it, when given).
 * For menus that offer "copy link" themselves.
 */
export function useCopySubjectLink(subject: Subject, path?: string): () => Promise<void> {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  return () =>
    copyLink(async () => {
      const url = await recordShare(queryClient, subject, engagement.ShareTarget.LINK_COPY);
      return path ? appLink(path) : url;
    }, t);
}

/** A way a share goes (`@tokuly/core/engagement`'s surfaces): what `record` is told. */
export type ShareWay = ShareSurface;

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

export interface ShareOptions {
  /** What is shared, for the chat sheet and the device's share sheet. */
  title?: string;
  /** This app's page of the subject, when the server's link points elsewhere (`SubjectMenuOptions.path`). */
  path?: string;
  /** Content that counts its shares itself records them here; it answers with the link to pass on. */
  record?(way: ShareWay): Promise<string>;
}

/**
 * The share entries of a subject, the same everywhere: which places its kind
 * can go to is one table (`shareSurfaces`), and whatever the place, what
 * arrives is the thing's link, drawn there as its card. Every way is counted.
 *
 *   const share = useShareEntries(subject, { title });
 *   <Menu trigger={…} actions={share.actions} />
 *   {share.sheets}
 *
 * `sheets` must be rendered once next to the menu.
 */
export function useShareEntries(
  subject: Subject,
  { title, path, record }: ShareOptions = {},
): { actions: MenuAction[]; sheets: ReactNode } {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const toChat = useShareToChat(subject, title, path);
  const [thread, setThread] = useState<{ open: boolean; url: string }>();

  const link = async (way: ShareWay) => {
    const url = record
      ? await record(way)
      : await recordShare(queryClient, subject, SHARE_TARGET[way]);
    return path ? appLink(path) : url;
  };
  const complain = (error: unknown) =>
    toast.error(errorMessage(error, { namespace: "engagement" }));

  const go: Record<ShareSurface, () => void> = {
    chat: () => {
      // The chat sheet sends the link itself; with a `record` of its own the share is counted there.
      if (record) void record("chat").catch(() => {});
      toChat.open();
    },
    note: () =>
      void Promise.all([link("note"), loadNow(() => import("#/features/notes"))])
        .then(([url, notes]) => notes.openCompose({ share: url }))
        .catch(complain),
    thread: () =>
      void link("thread")
        .then((url) => setThread({ open: true, url }))
        .catch(complain),
    copy: () => void copyLink(() => link("copy"), t),
    system: () =>
      void link("system")
        .then((url) => navigator.share({ url, title }))
        .catch((error) => {
          // Closing the share sheet is not an error worth a toast.
          if (!(error instanceof DOMException && error.name === "AbortError")) complain(error);
        }),
  };

  const canShareOut = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const actions = shareSurfaces(
    subjectTypeKey(subject.type),
    (surface) => surface !== "system" || canShareOut,
  ).map((surface): MenuAction => {
    const Icon = ICONS[surface];
    return { label: t(LABELS[surface]), icon: <Icon />, onSelect: go[surface] };
  });

  return {
    actions,
    sheets: (
      <>
        {toChat.sheet}
        {thread && (
          <Suspense fallback={null}>
            <ShareToThread
              open={thread.open}
              onOpenChange={(open) => setThread({ ...thread, open })}
              url={thread.url}
            />
          </Suspense>
        )}
      </>
    ),
  };
}
