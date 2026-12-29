import { Link } from "@tanstack/react-router";
import type { notes } from "@tokuly/api";
import { Globe, Lock } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { useTranslation } from "#/lib/use-translation";

/** One list as a row: its name, whether it is public, how many people, and whose it is. */
export function ListCard({ list, showOwner }: { list: notes.NoteList; showOwner?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notelists");
  return (
    <Link
      to="/notes/lists/$listId"
      params={{ listId: list.id }}
      data-testid="note-list"
      className="pressable sticker-sm flex items-center gap-3 rounded-card bg-surface p-3.5"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sky text-[#17122b]">
        {list.public ? <Globe className="size-5" /> : <Lock className="size-5" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">{list.name}</span>
        <span className="block truncate text-sm text-ink-soft">
          {[
            list.public ? t("lists.public") : t("lists.private"),
            t("lists.members", { count: list.memberCount }),
            list.public ? t("lists.followers", { count: list.followerCount }) : null,
            showOwner && list.owner ? t("lists.by", { name: nameOf({ user: list.owner }) }) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
    </Link>
  );
}
