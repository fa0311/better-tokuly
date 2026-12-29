import { admin, type Timestamp, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { useTranslation } from "react-i18next";
import { api } from "#/lib/api";

/** Strings of this area (`@tokuly/i18n`): polite, unlike the rest of the app. */
export const NS = "decisions";

export const decisionClient = () => api().service(admin.DecisionService);

/** A date with its time, in the reader's language and this device's time zone. */
export function useMoment(): (at: Timestamp | undefined) => string {
  const { i18n } = useTranslation(NS);
  return (at) => {
    const date = toDate(at);
    if (!date) return "";
    return formatDate(i18n.language, date, "dateTime");
  };
}
