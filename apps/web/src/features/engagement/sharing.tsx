import { useQueryClient } from "@tanstack/react-query";
import { engagement } from "@tokuly/api";
import {
  embedCode,
  LINK_SURFACES,
  SHARE_TARGET,
  type SharedKind,
  type ShareSurface,
  type Subject,
  shareSurfaces,
  subjectTypeKey,
} from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import type { TFunction } from "i18next";
import {
  CodeXml,
  GalleryVerticalEnd,
  Link2,
  type LucideIcon,
  MessagesSquare,
  PenLine,
  Send,
  Upload,
} from "lucide-react";
import { type ReactNode, Suspense, useState } from "react";
import { toast } from "sonner";
import { onDemand } from "#/components/on-demand";
import type { MenuAction } from "#/components/ui/menu";
import { copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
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

// Loaded when someone first shares into a story: stories themselves use this feature.
const CreateStoryDialog = onDemand(
  () => import("#/features/stories/create").then((module) => module.CreateStoryDialog),
  "toast",
);

/** The full address of a page of this app. */
export function appLink(path: string): string {
  return new URL(path, window.location.origin).href;
}

/**
 * "Send to a friend" for any subject, for menus that have their own share
 * entry: render `sheet` once and call `open()` from the menu item. `path`:
 * this app's page of the subject, when the server's link only leads on to it.
 *
 *   const toChat = useShareToChat(subject, video.title);
 *   …{ label: t("engagement:share.chat"), onSelect: toChat.open }…
 *   {toChat.sheet}
 */
export function useShareToChat(subject: Subject | undefined, title?: string, path?: string) {
  const [open, setOpen] = useState(false);
  // Kept mounted after the first opening, so the sheet can animate out.
  const [used, setUsed] = useState(false);
  return {
    /** Whether the sheet is on screen, for what plays under it. */
    isOpen: open,
    open: () => {
      setUsed(true);
      setOpen(true);
    },
    sheet: used ? (
      <Suspense fallback={null}>
        <ShareToChat
          open={open}
          onOpenChange={setOpen}
          share={shareOf(subject, path)}
          title={title}
        />
      </Suspense>
    ) : null,
  };
}

/** What the chat sheet sends: a thing, whose share is counted, or an address that is nothing else. */
function shareOf(subject: Subject | undefined, path: string | undefined) {
  if (!subject) return { url: appLink(path ?? "/") };
  return path ? { subject, url: appLink(path) } : { subject };
}

/**
 * Copies the link `link` answers with (it records the share first) and says so; a share that
 * could not be recorded, or a clipboard that refuses, is a toast too.
 */
export async function copyLink(link: () => Promise<string>) {
  try {
    await copyAndSay(await link(), "engagement:share.copied");
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "engagement" }));
  }
}

/**
 * Records a share of `subject` and copies its link (this app's `path` for it, when given).
 * For menus that offer "copy link" themselves.
 */
export function useCopySubjectLink(subject: Subject, path?: string): () => Promise<void> {
  const queryClient = useQueryClient();
  return () =>
    copyLink(async () => {
      const url = await recordShare(queryClient, subject, engagement.ShareTarget.LINK_COPY);
      return path ? appLink(path) : url;
    });
}

/** Not every browser has a share sheet of its own. */
const canGo = (surface: ShareSurface) =>
  surface !== "system" ||
  (typeof navigator !== "undefined" && typeof navigator.share === "function");

const entries = (
  surfaces: readonly ShareSurface[],
  go: Partial<Record<ShareSurface, () => void>>,
  t: TFunction<"engagement">,
) =>
  surfaces.map((surface): MenuAction => {
    const Icon = ICONS[surface];
    return { label: t(LABELS[surface]), icon: <Icon />, onSelect: () => go[surface]?.() };
  });

/** Closing the device's share sheet is not an error worth a toast. */
const shareOut = (data: ShareData) =>
  navigator.share(data).catch((error: unknown) => {
    if (!(error instanceof DOMException && error.name === "AbortError"))
      toast.error(errorMessage(error, { namespace: "engagement" }));
  });

/** {@link useShareEntries} for a page of this app that is no thing of the server's: a point of the map. */
export function useShareLink(
  path: string,
  title: string,
): { actions: MenuAction[]; sheets: ReactNode } {
  const { t } = useTranslation("engagement");
  const toChat = useShareToChat(undefined, title, path);
  const go = {
    chat: toChat.open,
    copy: () => void copyLink(async () => appLink(path)),
    system: () => void shareOut({ url: appLink(path), title }),
  };
  return { actions: entries(LINK_SURFACES.filter(canGo), go, t), sheets: toChat.sheet };
}

/** A way a share goes (`@tokuly/core/engagement`'s surfaces): what `record` is told. */
export type ShareWay = ShareSurface;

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

export interface ShareOptions {
  /** What is shared, for the chat sheet and the device's share sheet. */
  title?: string;
  /** What is shared, where its type alone does not say where it can go. */
  as?: SharedKind;
  /** This app's page of the subject, when the server's link only leads on to it (an article's). */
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
  { title, as, path, record }: ShareOptions = {},
): { actions: MenuAction[]; sheets: ReactNode; isOpen: boolean } {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const toChat = useShareToChat(subject, title, path);
  const [thread, setThread] = useState<{ open: boolean; url: string }>();
  const [storyOf, setStoryOf] = useState<string>();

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
    story: () => void link("story").then(setStoryOf).catch(complain),
    thread: () =>
      void link("thread")
        .then((url) => setThread({ open: true, url }))
        .catch(complain),
    copy: () => void copyLink(() => link("copy")),
    embed: () =>
      void embedCode(window.location.origin, subject)
        .then(async (code) => {
          if (!code) return void say(ENGAGEMENT_ANSWERS, "share.notEmbeddable");
          await link("embed");
          await copyAndSay(code, "engagement:share.embedCopied");
        })
        .catch(complain),
    system: () =>
      void link("system")
        .then((url) => shareOut({ url, title }))
        .catch(complain),
  };

  return {
    actions: entries(shareSurfaces(as ?? subjectTypeKey(subject.type), canGo), go, t),
    isOpen: toChat.isOpen || Boolean(thread?.open) || storyOf !== undefined,
    sheets: (
      <>
        {toChat.sheet}
        {storyOf && (
          <Suspense fallback={null}>
            <CreateStoryDialog thing={storyOf} onClose={() => setStoryOf(undefined)} />
          </Suspense>
        )}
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
