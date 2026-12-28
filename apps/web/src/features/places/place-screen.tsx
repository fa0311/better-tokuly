import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, geo, toDate, toMillis } from "@tokuly/api";
import { audienceOf, PLACE_FOR } from "@tokuly/core/audience";
import { friendsAt, labelMeta, placeQueries } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { EllipsisVertical, MapPinned, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { CommentThread } from "#/features/comments";
import {
  ActionTiles,
  ContentActions,
  MoreAction,
  ReactionBar,
  SaveAction,
  useEngagement,
} from "#/features/engagement";
import { circlePolygon, GeoLayer, MapFrame, Pin, useIsDark, zoomForRadius } from "#/features/map";
import { usePlaceActions } from "#/features/map/spot/actions";
import { accountTimeZone } from "#/lib/account-time";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { compactAge, compactDuration } from "#/lib/format";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import {
  FRIENDS_KEY,
  type LatLng,
  loadFriends,
  localDate,
  locationClient,
  placeClient,
  placeKeys,
  toLatLng,
} from "./api";
import { GazetteerCredit } from "./credit";
import { PlaceBubble } from "./place-row";

const KNOWN_BADGES = ["GOOD_FOR_GROUPS", "BEST_FRIENDS_HANG_HERE", "LOYAL_REGULARS"];

/** `/places/<id>`: everything about one place, as far as the viewer may know it. */
export function PlaceScreen({ placeId }: { placeId: string }) {
  const { t, i18n } = useTranslation(["places", "plans"]);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const me = useMe();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const query = useQuery(placeQueries.place(placeClient, placeId));
  const data = query.data;
  const place = data?.place;
  const center = toLatLng(place?.center);
  const mine = Boolean(place && place.ownerId === me?.user?.id);
  // Only the audiences this client knows count as shared; anything else reads as private.
  const shared = Boolean(place && audienceOf(PLACE_FOR, place.visibility) !== "private");

  // Unread is quiet: only the name of the area under the place is missing.
  const area = useQuery({
    queryKey: center ? placeKeys.reverse(center, i18n.language) : ["geo", "reverse", "none"],
    queryFn: () => placeClient().reverseGeocode({ position: center!, language: i18n.language }),
    enabled: Boolean(center),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const visits = useQuery({
    queryKey: [...placeKeys.place(placeId), "visits"],
    queryFn: () =>
      api()
        .service(geo.HistoryService)
        .listVisits({ placeId, page: { limit: 5, cursor: "" } }),
    enabled: Boolean(place),
  });

  const remove = useMutation({
    mutationFn: () => placeClient().deletePlace({ placeId }),
    onSuccess: async () => {
      setConfirmDelete(false);
      queryClient.removeQueries({ queryKey: placeKeys.place(placeId) });
      await queryClient.invalidateQueries({ queryKey: placeKeys.all });
      say(PLACES_ANSWERS, "place.deleted");
      await navigate({ to: "/places", replace: true });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "places" })),
  });

  if (!place || !center) {
    return (
      <Page title={t("title")} back="/places" wide>
        <NotRead
          loading={
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start">
              <Skeleton className="h-64 lg:h-[calc(100dvh-9rem)]" />
              <Skeleton className="h-48" />
            </div>
          }
          query={query}
          namespace="places"
        />
      </Page>
    );
  }

  const subject = { type: common.SubjectType.PLACE, id: place.id };
  const meta = labelMeta(place.label);
  const areaName = [area.data?.result?.name, area.data?.result?.region]
    .filter((part, index, all) => part && all.indexOf(part) === index)
    .join("・");
  const lastVisit = toMillis(place.myLastVisitAt);
  const badges = (data?.badges ?? []).filter((badge) => KNOWN_BADGES.includes(badge));

  return (
    <Page
      title={place.name}
      back="/places"
      wide
      actions={
        mine ? (
          <Menu
            title={place.name}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={t("place.more")}>
                <EllipsisVertical className="size-5" />
              </Button>
            }
            actions={[
              {
                label: t("place.edit"),
                icon: <Pencil className="size-4" />,
                onSelect: () => void navigate({ to: "/places/$placeId/edit", params: { placeId } }),
              },
              {
                label: t("place.delete"),
                icon: <Trash2 className="size-4" />,
                danger: true,
                onSelect: () => setConfirmDelete(true),
              },
            ]}
          />
        ) : undefined
      }
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start">
        <div className="lg:sticky lg:top-20">
          <MapFrame
            center={center}
            zoom={zoomForRadius(place.radiusMeters || 100)}
            className="sticker h-64 rounded-card lg:h-[calc(100dvh-9rem)]"
          >
            <PlaceOnMap place={place} />
            <Link
              to="/map"
              search={{ place: place.id }}
              className="pressable sticker-sm absolute top-3 right-3 z-10 inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold"
              data-testid="place-show-on-map"
            >
              <MapPinned className="size-4" aria-hidden />
              {t("map:actions.showOnMap")}
            </Link>
          </MapFrame>
        </div>

        <div className="flex flex-col gap-5">
          <section className="sticker rounded-card bg-surface p-5">
            <div className="flex items-start gap-4">
              {place.photo?.url ? (
                <img
                  src={pictureUrl(place.photo, 64)}
                  alt=""
                  className="sticker-sm size-16 shrink-0 rounded-3xl object-cover"
                />
              ) : (
                <PlaceBubble place={place} size="lg" />
              )}
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-2xl font-black leading-tight">{place.name}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {place.label !== geo.PlaceLabel.CUSTOM &&
                    place.label !== geo.PlaceLabel.UNSPECIFIED && (
                      <Chip>{t(`labels.${meta.key}`)}</Chip>
                    )}
                  {mine && (
                    <Chip>
                      {t(`audience:who.${audienceOf(PLACE_FOR, place.visibility)}.label`)}
                    </Chip>
                  )}
                  {place.category && (
                    <Chip>
                      {t(`categories.${place.category}`, { defaultValue: place.category })}
                    </Chip>
                  )}
                  {place.autoDetected && <Chip>{t("place.autoDetected")}</Chip>}
                </div>
              </div>
            </div>
            {!place.address && area.isLoading && <Held />}
            {(place.address || areaName) && (
              <div className="mt-4">
                <p className="font-bold" data-testid="place-address">
                  📍 {place.address || areaName}
                </p>
                <GazetteerCredit />
              </div>
            )}
            {badges.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <li
                    key={badge}
                    className="sticker-sm rounded-full bg-sun px-3 py-1 text-xs font-black text-[#17122b]"
                  >
                    {t(`badges.${badge}`)}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <PlaceActions place={place} center={center} />

          <FriendsHere place={place} />

          <section className="sticker rounded-card bg-surface p-5" aria-label={t("place.myVisits")}>
            <h3 className="font-black">{t("place.myVisits")}</h3>
            {place.myVisitCount === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">{t("place.noVisits")}</p>
            ) : (
              <>
                <p className="mt-1 text-sm font-bold text-ink-soft">
                  {t("place.visitCount", { count: place.myVisitCount })}
                  {lastVisit > 0 && ` · ${t("row.lastVisit", { age: compactAge(lastVisit) })}`}
                </p>
                {notRead(visits) ? (
                  <NotRead compact query={visits} namespace="places" loading={<Held />} />
                ) : (
                  <ul className="mt-3 flex flex-col gap-1">
                    {visits.data.visits.map((visit) => {
                      const arrived = toDate(visit.arrivedAt);
                      if (!arrived) return null;
                      return (
                        <li key={visit.id}>
                          <Link
                            to="/lookback/$date"
                            params={{ date: localDate(arrived) }}
                            className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-surface-2"
                          >
                            <span aria-hidden>{visit.checkIn ? "✅" : "👣"}</span>
                            <span className="min-w-0 flex-1 truncate font-bold">
                              {arrived.toLocaleDateString(i18n.language, {
                                timeZone: accountTimeZone(),
                                month: "short",
                                day: "numeric",
                                weekday: "short",
                              })}{" "}
                              {arrived.toLocaleTimeString(i18n.language, {
                                timeZone: accountTimeZone(),
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            <span className="shrink-0 text-sm text-ink-soft">
                              {visit.departedAt
                                ? compactDuration(Number(visit.durationSeconds) * 1000)
                                : visit.checkIn && Number(visit.durationSeconds) === 0
                                  ? t("place.checkedIn")
                                  : t("place.now")}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </section>

          {((data?.regulars.length ?? 0) > 0 || (data?.friendsVisited.length ?? 0) > 0) && (
            <section
              className="sticker rounded-card bg-surface p-5"
              aria-label={t("place.regulars")}
            >
              <h3 className="font-black">{t("place.regulars")}</h3>
              <p className="text-sm font-bold text-ink-soft">
                {t("place.totalVisits", { count: data?.totalVisitCount ?? 0 })}
              </p>
              <ol className="mt-3 flex flex-col gap-1">
                {data!.regulars.map((regular) =>
                  regular.user ? (
                    <li key={regular.user.id}>
                      <UserLink
                        user={regular.user}
                        className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-surface-2"
                      >
                        <span className="w-6 text-center font-black tabular-nums">
                          {regular.rank}
                        </span>
                        <Avatar user={regular.user} size="sm" />
                        <span className="min-w-0 flex-1 truncate font-bold">
                          <UserName user={regular.user} link={false} />
                        </span>
                        <span className="shrink-0 text-sm text-ink-soft">
                          {t("row.visits", { count: regular.visitCount })}
                        </span>
                      </UserLink>
                    </li>
                  ) : null,
                )}
              </ol>
              {(data?.friendsVisited.length ?? 0) > 0 && (
                <div className="mt-3 flex items-center gap-2 text-sm font-bold text-ink-soft">
                  <span className="flex -space-x-2">
                    {data!.friendsVisited.slice(0, 6).map((friend) => (
                      <Avatar key={friend.id} user={friend} size="xs" />
                    ))}
                  </span>
                  {t("place.friendsVisited", { count: data!.friendsVisited.length })}
                </div>
              )}
            </section>
          )}

          {shared && <PlaceEngagement subject={subject} name={place.name} mine={mine} />}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("place.deleteTitle", { name: place.name })}
        description={t("place.deleteBody")}
        confirmLabel={t("place.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </Page>
  );
}

/** What can be done here, as on the place's sheet on the map. */
function PlaceActions({ place, center }: { place: geo.Place; center: LatLng }) {
  const { offers, runs, dialogs } = usePlaceActions(place, center, "placePage");
  return (
    <>
      <ActionTiles offers={offers} about={place.name} runs={runs} />
      {dialogs}
    </>
  );
}

function PlaceOnMap({ place }: { place: geo.Place }) {
  const dark = useIsDark();
  const center = toLatLng(place.center)!;
  const tint = dark ? "#9a82ff" : "#7c5cff";
  return (
    <>
      <GeoLayer
        id="place-radius"
        data={circlePolygon(center, place.radiusMeters || 100)}
        layers={[
          {
            id: "place-radius-fill",
            type: "fill",
            paint: { "fill-color": tint, "fill-opacity": 0.18 },
          },
          {
            id: "place-radius-edge",
            type: "line",
            paint: { "line-color": tint, "line-width": 2.5 },
          },
        ]}
      />
      <Pin position={center}>
        <div className="flex flex-col items-center">
          <PlaceBubble place={place} size="lg" />
          <span className="h-3 w-[3px] bg-ink" aria-hidden />
        </div>
      </Pin>
    </>
  );
}

/**
 * Friends whose live pin is inside the place right now. Built from the same
 * pins the map shows, so it says nothing the viewer could not already see:
 * approximate and stale pins do not count.
 */
function FriendsHere({ place }: { place: geo.Place }) {
  const { t } = useTranslation("places");
  // Unread is quiet: who is here now is an extra on the page, and the map says it when their pins are
  // unread.
  const locations = useQuery({
    queryKey: ["geo", "friend-locations"],
    queryFn: () => locationClient().listFriendLocations({}),
    staleTime: 30_000,
    retry: false,
  });
  // Unread is quiet: who is here now is an extra on the page, and the map says it when their pins are
  // unread.
  const friends = useQuery({ queryKey: FRIENDS_KEY, queryFn: loadFriends, staleTime: 60_000 });
  const here = friendsAt(place, locations.data?.locations ?? [], Date.now());
  const users = here.flatMap((userId) => {
    const user = friends.data?.find((friend) => friend.user?.id === userId)?.user;
    return user ? [user] : [];
  });
  if (users.length === 0) return null;
  return (
    <section
      className="sticker animate-pop-in rounded-card bg-lime p-5 text-[#17122b]"
      aria-label={t("place.friendsHere")}
    >
      <h3 className="font-black">{t("place.friendsHereCount", { count: users.length })}</h3>
      <ul className="mt-3 flex flex-wrap gap-3">
        {users.map((user) => (
          <li key={user.id}>
            <UserLink user={user} className="flex w-16 flex-col items-center gap-1">
              <Avatar user={user} size="lg" outlined />
              <span className="w-full truncate text-center text-[11px] font-black">
                <UserName user={user} link={false} />
              </span>
            </UserLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Reactions, saving to collections, reporting and the comments of a place others can see. */
function PlaceEngagement({
  subject,
  name,
  mine,
}: {
  subject: { type: common.SubjectType; id: string };
  name: string;
  mine: boolean;
}) {
  const { t } = useTranslation("places");
  const { data } = useEngagement(subject);
  // `null`: the engagement service does not show this place to the viewer.
  if (!data) return null;
  return (
    <section className="flex flex-col gap-4" aria-label={t("place.talk")}>
      <ContentActions>
        <ReactionBar subject={subject} className="contents" />
        <SaveAction subject={subject} />
        <MoreAction subject={subject} title={name} label={name} report={!mine} />
      </ContentActions>
      <CommentThread subject={subject} />
    </section>
  );
}
