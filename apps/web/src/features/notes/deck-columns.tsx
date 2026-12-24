import { isNotFound } from "@tokuly/api";
import { normalizeHashtag, type TimelineSource } from "@tokuly/core/notes";
import { ListChecks, Radio } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { useAppForm } from "#/components/ui/form";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, ListRow, Skeleton } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { type DeckParams, useDeckColumnTitle } from "#/seams/deck";
import { useTrendingHashtags } from "./api";
import { openCompose } from "./compose-store";
import { useAntenna, useAntennas, useFollowedLists, useList, useLists } from "./lists-api";
import { Timeline } from "./timeline";

/**
 * Timelines as deck columns (`./deck-column.ts`): the same `<Timeline>` as
 * the notes pages, in a scroller of the column's own.
 */
function TimelineColumn({
  source,
  live = false,
  empty,
}: {
  source: TimelineSource;
  live?: boolean;
  empty: ReactNode;
}) {
  return (
    <Scroller
      // The "new notes" pill sticks to the top: nothing of a notes page's header is above it here.
      style={{ "--notes-header": "0px" } as CSSProperties}
      className="p-2"
    >
      <Timeline source={source} live={live} empty={empty} />
    </Scroller>
  );
}

interface ColumnProps {
  params: DeckParams;
  columnId: string;
}

export function HomeColumn() {
  return <TimelineColumn source={{ kind: "home" }} live empty={<Nothing of="notesHome" />} />;
}

export function FollowingColumn() {
  return (
    <TimelineColumn source={{ kind: "following" }} live empty={<Nothing of="notesFollowing" />} />
  );
}

export function GlobalColumn() {
  return <TimelineColumn source={{ kind: "global" }} empty={<Nothing of="notesEveryone" />} />;
}

export function MentionsColumn() {
  return <TimelineColumn source={{ kind: "mentions" }} live empty={<Nothing of="mentions" />} />;
}

export function HashtagColumn({ params }: ColumnProps) {
  const { t } = useTranslation("notes");
  const tag = normalizeHashtag(params.tag ?? "");
  if (!tag) return <EmptyState emoji="🤔" title={t("tag.invalid")} body={t("tag.invalidBody")} />;
  return (
    <TimelineColumn
      source={{ kind: "hashtag", tag }}
      empty={
        <EmptyState
          emoji="🏷️"
          title={t("tag.empty", { tag })}
          body={t("tag.emptyBody")}
          action={
            <Button onClick={() => openCompose({ text: `#${tag} ` })}>{t("tag.first")}</Button>
          }
        />
      }
    />
  );
}

export function ListColumn({ params }: ColumnProps) {
  const { t } = useTranslation("notelists");
  const listId = params.listId ?? "";
  const list = useList(listId);
  useDeckColumnTitle(list.data?.name);
  if (list.error && !isNotFound(list.error) && !list.data)
    return (
      <LoadFailed error={list.error} retry={() => void list.refetch()} namespace="notelists" />
    );
  if (list.data === null || list.error) return <EmptyState emoji="🫥" title={t("list.notFound")} />;
  return (
    <TimelineColumn
      source={{ kind: "list", listId }}
      empty={
        <EmptyState emoji="📭" title={t("list.emptyTimeline")} body={t("list.emptyTimelineBody")} />
      }
    />
  );
}

export function AntennaColumn({ params }: ColumnProps) {
  const { t } = useTranslation("notelists");
  const antennaId = params.antennaId ?? "";
  const antenna = useAntenna(antennaId);
  useDeckColumnTitle(antenna.data?.name);
  if (antenna.error && !isNotFound(antenna.error) && !antenna.data)
    return (
      <LoadFailed
        error={antenna.error}
        retry={() => void antenna.refetch()}
        namespace="notelists"
      />
    );
  if (antenna.data === null || (antenna.error && !antenna.data))
    return <EmptyState emoji="🫥" title={t("antennas.notFound")} />;
  return (
    <TimelineColumn
      source={{ kind: "antenna", antennaId }}
      live
      empty={
        <EmptyState
          emoji="📡"
          title={t("antennas.emptyTimeline")}
          body={t("antennas.emptyTimelineBody")}
        />
      }
    />
  );
}

interface PickerProps {
  onPick(params: DeckParams, title: string): void;
}

/** A hashtag typed in, or one of those trending now. */
export function HashtagPicker({ onPick }: PickerProps) {
  const { t } = useTranslation("deck");
  const trending = useTrendingHashtags();
  const pick = (chosen: string) => onPick({ tag: chosen }, `#${chosen}`);
  const form = useAppForm({
    defaultValues: { tag: "" },
    onSubmit: ({ value }) => {
      const tag = normalizeHashtag(value.tag);
      if (tag) pick(tag);
    },
  });
  return (
    <div className="flex flex-col gap-4">
      <form.AppForm>
        <form.Form>
          <FieldRow>
            <form.AppField name="tag">
              {(field) => (
                <field.TextField
                  label={t("pick.hashtag")}
                  placeholder={t("pick.hashtagPlaceholder")}
                  className="min-w-0 flex-1"
                  autoFocus
                />
              )}
            </form.AppField>
            <form.Subscribe selector={(state) => !normalizeHashtag(state.values.tag)}>
              {(empty) => <form.SubmitButton disabled={empty}>{t("pick.add")}</form.SubmitButton>}
            </form.Subscribe>
          </FieldRow>
        </form.Form>
      </form.AppForm>
      {(trending.data?.length ?? 0) > 0 && (
        <div>
          <p className="px-1 pb-2 text-xs font-black text-ink-faint">{t("pick.trending")}</p>
          <div className="flex flex-wrap gap-1.5">
            {trending.data?.map(({ hashtag }) => (
              <button
                key={hashtag.tag}
                type="button"
                onClick={() => pick(hashtag.tag)}
                className="rounded-full border-2 border-line bg-surface px-3 py-1 text-sm font-black hover:border-ink-faint"
              >
                #{hashtag.tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** One of the viewer's lists, or one they follow. */
export function ListPicker({ onPick }: PickerProps) {
  const { t } = useTranslation("deck");
  const mine = useLists();
  const followed = useFollowedLists();
  if (mine.isPending || followed.isPending) return <RowsSkeleton />;
  const lists = [
    ...(mine.data ?? []),
    ...(followed.data?.pages.flatMap((page) => page.lists) ?? []),
  ].filter((list, index, all) => all.findIndex((other) => other.id === list.id) === index);
  if (lists.length === 0)
    return <EmptyState emoji="📋" title={t("pick.noLists")} body={t("pick.noListsBody")} />;
  return (
    <div className="flex flex-col gap-0.5">
      {lists.map((list) => (
        <ListRow
          key={list.id}
          leading={<PickIcon icon={<ListChecks className="size-[18px]" />} tint="bg-sky" />}
          title={list.name}
          subtitle={t("pick.members", { count: list.memberCount })}
          onClick={() => onPick({ listId: list.id }, list.name)}
        />
      ))}
    </div>
  );
}

/** One of the viewer's antennas. */
export function AntennaPicker({ onPick }: PickerProps) {
  const { t } = useTranslation("deck");
  const antennas = useAntennas();
  if (antennas.isPending) return <RowsSkeleton />;
  if (!antennas.data?.length)
    return <EmptyState emoji="📡" title={t("pick.noAntennas")} body={t("pick.noAntennasBody")} />;
  return (
    <div className="flex flex-col gap-0.5">
      {antennas.data.map((antenna) => (
        <ListRow
          key={antenna.id}
          leading={<PickIcon icon={<Radio className="size-[18px]" />} tint="bg-lime" />}
          title={antenna.name}
          onClick={() => onPick({ antennaId: antenna.id }, antenna.name)}
        />
      ))}
    </div>
  );
}

function PickIcon({ icon, tint }: { icon: ReactNode; tint: string }) {
  return (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-xl border-2 border-ink text-[#17122b] ${tint}`}
    >
      {icon}
    </span>
  );
}

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-busy>
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-12" />
      ))}
    </div>
  );
}
