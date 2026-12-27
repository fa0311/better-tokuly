import type { media } from "@tokuly/api";
import { type ReactNode, Suspense, useState } from "react";
import { onDemand } from "#/components/on-demand";

/** One picture or video shown full screen. */
export interface LightboxItem {
  key: string;
  attachment: media.Attachment;
  /** Line under the picture: who sent it and when, or the caption. */
  caption?: string;
  /** The viewer sent it: a withheld picture says so. */
  mine?: boolean;
  /** The message it belongs to, for "show in chat". */
  messageId?: string;
  /** A line at the top, beside the buttons. */
  note?: string;
  /** It is seen this one time: nothing offers to keep it, and the caption stands at the top. */
  once?: boolean;
  /** Stands in its place until it has an address (a secret talk's, opened on this device). */
  waiting?: ReactNode;
  /** A video has its first picture on the screen. */
  onPlaying?(): void;
}

export interface LightboxProps {
  items: LightboxItem[];
  /** The one on screen; `null` while the viewer is closed. */
  index: number | null;
  onIndexChange(index: number): void;
  onClose(): void;
  onShowInChat?(messageId: string): void;
}

// The viewer's code (yet-another-react-lightbox) loads the first time a photo is opened.
const LightboxView = onDemand(
  () => import("./lightbox-view").then((module) => module.LightboxView),
  "toast",
);

/**
 * Photos and videos full screen (`./lightbox-view`): swipe or use the arrow
 * keys to move between them, zoom a photo, save it, or jump to its message.
 * It stays mounted once opened, so it can fade out.
 */
export function Lightbox(props: LightboxProps) {
  const [opened, setOpened] = useState(false);
  if (props.index !== null && !opened) setOpened(true);
  return (
    opened && (
      <Suspense fallback={null}>
        <LightboxView {...props} />
      </Suspense>
    )
  );
}
