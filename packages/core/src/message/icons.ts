import Ban from "lucide/dist/esm/icons/ban.mjs";
import Copy from "lucide/dist/esm/icons/copy.mjs";
import CornerUpLeft from "lucide/dist/esm/icons/corner-up-left.mjs";
import CornerUpRight from "lucide/dist/esm/icons/corner-up-right.mjs";
import Eye from "lucide/dist/esm/icons/eye.mjs";
import EyeOff from "lucide/dist/esm/icons/eye-off.mjs";
import SmilePlus from "lucide/dist/esm/icons/face-slightly-smiling-plus.mjs";
import Flag from "lucide/dist/esm/icons/flag.mjs";
import Languages from "lucide/dist/esm/icons/languages.mjs";
import Lock from "lucide/dist/esm/icons/lock.mjs";
import Unlock from "lucide/dist/esm/icons/lock-open.mjs";
import Megaphone from "lucide/dist/esm/icons/megaphone.mjs";
import Pencil from "lucide/dist/esm/icons/pencil.mjs";
import Pin from "lucide/dist/esm/icons/pin.mjs";
import PinOff from "lucide/dist/esm/icons/pin-off.mjs";
import History from "lucide/dist/esm/icons/rotate-ccw-clock.mjs";
import Share2 from "lucide/dist/esm/icons/share-2.mjs";
import Timer from "lucide/dist/esm/icons/timer.mjs";
import Trash2 from "lucide/dist/esm/icons/trash.mjs";
import type { IconShape } from "../icons";
import type { LineActionKey } from "./line";

/** The icon of each thing that can be done to a message. */
export const LINE_ICON_SHAPES: Record<LineActionKey, IconShape> = {
  reply: CornerUpLeft,
  copy: Copy,
  translate: Languages,
  hideTranslation: Languages,
  edit: Pencil,
  history: History,
  forward: CornerUpRight,
  pin: Pin,
  unpin: PinOff,
  lock: Lock,
  unlock: Unlock,
  announce: Megaphone,
  unannounce: Megaphone,
  readBy: Eye,
  reactions: SmilePlus,
  share: Share2,
  reveal: Eye,
  hide: EyeOff,
  report: Flag,
  block: Ban,
  restrict: Timer,
  delete: Trash2,
};
