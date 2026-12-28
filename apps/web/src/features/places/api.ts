import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, geo, social } from "@tokuly/api";
import { engagementKeys, refreshSaved } from "@tokuly/core/engagement";
import { type LatLng, placeKeys } from "@tokuly/core/places";
import { toast } from "sonner";
import { askPermission } from "#/components/permission";
import { favorPlace } from "#/features/engagement";
import { accountTimeZone, zonedDate } from "#/lib/account-time";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { currentPosition as devicePosition } from "#/lib/permissions";
import { useTranslation } from "#/lib/use-translation";

export { DEFAULT_CENTER, type LatLng, placeKeys, toLatLng } from "@tokuly/core/places";

export const placeClient = () => api().service(geo.PlaceService);
export const locationClient = () => api().service(geo.LocationService);

/** Puts a place into the viewer's お気に入り, or takes it out; it shows at once and says so once it is. */
export function useFavorPlace(placeId: string) {
  const { t } = useTranslation("places");
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (favorite: boolean) => {
      await favorPlace(placeId, favorite);
    },
    onMutate: (favorite) => {
      // The button flips at once; the server's answer settles it.
      queryClient.setQueryData(
        placeKeys.place(placeId),
        (current: geo.GetPlaceResponse | undefined) =>
          current?.place ? { ...current, place: { ...current.place, favorite } } : current,
      );
    },
    onSuccess: (_, favorite) =>
      toast.success(favorite ? t("place.savedToast") : t("place.unsavedToast")),
    onError: (error) => toast.error(errorMessage(error, { namespace: "places" })),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: placeKeys.all }),
        queryClient.invalidateQueries({
          queryKey: engagementKeys.subject({ type: common.SubjectType.PLACE, id: placeId }),
        }),
        refreshSaved(queryClient),
      ]),
  });
}

/**
 * The device's position, from a tap: our explanation first where it has not been allowed yet.
 * Null when the person said no (the screen goes on without); rejects when the device cannot say.
 */
export async function currentPosition(): Promise<LatLng | null> {
  if (!(await askPermission("location"))) return null;
  const result = await devicePosition({
    enableHighAccuracy: true,
    maximumAge: 30_000,
    timeout: 15_000,
  });
  return { lat: result.coords.latitude, lng: result.coords.longitude };
}

/** Whether a position was not given because it may not be asked for, not because it was not found. */
export const refusedPosition = (error: unknown): boolean =>
  "GeolocationPositionError" in globalThis &&
  error instanceof GeolocationPositionError &&
  error.code === error.PERMISSION_DENIED;

/**
 * The caller's friends, all pages. Uses the cache entry the live map keeps
 * (`["social", "friends"]`), so the two never ask twice.
 */
export async function loadFriends(): Promise<social.Friend[]> {
  const friends: social.Friend[] = [];
  let cursor = "";
  do {
    const page = await api()
      .service(social.FriendService)
      .listFriends({ page: { limit: 100, cursor } });
    friends.push(...page.friends);
    cursor = page.page?.nextCursor ?? "";
  } while (cursor);
  return friends;
}

export const FRIENDS_KEY = ["social", "friends"] as const;

/**
 * `YYYY-MM-DD` of a moment on the account's calendar (its time zone, wherever
 * the device is): the form the history API and `/history/<date>` take.
 */
export function localDate(date: Date): string {
  return zonedDate(date.getTime(), accountTimeZone());
}
