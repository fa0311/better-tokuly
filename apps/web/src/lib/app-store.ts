import { useQuery } from "@tanstack/react-query";
import type { AppStores } from "#/lib/app-links";
import { storePlatform } from "#/lib/device";

/**
 * The store address of the app for this phone, when the deployment names one
 * (`/app-stores.json`); `null` on a computer, on a platform without one, or
 * until it is known.
 */
export function useAppStoreUrl(): string | null {
  const platform =
    typeof navigator === "undefined"
      ? null
      : storePlatform(navigator.userAgent, navigator.maxTouchPoints);
  const { data } = useQuery({
    queryKey: ["pwa", "app-stores"],
    queryFn: async (): Promise<AppStores> => {
      const response = await fetch("/app-stores.json");
      if (!response.ok) throw new Error(`app stores: ${response.status}`);
      return response.json();
    },
    enabled: platform !== null,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
  return platform ? (data?.[platform] ?? null) : null;
}
