import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { foundWords } from "@tokuly/core/drops";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { type Happening, mayTakeOff, takeOffMap } from "@tokuly/core/happenings";
import { MapPinOff, MoreVertical } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Menu } from "#/components/ui/menu";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useOpenHappening } from "./open";
import { useUntil } from "./until";

/**
 * Things that happened, in a list over the map. A line that leaves takes none of the height along:
 * what is around the list, the close button of its sheet too, stays where it is.
 */
export function HappeningLines({
  things,
  unseen,
}: {
  things: readonly Happening[];
  /** Those marked as new. */
  unseen?: ReadonlySet<string>;
}) {
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    if (list.current) list.current.style.minHeight = `${list.current.offsetHeight}px`;
  });
  return (
    <ul ref={list} className="flex flex-col gap-1">
      {things.map((thing) => (
        <HappeningRow key={thing.id} thing={thing} unseen={unseen?.has(thing.id) ?? false} />
      ))}
    </ul>
  );
}

/** One thing that happened; a tap opens it. What can be done with a post is on its card. */
function HappeningRow({ thing, unseen }: { thing: Happening; unseen: boolean }) {
  const open = useOpenHappening();
  const viewerId = useMe()?.user?.id ?? "";
  return (
    <li className="flex items-center" data-testid="happening-row">
      <button
        type="button"
        onClick={() => open(thing)}
        className="pressable min-w-0 flex-1 rounded-2xl px-2 text-left hover:bg-surface-2"
      >
        <HappeningFace thing={thing} unseen={unseen} />
      </button>
      {!thing.post && mayTakeOff(thing, viewerId) && <OwnMenu thing={thing} />}
    </li>
  );
}

/** Who did what, when, with its picture. */
export function HappeningFace({ thing, unseen = false }: { thing: Happening; unseen?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const until = useUntil();
  // Of a drop two have found, the two are who did it.
  const found = foundWords(thing.drop?.foundBy.map((user) => nameOf({ user })) ?? []);
  const by = found ? t(found.key, found) : nameOf({ user: thing.user });
  return (
    <span className="flex min-h-14 items-center gap-3 py-2">
      <span className="relative shrink-0">
        {unseen && (
          <span
            role="img"
            aria-label={t("happenings.unseen")}
            data-testid="unseen"
            className="absolute -top-1 -left-1 z-1 size-3.5 rounded-full border-2 border-surface bg-danger"
          />
        )}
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
            ? [by, compactAge(thing.startedAt)]
            : [thing.called ?? t(`happenings.kinds.${thing.kind}`), until(thing)]
          )
            .filter(Boolean)
            .join(" · ")}
        </span>
        <span className="line-clamp-2 text-sm font-black">
          {(thing.title || thing.called) ?? t(`happenings.kinds.${thing.kind}`)}
        </span>
      </span>
      {thing.picture && (
        <img src={thing.picture} alt="" className="size-11 shrink-0 rounded-xl object-cover" />
      )}
    </span>
  );
}

/** Taking a thing of the viewer's that is no post (a check-in, a trip) off the map; the thing itself stays. */
function OwnMenu({ thing }: { thing: Happening }) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const what = (thing.title || thing.called) ?? t(`happenings.kinds.${thing.kind}`);
  const takeOff = useMutation({
    mutationFn: () =>
      takeOffMap(queryClient, () => api().service(geo.WhereService), thing.where?.id ?? ""),
    onSuccess: () => say(ENGAGEMENT_ANSWERS, "map:happenings.takenOff"),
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
