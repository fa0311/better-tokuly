import { normalizeHashtag } from "@tokuly/core/notes";
import { Hash } from "lucide-react";
import { useRef } from "react";
import { Button } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { useTimeline } from "./api";
import { openCompose } from "./compose-store";
import { NotesPage, useNotesFrom } from "./shell";
import { Timeline, type TimelineHandle } from "./timeline";
import { TrendingHashtags } from "./trending";

/** Everything posted with one hashtag, newest first, and a shortcut to join in. */
export function TagScreen({ tag: raw }: { tag: string }) {
  const { t } = useTranslation("notes");
  const timeline = useRef<TimelineHandle>(null);
  const tag = normalizeHashtag(raw);
  const context = { text: tag ? `#${tag} ` : "" };
  useNotesFrom(context);
  // Unread is quiet: only the count; `Timeline` reads the same and says it.
  const query = useTimeline({ kind: "hashtag", tag: tag ?? "" }, Boolean(tag));

  if (!tag) {
    return (
      <NotesPage title={t("tag.title")} back="/notes">
        <EmptyState emoji="🤔" title={t("tag.invalid")} body={t("tag.invalidBody")} />
      </NotesPage>
    );
  }

  const count = Number(query.data?.pages[0]?.hashtag?.noteCount ?? 0n);
  return (
    <NotesPage
      title={t("tag.title")}
      back="/notes"
      onRefresh={() => timeline.current?.refresh() ?? Promise.resolve()}
      aside={
        <div className="sticky top-20">
          <TrendingHashtags layout="panel" />
        </div>
      }
    >
      <Row
        card
        className="mb-3"
        leading={
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-[#17122b]">
            <Hash className="size-6" strokeWidth={3} />
          </span>
        }
        // The page's subject: its header says only what kind of page it is.
        title={
          // biome-ignore lint/a11y/useSemanticElements: a row's title is a run of text, which holds no <h2>.
          <span role="heading" aria-level={2}>
            #{tag}
          </span>
        }
        note={!query.data ? "\u00a0" : t("tag.count", { count })}
      />
      <Timeline
        ref={timeline}
        source={{ kind: "hashtag", tag }}
        empty={
          <EmptyState
            emoji="🏷️"
            title={t("tag.empty", { tag })}
            body={t("tag.emptyBody")}
            action={<Button onClick={() => openCompose(context)}>{t("tag.first")}</Button>}
          />
        }
      />
    </NotesPage>
  );
}
