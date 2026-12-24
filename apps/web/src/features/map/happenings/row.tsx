import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { type Happening, mayTakeOff, takeOffMap } from "@tokuly/core/happenings";
import { MapPinOff, MoreVertical } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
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
import { useOpenHappening } from "./open";
import { useUntil } from "./until";

/**
 * Things that happened, in a list over the map. A line that leaves takes none of the height along:
 * what is around the list, the close button of its sheet too, stays where it is.
 */
export function HappeningLines({ things }: { things: readonly Happening[] }) {
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    if (list.current) list.current.style.minHeight = `${list.current.offsetHeight}px`;
  });
  return (
    <ul ref={list} className="flex flex-col gap-1">
      {things.map((thing) => (
        <HappeningRow key={thing.id} thing={thing} />
      ))}
    </ul>
  );
}

/** One thing that happened; a tap opens it. */
function HappeningRow({ thing }: { thing: Happening }) {
  const { t } = useTranslation("map");
  const open = useOpenHappening();
  const until = useUntil();
  const viewerId = useMe()?.user?.id ?? "";
  return (
    <li className="flex items-center" data-testid="happening-row">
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
          <img src={thing.picture} alt="" className="size-11 shrink-0 rounded-xl object-cover" />
        )}
      </button>
      {mayTakeOff(thing, viewerId) && <OwnMenu thing={thing} />}
    </li>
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
