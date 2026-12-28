import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, engagement, geo } from "@tokuly/api";
import { engagementKeys, favorPlace, refreshSaved } from "@tokuly/core/engagement";
import { historyQueries } from "@tokuly/core/history";
import { type LatLng, placeKeys, placeQueries, withDismissed } from "@tokuly/core/places";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { positionSoon, RECENT_FIX_MS, readLocationAccess } from "#/platform/location";

export { asAccount };

/**
 * Places in the query cache. The keys, query options and rules are
 * `@tokuly/core/places`; this file wires them to the phone's API client.
 * Every client is `api()` when called: whoever is signed in now. Everything
 * is the caller's view as the server returns it; it lives only in the query
 * cache (nothing stored on the device, nothing logged), which starts over
 * with every account switch.
 */
export const placeClient = () => api().service(geo.PlaceService);
export const historyClient = () => api().service(geo.HistoryService);

/** Strings of this area (`@tokuly/i18n`). */
export const NS = "places";

export function useMyPlaces() {
  return useQuery(placeQueries.mine(placeClient));
}

export function useSuggestions() {
  return useQuery(placeQueries.suggestions(placeClient));
}

/** The places in the caller's お気に入り. */
export function useFavoritePlaces() {
  return useInfiniteQuery(placeQueries.favorites(placeClient));
}

/** A place as the caller may see it (nothing asked without an ID). */
export function usePlace(placeId: string) {
  return useQuery({ ...placeQueries.place(placeClient, placeId), enabled: placeId !== "" });
}

/** Puts a place into the caller's お気に入り, or takes it out. */
export function useFavorPlace(placeId: string) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (favorite: boolean) =>
      asAccount(async (account) => {
        await favorPlace(() => account.api.service(engagement.BookmarkService), placeId, favorite);
        return true;
      }),
    onSuccess: (answer, favorite) => {
      if (!answer) return;
      queryClient.setQueryData(
        placeKeys.place(placeId),
        (current: geo.GetPlaceResponse | undefined) =>
          current?.place ? { ...current, place: { ...current.place, favorite } } : current,
      );
      void queryClient.invalidateQueries({
        queryKey: engagementKeys.subject({ type: common.SubjectType.PLACE, id: placeId }),
      });
      void refreshSaved(queryClient);
      toast.success(t(favorite ? "place.savedToast" : "place.unsavedToast"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
}

/** The caller's own last visits to a place. */
export function usePlaceVisits(placeId: string, enabled: boolean) {
  return useInfiniteQuery({
    ...historyQueries.visits(historyClient, null, null, placeId),
    enabled,
  });
}

/** Places and spots by name (no position is sent: the phone's location stays out of the search). */
export function usePlaceSearch(query: string) {
  return useQuery({
    queryKey: placeKeys.search(query, null),
    queryFn: () => placeClient().searchPlaces({ query, limit: 20 }),
    enabled: query !== "",
    staleTime: 60_000,
  });
}

/**
 * Suggestions put off ("あとで"), as fingerprints. Kept in the query cache
 * only: they go with the account at the next switch and never reach the
 * device's storage, so nothing on the phone says where an account has been.
 */
const DISMISSED_KEY = ["places-dismissed"] as const;

export function useDismissed(userId: string) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: DISMISSED_KEY,
    queryFn: () => [] as string[],
    initialData: [] as string[],
    staleTime: Number.POSITIVE_INFINITY,
    // Kept while the account is signed in, also while the list is off screen.
    gcTime: Number.POSITIVE_INFINITY,
  });
  const dismiss = (suggestion: geo.PlaceSuggestion, current: geo.PlaceSuggestion[]) =>
    queryClient.setQueryData<string[]>(DISMISSED_KEY, (marks = []) =>
      withDismissed(userId, marks, suggestion, current),
    );
  return { dismissed: data, dismiss };
}

/**
 * Where the phone is, for a new place's pin or a check-in "here" (ask first, with
 * `askPermission("location")`); `null` when the phone cannot or may not tell. Nothing sends it
 * anywhere by itself.
 */
export async function devicePosition(): Promise<DevicePosition | null> {
  const access = await readLocationAccess();
  if (access.foreground !== "granted" || !access.servicesEnabled) return null;
  const fix = await positionSoon();
  return fix ? { lat: fix.lat, lng: fix.lng, at: fix.recordedAt } : null;
}

/** Where the phone was, and when (ms) the fix was taken. */
export interface DevicePosition extends LatLng {
  at: number;
}

/** Whether a position still stands for where the phone is now (`RECENT_FIX_MS`). */
export const isRecent = (position: DevicePosition | null | undefined, now = Date.now()) =>
  Boolean(position && now - position.at <= RECENT_FIX_MS);

/**
 * The phone's position (`devicePosition`). `everyMs` asks again that often
 * while the screen is open: a screen that acts on "here" keeps it recent.
 */
export function useDevicePosition(enabled = true, everyMs?: number) {
  return useQuery({
    queryKey: ["geo", "device-position"],
    queryFn: devicePosition,
    enabled,
    staleTime: 30_000,
    refetchInterval: everyMs,
    retry: false,
  });
}
