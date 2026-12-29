import type { SessionState } from "@tokuly/api";
import { DEFAULT_TIME_ZONE, formatMoment } from "@tokuly/core/format";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { api } from "./api";

/** The session as it is now. */
export function useSession(): SessionState {
  return useSyncExternalStore(
    (listener) => api.session.subscribe(listener),
    () => api.session.state,
  );
}

/** Who is signed in. */
export function useMe() {
  const session = useSession();
  return session.status === "signedIn" ? session.me : undefined;
}

/** The account's time zone: a planned start is on its clock, as on the web. */
export function useAccountTimeZone(): string {
  return useMe()?.timeZone || DEFAULT_TIME_ZONE;
}

/** Writes a moment as the web and the app do ("11/23(月) 21:00"), on the account's clock. */
export function useFormatMoment(): (ms: number) => string {
  const { i18n } = useTranslation();
  const zone = useAccountTimeZone();
  return (ms) => formatMoment(ms, i18n.language, zone);
}
