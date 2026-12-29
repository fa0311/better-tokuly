import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import type { notes } from "@tokuly/api";
import { ANTENNAS_MAX, antennaSummary, dropAntenna } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { MoreHorizontal, Pencil, Radio, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { Menu } from "#/components/ui/menu";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { AntennaEditor } from "./antennas-editor";
import { antennaClient, useAntenna, useAntennas } from "./lists-api";
import { LISTS_NS } from "./lists-editor";
import { NotesPage, useNotesFrom } from "./shell";
import { Timeline, type TimelineHandle } from "./timeline";

/** What an antenna listens for, in one line. */
function useAntennaSummary() {
  const { t, i18n } = useTranslation("notelists");
  return (antenna: notes.Antenna) => antennaSummary(t, i18n, antenna);
}

/** `/notes/antennas`: the viewer's antennas. */
export function AntennasScreen() {
  const { t } = useTranslation("notelists");
  const antennas = useAntennas();
  const summary = useAntennaSummary();
  const [creating, setCreating] = useState(false);
  const full = (antennas.data?.length ?? 0) >= ANTENNAS_MAX;
  return (
    <NotesPage
      title={t("common:nav.notes")}
      section="notes"
      actions={
        <NewButton disabled={full} onClick={() => setCreating(true)}>
          {t("antennas.new")}
        </NewButton>
      }
    >
      <p className="mb-3 px-1 text-sm text-ink-soft">
        {t("antennas.lead", { count: ANTENNAS_MAX })}
      </p>
      {notRead(antennas) ? (
        <NotRead
          query={antennas}
          loading={
            <Held>
              <div className="flex flex-col gap-2" aria-busy>
                {[0, 1].map((index) => (
                  <Skeleton key={index} className="h-[4.5rem] rounded-card" />
                ))}
              </div>
            </Held>
          }
          namespace={LISTS_NS.namespace}
        />
      ) : antennas.data.length === 0 ? (
        <Nothing of="antennas" runs={{ antenna: () => setCreating(true) }} />
      ) : (
        <div className="flex flex-col gap-2">
          {antennas.data.map((antenna) => {
            const line = summary(antenna);
            return (
              <Row
                key={antenna.id}
                card
                link={{ to: "/notes/antennas/$antennaId", params: { antennaId: antenna.id } }}
                data-testid="antenna"
                leading={
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-[#17122b]">
                    <Radio className="size-5" />
                  </span>
                }
                title={antenna.name}
                note={line.words}
                below={<span className="truncate text-xs text-ink-soft">{line.details}</span>}
              />
            );
          })}
        </div>
      )}
      <AntennaEditor open={creating} onOpenChange={setCreating} />
    </NotesPage>
  );
}

/** `/notes/antennas/<id>`: what one antenna collected, newest first. */
export function AntennaScreen({ antennaId }: { antennaId: string }) {
  const { t } = useTranslation("notelists");
  const timeline = useRef<TimelineHandle>(null);
  useNotesFrom();
  const query = useAntenna(antennaId);
  const summary = useAntennaSummary();
  const antenna = query.data;
  if (antenna === null || query.isLoadingError) {
    return (
      <NotesPage title={t("antennas.title")} back="/notes/antennas">
        <NotRead
          query={query}
          namespace={LISTS_NS.namespace}
          gone={
            <Link
              to="/notes/antennas"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 text-[15px] font-bold text-on-brand"
            >
              {t("antennas.toList")}
            </Link>
          }
        />
      </NotesPage>
    );
  }
  const line = antenna && summary(antenna);
  return (
    <NotesPage
      title={antenna?.name ?? t("antennas.title")}
      back="/notes/antennas"
      onRefresh={() => timeline.current?.refresh() ?? Promise.resolve()}
      actions={antenna && <AntennaMenu antenna={antenna} />}
    >
      {query.isLoading && <Held />}
      {antenna && line && (
        <Row
          card
          className="mb-3"
          leading={
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-[#17122b]">
              <Radio className="size-6" />
            </span>
          }
          title={<span data-testid="antenna-words">{line.words}</span>}
          note={line.details}
        />
      )}
      <Timeline
        ref={timeline}
        source={{ kind: "antenna", antennaId }}
        empty={<Nothing of="antennaNotes" />}
      />
    </NotesPage>
  );
}

function AntennaMenu({ antenna }: { antenna: notes.Antenna }) {
  const { t } = useTranslation("notelists");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useMutation({
    mutationFn: () => antennaClient().deleteAntenna({ antennaId: antenna.id }),
    onSuccess: async () => {
      setDeleting(false);
      say(NOTES_ANSWERS, "notelists:toast.antennaDeleted");
      await dropAntenna(queryClient, antenna.id);
      void navigate({ to: "/notes/antennas" });
    },
    onError: (error) => toast.error(errorMessage(error, LISTS_NS)),
  });
  return (
    <>
      <Menu
        title={antenna.name}
        trigger={
          <Button size="icon-sm" variant="ghost" aria-label={t("antennas.edit")}>
            <MoreHorizontal className="size-5" />
          </Button>
        }
        actions={[
          {
            label: t("antennas.edit"),
            icon: <Pencil className="size-4" />,
            onSelect: () => setEditing(true),
          },
          {
            label: t("antennas.delete"),
            icon: <Trash2 className="size-4" />,
            danger: true,
            onSelect: () => setDeleting(true),
          },
        ]}
      />
      <AntennaEditor open={editing} onOpenChange={setEditing} antenna={antenna} />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("antennas.deleteConfirm.title", { name: antenna.name })}
        description={t("antennas.deleteConfirm.body")}
        confirmLabel={t("antennas.deleteConfirm.confirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}
