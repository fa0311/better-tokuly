import { normalizeHashtag, type TimelineSource } from "@tokuly/core/notes";
import { ListChecks, Radio } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { chipClass } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { useAppForm } from "#/components/ui/form";
import { Gone } from "#/components/ui/load-failed";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Scroller } from "#/components/ui/scroller";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { type DeckParams, useDeckColumnTitle } from "#/seams/deck";
import { AntennaEditor } from "./antennas-editor";
import { useTrendingHashtags } from "./api";
import { openCompose } from "./compose-store";
import { useAntenna, useAntennas, useFollowedLists, useList, useLists } from "./lists-api";
import { ListEditor } from "./lists-editor";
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
    <Scroller className="p-2">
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
  if (list.isLoadingError) return <NotRead query={list} namespace="notelists" />;
  if (list.data === null) return <Gone />;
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
  const antennaId = params.antennaId ?? "";
  const antenna = useAntenna(antennaId);
  useDeckColumnTitle(antenna.data?.name);
  if (antenna.isLoadingError) return <NotRead query={antenna} namespace="notelists" />;
  if (antenna.data === null) return <Gone />;
  return (
    <TimelineColumn
      source={{ kind: "antenna", antennaId }}
      live
      empty={<Nothing of="antennaNotes" />}
    />
  );
}

interface PickerProps {
  onPick(params: DeckParams, title: string): void;
}

/** A hashtag typed in, or one of those trending now. */
export function HashtagPicker({ onPick }: PickerProps) {
  const { t } = useTranslation("deck");
  // Unread is quiet: a help for the field above it, in which any tag can be typed.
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
          <Heading level={4} className="px-1 pb-2">
            {t("pick.trending")}
          </Heading>
          <div className="flex flex-wrap gap-1.5">
            {trending.data?.map(({ hashtag }) => (
              <button
                key={hashtag.tag}
                type="button"
                onClick={() => pick(hashtag.tag)}
                className={chipClass(false)}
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
  const [creating, setCreating] = useState(false);
  const followed = useFollowedLists();
  if (notRead(mine) || notRead(followed))
    return <NotRead query={[mine, followed]} compact loading={<RowsSkeleton />} />;
  const lists = [
    ...(mine.data ?? []),
    ...(followed.data?.pages.flatMap((page) => page.lists) ?? []),
  ].filter((list, index, all) => all.findIndex((other) => other.id === list.id) === index);
  if (lists.length === 0)
    return (
      <>
        <Nothing of="noteLists" runs={{ noteList: () => setCreating(true) }} />
        <ListEditor
          open={creating}
          onOpenChange={setCreating}
          onMade={(list) => onPick({ listId: list.id }, list.name)}
        />
      </>
    );
  return (
    <div className="flex flex-col gap-0.5">
      {lists.map((list) => (
        <Row
          key={list.id}
          leading={<PickIcon icon={<ListChecks className="size-[18px]" />} tint="bg-sky" />}
          title={list.name}
          note={t("pick.members", { count: list.memberCount })}
          onClick={() => onPick({ listId: list.id }, list.name)}
        />
      ))}
    </div>
  );
}

/** One of the viewer's antennas. */
export function AntennaPicker({ onPick }: PickerProps) {
  const antennas = useAntennas();
  const [creating, setCreating] = useState(false);
  if (notRead(antennas)) return <NotRead query={antennas} compact loading={<RowsSkeleton />} />;
  if (antennas.data.length === 0)
    return (
      <>
        <Nothing of="antennas" runs={{ antenna: () => setCreating(true) }} />
        <AntennaEditor
          open={creating}
          onOpenChange={setCreating}
          onMade={(antenna) => onPick({ antennaId: antenna.id }, antenna.name)}
        />
      </>
    );
  return (
    <div className="flex flex-col gap-0.5">
      {antennas.data.map((antenna) => (
        <Row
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
