import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { type Happening, recapIn, recapListing, wayMeters } from "@tokuly/core/happenings";
import { useEffect, useRef } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useFormatDistance } from "#/features/settings/preferences";
import { api } from "#/lib/api";
import { compactAge, compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useFlyToPoints } from "../camera";
import { useHappenings } from "../happenings-store";
import { MapPin, RouteLine } from "../map-view";
import { MapSheet, SheetSection } from "../sheet";
import { useMapUi } from "../ui-store";
import { HappeningLines } from "./row";
import { useStanding } from "./standing";

const happeningClient = () => api().service(feed.HappeningService);

/** The recap as the map has it now, first as it was handed over; `null` once it is not on it any more. */
function useRecapNow(handed: Happening): Happening | null {
  const whereId = handed.where?.id ?? "";
  const standing = useStanding();
  const { data } = useQuery(recapListing(happeningClient, whereId));
  return data ? recapIn(data, whereId, standing) : handed;
}

/**
 * A trip that is over: how far and how long it was, and what was posted on the way. The map draws the
 * way (`RecapLayer`) and shows all of it. When the recap leaves the map, the sheet does too.
 */
export function RecapSheet({ thing: handed }: { thing: Happening }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { stack, back, close } = useMapUi();
  const formatDistance = useFormatDistance();
  const flyToPoints = useFlyToPoints();
  const now = useRecapNow(handed);
  const { way, user, startedAt } = now ?? handed;
  const gone = now === null;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);

  const show = useRef(() => way && flyToPoints(way.points));
  useEffect(() => void show.current(), []);

  if (!way) return null;
  const lasted = way.startedAt && way.endedAt ? way.endedAt - way.startedAt : 0;
  return (
    <MapSheet
      testId="recap-sheet"
      title={t("recap.title", { name: nameOf({ user }) })}
      subtitle={[
        formatDistance(wayMeters(way.points)),
        lasted > 0 && compactDuration(lasted),
        compactAge(way.endedAt ?? startedAt),
      ]
        .filter(Boolean)
        .join(" · ")}
      leading={user && <Avatar user={user} size="md" outlined />}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <SheetSection title={t("recap.along")}>
        {way.along.length > 0 ? (
          <HappeningLines things={way.along} />
        ) : (
          <p className="py-4 text-sm text-ink-soft">{t("recap.nothing")}</p>
        )}
      </SheetSection>
    </MapSheet>
  );
}

/** The way of the recap that is open, or that what is open was opened from. */
export function RecapLayer() {
  const thing = useMapUi((state) => state.stack.findLast((panel) => panel.kind === "recap")?.thing);
  return thing ? <RecapWay key={thing.id} thing={thing} /> : null;
}

function RecapWay({ thing }: { thing: Happening }) {
  const way = useRecapNow(thing)?.way;
  // What is still on the layer has its bubble there; what is older has only this mark.
  const shown = useHappenings((state) => state.layer.shown);
  if (!way) return null;
  const [from] = way.points;
  const to = way.points.at(-1);
  return (
    <>
      <RouteLine id="recap" points={[...way.points]} />
      {from && <Stop at={from} />}
      {to && <Stop at={to} emoji="🏁" />}
      {way.along.map(({ id, at, emoji }) =>
        at === "pin" ? null : (
          <Stop
            key={id}
            at={at}
            emoji={shown.some((other) => other.id === id) ? undefined : emoji}
          />
        ),
      )}
    </>
  );
}

/** A point of the way: a dot, or what it is about. Not a control: a tap goes through it to what is below. */
function Stop({ at, emoji }: { at: { lat: number; lng: number }; emoji?: string }) {
  return (
    <MapPin lng={at.lng} lat={at.lat} zIndex={6} anchor="center">
      {emoji ? (
        <span
          aria-hidden
          data-testid="recap-stop"
          className="sticker pointer-events-none grid size-8 place-items-center rounded-full bg-surface text-base"
        >
          {emoji}
        </span>
      ) : (
        <span
          aria-hidden
          data-testid="recap-stop"
          className="pointer-events-none block size-4 rounded-full border-3 border-ink bg-surface"
        />
      )}
    </MapPin>
  );
}
