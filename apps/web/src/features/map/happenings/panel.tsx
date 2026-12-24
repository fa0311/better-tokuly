import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { type Happening, mayTakeOff, takeOffMap } from "@tokuly/core/happenings";
import { MapPinOff, MoreVertical } from "lucide-react";
import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Menu } from "#/components/ui/menu";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useHappenings } from "../happenings-store";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";
import { useUntil } from "./layer";
import { useOpenHappening } from "./open";

/** Everything at one pin or place, when it is more than the one thing drawn there. */
export function HappeningsPanel({ ids }: { ids: readonly string[] }) {
  const { t } = useTranslation("map");
  const { close } = useMapUi();
  const shown = useHappenings((state) => state.layer.shown);
  const open = useOpenHappening();
  const until = useUntil();
  const viewerId = useMe()?.user?.id ?? "";
  // What left the layer (a pin that is no longer seen, a story taken back) leaves the list too.
  const things = shown.filter((thing) => ids.includes(thing.id));
  const gone = things.length === 0;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);
  return (
    <MapSheet title={t("happenings.title")} onClose={close} testId="happenings-panel">
      <Lines>
        {things.map((thing) => (
          <li key={thing.id} className="flex items-center">
            <button
              type="button"
              onClick={() => open(thing)}
              className="pressable flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 text-left hover:bg-surface-2"
            >
              <span className="relative shrink-0">
                {thing.user ? (
                  <Avatar user={thing.user} size="md" />
                ) : (
                  <span className="grid size-11 place-items-center rounded-2xl bg-surface-2 text-xl">
                    {thing.emoji}
                  </span>
                )}
                {thing.user && (
                  <span className="absolute -right-1.5 -bottom-1.5 text-base" aria-hidden>
                    {thing.emoji}
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-xs font-bold text-ink-soft">
                  {(thing.user
                    ? [nameOf({ user: thing.user }), compactAge(thing.startedAt)]
                    : [t(`happenings.kinds.${thing.kind}`), until(thing)]
                  )
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <span className="line-clamp-2 text-sm font-black">
                  {thing.title || t(`happenings.kinds.${thing.kind}`)}
                </span>
              </span>
              {thing.picture && (
                <img
                  src={thing.picture}
                  alt=""
                  className="size-11 shrink-0 rounded-xl object-cover"
                />
              )}
            </button>
            {mayTakeOff(thing, viewerId) && <OwnMenu thing={thing} />}
          </li>
        ))}
      </Lines>
    </MapSheet>
  );
}

/** A line that leaves takes none of the height along: the sheet's title and its close button stay where they are. */
function Lines({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    if (list.current) list.current.style.minHeight = `${list.current.offsetHeight}px`;
  });
  return (
    <ul ref={list} className="flex flex-col gap-1">
      {children}
    </ul>
  );
}

/** What the viewer may do with a thing of theirs, here: the thing itself is changed on its own page. */
function OwnMenu({ thing }: { thing: Happening }) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const what = thing.title || t(`happenings.kinds.${thing.kind}`);
  const takeOff = useMutation({
    mutationFn: () =>
      takeOffMap(queryClient, () => api().service(geo.WhereService), thing.where?.id ?? ""),
    onSuccess: () => toast.success(t("happenings.takenOff")),
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  return (
    <Menu
      title={what}
      actions={[
        {
          label: t("happenings.takeOff"),
          icon: <MapPinOff />,
          danger: true,
          onSelect: () => takeOff.mutate(),
        },
      ]}
      trigger={
        <Button
          variant="ghost"
          size="icon"
          loading={takeOff.isPending}
          aria-label={t("happenings.menu", { what })}
        >
          <MoreVertical className="size-5" />
        </Button>
      }
    />
  );
}
