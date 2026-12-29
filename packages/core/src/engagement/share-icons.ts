import CodeXml from "lucide/dist/esm/icons/code-xml.mjs";
import GalleryVerticalEnd from "lucide/dist/esm/icons/gallery-vertical-end.mjs";
import Link2 from "lucide/dist/esm/icons/link-horizontal.mjs";
import MessagesSquare from "lucide/dist/esm/icons/messages-square.mjs";
import PenLine from "lucide/dist/esm/icons/pen-line.mjs";
import Send from "lucide/dist/esm/icons/send.mjs";
import Upload from "lucide/dist/esm/icons/upload.mjs";
import type { IconShape } from "../icons";
import type { ShareSurface } from "./share";

/** The icon of each place a share can go, beside `SHARE_LABELS`. */
export const SHARE_ICON_SHAPES: Record<ShareSurface, IconShape> = {
  chat: Send,
  note: PenLine,
  story: GalleryVerticalEnd,
  thread: MessagesSquare,
  copy: Link2,
  embed: CodeXml,
  system: Upload,
};
