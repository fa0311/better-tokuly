import Archive from "lucide/dist/esm/icons/archive.mjs";
import ArchiveRestore from "lucide/dist/esm/icons/archive-arrow-up.mjs";
import ExternalLink from "lucide/dist/esm/icons/external-link.mjs";
import Flag from "lucide/dist/esm/icons/flag.mjs";
import Inbox from "lucide/dist/esm/icons/inbox.mjs";
import PenLine from "lucide/dist/esm/icons/pen-line.mjs";
import ShieldBan from "lucide/dist/esm/icons/shield-ban.mjs";
import Trash2 from "lucide/dist/esm/icons/trash.mjs";
import Undo2 from "lucide/dist/esm/icons/undo-2.mjs";
import type { IconShape } from "../icons";
import type { QuestionActionKey } from "./inbox";

/** The icon of each thing the owner of a box can do with a question. */
export const QUESTION_ICON_SHAPES: Record<QuestionActionKey, IconShape> = {
  open: ExternalLink,
  editAnswer: PenLine,
  deleteAnswer: Undo2,
  answer: PenLine,
  release: Inbox,
  unarchive: ArchiveRestore,
  archive: Archive,
  block: ShieldBan,
  report: Flag,
  delete: Trash2,
};
