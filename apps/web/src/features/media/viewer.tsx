import { type common, create, media } from "@tokuly/api";
import type { Said } from "@tokuly/core/actions";
import { type ReactNode, Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { loadNow } from "#/lib/load-module";

/** One photo or film shown full screen. */
export interface ViewerItem {
  key: string;
  attachment: media.Attachment;
  /** What a screen reader says of it, where that is not its caption. */
  alt?: string;
  /** What is said under it: who sent it and with which words, or when. */
  caption?: string;
  /** The viewer posted it: while it is withheld it says so. */
  mine?: boolean;
  /** What it was posted in: whether it may be saved goes by it. Nothing where that is not offered. */
  said?: Said["media"];
  /** The message it belongs to, for "show in chat". */
  messageId?: string;
  /** A line at the top, beside the buttons. */
  note?: string;
  /** It is seen this one time: the caption stands at the top. */
  once?: boolean;
  /** Stands in its place until it has an address (a secret talk's, opened on this device). */
  waiting?: ReactNode;
  /** A film has its first picture on the screen. */
  onPlaying?(): void;
}

export interface ViewerProps {
  items: ViewerItem[];
  /** The one on screen; `null` while the viewer is closed. */
  index: number | null;
  onIndexChange(index: number): void;
  onClose(): void;
  onShowInChat?(messageId: string): void;
}

/** Pictures that are no attachment (a comment's, a post's, a moment's), as the viewer takes them. */
export function pictureItems(
  images: (common.Image | undefined)[],
  about: Pick<ViewerItem, "alt" | "mine" | "said"> = {},
): ViewerItem[] {
  return images.map((image, index) => ({
    ...about,
    key: image?.assetId || String(index),
    attachment: create(media.AttachmentSchema, {
      assetId: image?.assetId,
      kind: media.AssetKind.IMAGE,
      status: media.AssetStatus.READY,
      url: image?.url,
      image,
    }),
  }));
}

/** The viewer's code is here, or this throws: for what may not be asked for before it can be shown. */
export const viewerLoaded = () => loadNow(() => import("./viewer-view"));

// The code (yet-another-react-lightbox) loads the first time something is opened.
const ViewerView = onDemand(
  () => import("./viewer-view").then((module) => module.ViewerView),
  "toast",
);

/**
 * Photos and films full screen (`./viewer-view`), the one viewer of the web, as `MediaViewer` is the app's.
 * It stays mounted once opened, so it can fade out: keep it in place and give it `index`.
 */
export function MediaViewer(props: ViewerProps) {
  const [opened, setOpened] = useState(false);
  if (props.index !== null && !opened) setOpened(true);
  return (
    opened && (
      <Suspense fallback={null}>
        <ViewerView {...props} />
      </Suspense>
    )
  );
}

/** `MediaViewer` for a list that is always the same while it is open; `open` shows the one at that place. */
export function useMediaViewer(items: ViewerItem[]): {
  open(index: number): void;
  node: ReactNode;
} {
  const [index, setIndex] = useState<number | null>(null);
  return {
    open: setIndex,
    node: (
      <MediaViewer
        items={items}
        index={index}
        onIndexChange={setIndex}
        onClose={() => setIndex(null)}
      />
    ),
  };
}
